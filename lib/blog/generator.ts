import { callDeepSeek } from '@/lib/deepseekServer';
import {
  fetchBlogImagesFromBriefs,
  toImageCredits,
  type ImageBrief,
} from './images';
import { pickDailyTopic } from './topics';
import {
  buildMakeupFaceAiBacklinkPrompt,
  partnerLinksToReferences,
  pickMakeupFaceAiLinksForTopic,
  shouldIncludeMakeupFaceAiBacklinks,
  type PartnerBacklink,
} from './partnerBacklinks';
import {
  appendGeneratedPost,
  commitGeneratedIndexToGitHub,
  readGeneratedIndex,
  todayKey,
  type GeneratedBlogIndex,
} from './storage';
import { blogger } from '@/lib/tools/blogger';
import {
  citationsToReferences,
  extractCitationLinksFromText,
  isHttpsUrl,
  isPartnerBacklinkUrl,
  mergeBlogReferences,
  requireCitations,
  type CitationInput,
} from './citations';
import { contentFromBlocks, plainCopy, plainHeading } from './plainCopy';
import type {
  BlogBlock,
  BlogImage,
  BlogPost,
  BlogReference,
  BlogTopic,
} from './types';

type GeneratedPayload = {
  title: string;
  excerpt: string;
  slug: string;
  readMinutes: number;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    quote?: string;
  }[];
  /** External pages cited for factual claims (3–6 required). */
  citations?: CitationInput[];
  /** @deprecated prefer citations */
  sources?: CitationInput[];
  usedInspiration: boolean;
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

/** Scrub machine-writing tells from post copy. */
export function humanizeText(input: string): string {
  return plainCopy(input);
}

function humanizePayload(payload: GeneratedPayload): GeneratedPayload {
  const rawCitations = payload.citations || payload.sources || [];
  return {
    ...payload,
    title: plainCopy(payload.title),
    excerpt: plainCopy(payload.excerpt),
    sections: payload.sections.map((section) => ({
      heading: plainHeading(section.heading),
      paragraphs: (section.paragraphs || []).map(plainCopy),
      bullets: section.bullets?.map(plainCopy),
      quote: section.quote ? plainCopy(section.quote) : undefined,
    })),
    citations: Array.isArray(rawCitations)
      ? rawCitations
          .filter((s) => s?.title && s?.url && isHttpsUrl(s.url))
          .map((s) => ({
            title: plainCopy(s.title),
            url: s.url.trim(),
            author: s.author ? plainCopy(s.author) : undefined,
            note: s.note ? plainCopy(s.note) : undefined,
          }))
      : [],
  };
}

function bodyTextsFromPayload(payload: GeneratedPayload): string[] {
  return payload.sections.flatMap((s) => [
    ...(s.paragraphs || []),
    ...(s.bullets || []),
    ...(s.quote ? [s.quote] : []),
  ]);
}

function estimateReadMinutes(blocks: BlogBlock[]): number {
  const words = blocks
    .map((b) => {
      if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote') return b.text;
      if (b.type === 'list') return b.items.join(' ');
      return '';
    })
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(8, Math.round(words / 200));
}

function normalizeHeading(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function bodyHasPartnerLinks(payload: GeneratedPayload, links: PartnerBacklink[]): boolean {
  const blob = JSON.stringify(payload);
  return links.some((l) => blob.includes(l.url));
}

function buildBlocks(
  payload: GeneratedPayload,
  images: BlogImage[],
  partnerLinks?: PartnerBacklink[]
): BlogBlock[] {
  const blocks: BlogBlock[] = [];
  const cover = images.find((i) => i.role === 'cover') || images[0];
  const inline = images.filter((i) => i !== cover);
  const usedInline = new Set<number>();

  const findInlineForHeading = (heading: string): BlogImage | undefined => {
    const target = normalizeHeading(heading);
    const byHeading = inline.findIndex(
      (img, idx) =>
        !usedInline.has(idx) &&
        img.afterHeading &&
        normalizeHeading(img.afterHeading) === target
    );
    if (byHeading >= 0) {
      usedInline.add(byHeading);
      return inline[byHeading];
    }
    return undefined;
  };

  payload.sections.forEach((section, sectionIndex) => {
    if (section.heading) {
      blocks.push({ type: 'heading', level: 2, text: section.heading });
    }
    for (const para of section.paragraphs || []) {
      if (para?.trim()) blocks.push({ type: 'paragraph', text: para.trim() });
    }
    if (section.bullets?.length) {
      blocks.push({
        type: 'list',
        items: section.bullets.map((i) => i.trim()).filter(Boolean),
      });
    }
    if (section.quote?.trim()) {
      blocks.push({ type: 'quote', text: section.quote.trim() });
    }

    let img = section.heading ? findInlineForHeading(section.heading) : undefined;
    // Spread remaining images across odd sections if no heading match
    if (!img && sectionIndex % 2 === 1) {
      const nextIdx = inline.findIndex((_, idx) => !usedInline.has(idx));
      if (nextIdx >= 0) {
        usedInline.add(nextIdx);
        img = inline[nextIdx];
      }
    }

    if (img) {
      blocks.push({
        type: 'image',
        src: img.src,
        alt: img.alt,
        caption: img.photographer
          ? `Photo by ${img.photographer} on Unsplash`
          : img.alt,
        photographer: img.photographer,
        photographerUrl: img.photographerUrl,
        photoUrl: img.photoUrl,
      });
    }
  });

  // Guarantee partner links appear even if the model omitted them
  if (partnerLinks?.length && !bodyHasPartnerLinks(payload, partnerLinks)) {
    blocks.push({
      type: 'heading',
      level: 2,
      text: 'Complementary makeup tools worth trying',
    });
    blocks.push({
      type: 'paragraph',
      text: 'If you want a makeup-focused follow-up after the Rizz Assist tips above, these free MakeUp Face Ai resources pair well without replacing your style or confidence work here.',
    });
    for (const link of partnerLinks) {
      const note = link.note ? ` (${link.note.toLowerCase()})` : '';
      blocks.push({
        type: 'paragraph',
        text: `Try the [${link.anchorText}](${link.url})${note}.`,
      });
    }
  }

  return blocks;
}

function resolveAuthor(
  topic: BlogTopic,
  usedInspiration: boolean
): { author: string; references: BlogReference[] } {
  if (usedInspiration && topic.inspiration?.author) {
    return {
      author: topic.inspiration.author,
      references: [
        {
          ...topic.inspiration,
          note:
            topic.inspiration.note ||
            'Referenced for educational structure and topic framing. Article body is original writing for Rizz Assist.',
        },
      ],
    };
  }
  return {
    author: 'Rizz Assist',
    references:
      usedInspiration && topic.inspiration
        ? [
            {
              ...topic.inspiration,
              note:
                topic.inspiration.note ||
                'Referenced for educational structure and topic framing. Article body is original writing for Rizz Assist.',
            },
          ]
        : [],
  };
}

async function requestLongFormPost(
  topic: BlogTopic,
  partnerLinks?: PartnerBacklink[]
): Promise<GeneratedPayload> {
  const inspirationBlock = topic.inspiration
    ? `Optional inspiration (do NOT copy wording or unique examples):
- Title: ${topic.inspiration.title}
- URL: ${topic.inspiration.url}
- Author: ${topic.inspiration.author || 'unknown'}
If you lean on this inspiration for structure or ideas, set usedInspiration=true. Otherwise false.`
    : 'No external inspiration for this topic. Set usedInspiration=false.';

  const partnerBlock =
    partnerLinks && partnerLinks.length > 0
      ? `\n\n${buildMakeupFaceAiBacklinkPrompt(partnerLinks)}\n`
      : '';

  const system = `You are an experienced content writer for dating confidence, social skills, grooming, and everyday style. You write blog posts for Rizz Assist (rizzassistgo.com).

Follow these rules to make it sound human, not AI-generated:
1. Answer first. Start with the direct answer or key takeaway in the first 1-2 sentences before diving into details.
2. Use natural structure. Write like you are explaining it to a friend. Use short paragraphs, subheadings, and bullet points where it helps clarity.
3. Cut AI filler words. Avoid overused terms like "delve", "crucial", "leverage", "unlock", "journey", "realm", "landscape", "transformative". Use simple, direct language instead.
4. Add specific examples. Include 1-2 concrete examples or real scenarios relevant to dating, conversation, grooming, or style. Do not be generic.
5. Write conversationally. Use an active voice and occasional rhetorical questions. Keep sentences varied in length.
6. Be concise. Remove fluff and redundant phrases. If a sentence does not add value, delete it.
7. End with action. Close with a practical next step, tip, or takeaway for the reader.

Tone: Helpful, straightforward, and expert, not robotic or overly formal.
Target length: 1400 to 1800 words.

Hard bans:
- Never use em dashes or en dashes. Use commas, periods, colons, or parentheses instead.
- Never use curly quotes. Use straight ' and " only.
- Headings in sentence case (not Title Case).
- No medical claims. No vanity scoring. No plagiarism.
- Always original wording.
- Say "Rizz Assist" (two words), never "RizzAssist".

Citations (required):
1. Include 3 to 6 real sources in a top-level "citations" array: { title, url, author?, note? }.
2. Prefer reputable public pages (APA, NIH, Mayo Clinic, university pages, style guides, Wikipedia for neutral definitions). Use full https URLs.
3. Do not invent URLs. If unsure, rewrite as practical coaching advice without a fake source.
4. When you state a non-obvious fact (study finding, definition, "experts say"), add an inline Markdown link: [source name](https://...).
5. Everyday coaching tips do not need a link on every sentence.
6. Partner MakeUp Face Ai links are separate and must not replace citations.

Return ONLY valid JSON.`;

  const user = `Write a blog post on the topic: ${topic.titleHint}

Industry/niche: dating confidence, social skills, grooming, and everyday style
Target length: 1400 to 1800 words

Topic id: ${topic.id}
Category: ${topic.category}
Angle: ${topic.angle}
Related tool: ${topic.relatedToolLabel || 'none'} (${topic.relatedToolHref || 'n/a'})

${inspirationBlock}
${partnerBlock}

Requirements:
- Answer the reader's main question in the first 1-2 sentences
- 6 to 9 sections with clear H2 headings and natural keywords (not stuffed)
- Short paragraphs; bullets where they help
- 1-2 concrete examples a reader can picture
- Include a how-to-check-yourself or practice section
- Include common mistakes and fixes
- End with a practical next step and a soft CTA to the related tool
- title: roughly 50 to 65 characters when possible; primary keyword near the front; no clickbait
- excerpt: 140 to 160 characters; benefit + keyword; usable as a meta description
- slug: kebab-case, unique, no dates, keyword-rich
- readMinutes: integer estimate
- usedInspiration: boolean
- citations: 3 to 6 items { title, url, author?, note? } with real https URLs
- Cite factual claims inline with markdown links [Label](https://url) in paragraphs or bullets
- Absolutely no em dashes or en dashes anywhere in the JSON strings
- Do not add partner or cross-site promotional links unless they are listed below

JSON shape:
{
  "title": string,
  "excerpt": string,
  "slug": string,
  "readMinutes": number,
  "usedInspiration": boolean,
  "citations": [
    { "title": string, "url": "https://...", "author": string | optional, "note": string | optional }
  ],
  "sections": [
    {
      "heading": string,
      "paragraphs": string[],
      "bullets": string[] | optional,
      "quote": string | optional
    }
  ]
}`;

  const raw = await callDeepSeek(
    [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    { temperature: 0.9, maxTokens: 8192, jsonMode: true, timeoutMs: 120_000 }
  );

  const parsed = JSON.parse(raw) as GeneratedPayload;
  if (!parsed?.title || !Array.isArray(parsed.sections) || parsed.sections.length < 4) {
    throw new Error('DeepSeek returned an incomplete blog payload.');
  }
  const cleaned = humanizePayload(parsed);
  cleaned.slug = slugify(cleaned.slug || cleaned.title);
  cleaned.usedInspiration = Boolean(cleaned.usedInspiration);
  cleaned.citations = requireCitations({
    citations: cleaned.citations || cleaned.sources,
    bodyTexts: bodyTextsFromPayload(cleaned),
  });
  return cleaned;
}

/**
 * Ask DeepSeek for Unsplash-ready visual search briefs from the finished outline.
 * These drive relevant stock photos instead of vague topic keywords alone.
 */
async function requestImageBriefs(
  topic: BlogTopic,
  payload: GeneratedPayload
): Promise<ImageBrief[]> {
  const headings = payload.sections.map((s) => s.heading).filter(Boolean);
  const system = `You plan stock photo searches for a blog on Unsplash.
Return ONLY JSON. Queries must be concrete visual scenes a photographer would shoot.
Never abstract (no "confidence", "growth", "journey"). Prefer people, objects, places, close-ups.
No em dashes.`;

  const user = `Article title: ${payload.title}
Category: ${topic.category}
Fallback topic queries: ${topic.imageQueries.join(', ')}
Section headings:
${headings.map((h, i) => `${i + 1}. ${h}`).join('\n')}

Create exactly 4 image briefs:
1) role "cover" (hero image for the whole article)
2-4) role "inline" (each tied to a different section)

Rules for each query:
- 3 to 6 concrete words (example: "woman window natural light portrait", "barber trimming men's haircut", "eyeglasses on wooden table")
- visual: one sentence describing what must appear in the frame
- afterHeading: copy an exact section heading from the list for inline images (omit for cover)
- Prefer editorial / lifestyle photography that matches the section topic

JSON shape:
{
  "images": [
    { "role": "cover", "query": string, "visual": string },
    { "role": "inline", "query": string, "visual": string, "afterHeading": string }
  ]
}`;

  try {
    const raw = await callDeepSeek(
      [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      { temperature: 0.4, maxTokens: 1024, jsonMode: true, timeoutMs: 45_000 }
    );
    const parsed = JSON.parse(raw) as { images?: ImageBrief[] };
    const images = Array.isArray(parsed.images) ? parsed.images : [];
    const cleaned = images
      .filter((img) => img?.query && img?.visual)
      .slice(0, 4)
      .map((img, i) => ({
        query: humanizeText(String(img.query)).slice(0, 80),
        visual: humanizeText(String(img.visual)).slice(0, 160),
        role: (img.role === 'cover' || i === 0 ? 'cover' : 'inline') as 'cover' | 'inline',
        afterHeading: img.afterHeading
          ? humanizeText(String(img.afterHeading))
          : undefined,
      }));

    if (cleaned.length >= 2) {
      // Ensure exactly one cover
      const coverIdx = cleaned.findIndex((c) => c.role === 'cover');
      cleaned.forEach((c, i) => {
        c.role = i === (coverIdx >= 0 ? coverIdx : 0) ? 'cover' : 'inline';
      });
      return cleaned;
    }
  } catch (err) {
    console.warn('Image brief generation failed, using topic queries:', err);
  }

  return topic.imageQueries.slice(0, 4).map((query, i) => ({
    query,
    visual: query,
    role: (i === 0 ? 'cover' : 'inline') as 'cover' | 'inline',
    afterHeading: i > 0 ? headings[Math.min(i * 2 - 1, headings.length - 1)] : undefined,
  }));
}

export type GenerateBlogResult = {
  created: boolean;
  skipped?: boolean;
  reason?: string;
  post?: BlogPost;
  index: GeneratedBlogIndex;
  github?: { committed: boolean; reason?: string };
};

export async function generateDailyBlog(options?: {
  force?: boolean;
  date?: Date;
}): Promise<GenerateBlogResult> {
  const index = await readGeneratedIndex();

  if (!blogger) {
    return {
      created: false,
      skipped: true,
      reason: 'Paused: set blogger to true in lib/tools/blogger.ts',
      index,
      post: index.posts[0],
    };
  }

  const date = options?.date ?? new Date();
  const dateKey = todayKey(date);

  if (!options?.force && index.lastGeneratedDate === dateKey) {
    return {
      created: false,
      skipped: true,
      reason: `Already generated a post for ${dateKey}`,
      index,
      post: index.posts[0],
    };
  }

  const topic = pickDailyTopic(index.topicHistory, date);
  if (!topic) {
    return {
      created: false,
      skipped: true,
      reason: 'Every blog topic already has a canonical post. Add a new topic before generating again.',
      index,
      post: index.posts[0],
    };
  }
  const includePartnerLinks = false;
  const partnerLinks = includePartnerLinks
    ? pickMakeupFaceAiLinksForTopic(topic)
    : undefined;

  const payload = await requestLongFormPost(topic, partnerLinks);
  const briefs = await requestImageBriefs(topic, payload);
  const images = await fetchBlogImagesFromBriefs(briefs, topic.imageQueries);
  const blocks = buildBlocks(payload, images, partnerLinks);
  const { author, references: baseRefs } = resolveAuthor(topic, payload.usedInspiration);
  const partnerRefs = partnerLinks ? partnerLinksToReferences(partnerLinks) : [];
  const bodyTexts = bodyTextsFromPayload(payload);
  const citations = requireCitations({
    citations: payload.citations || payload.sources,
    bodyTexts,
  });
  const citationRefs = citationsToReferences(citations);
  const bodyLinkRefs = extractCitationLinksFromText(bodyTexts)
    .filter((l) => isHttpsUrl(l.url) && !isPartnerBacklinkUrl(l.url))
    .map((l) => ({
      title: l.title,
      url: l.url,
      note: 'Linked in the article where this claim appears.',
    }));
  // Citations first; partner MakeUp Face Ai refs stay separate and never replace them.
  const references = mergeBlogReferences(
    citationRefs,
    bodyLinkRefs,
    baseRefs,
    partnerRefs
  );
  const imageCredits = toImageCredits(images);
  const cover = images.find((i) => i.role === 'cover') || images[0];

  const content = contentFromBlocks(blocks);

  const post: BlogPost = {
    slug: payload.slug || slugify(payload.title),
    title: payload.title,
    excerpt: payload.excerpt,
    category: topic.category,
    date: dateKey,
    readMinutes: payload.readMinutes || estimateReadMinutes(blocks),
    content: content.length ? content : [payload.excerpt],
    author,
    coverImage: cover?.src,
    blocks,
    references,
    imageCredits,
    generated: true,
    includesPartnerBacklinks: includePartnerLinks || undefined,
    relatedToolHref: topic.relatedToolHref,
    relatedToolLabel: topic.relatedToolLabel,
  };

  let nextIndex: GeneratedBlogIndex;
  try {
    nextIndex = await appendGeneratedPost(post, topic.id, dateKey, {
      force: options?.force,
    });
  } catch {
    const prior = options?.force
      ? index.posts.filter((p) => p.date !== dateKey && p.slug !== post.slug)
      : index.posts.filter((p) => p.slug !== post.slug);
    nextIndex = {
      posts: [post, ...prior],
      topicHistory: [topic.id, ...index.topicHistory.filter((id) => id !== topic.id)].slice(0, 48),
      lastGeneratedDate: dateKey,
    };
  }

  const github = await commitGeneratedIndexToGitHub(nextIndex);

  return {
    created: true,
    post,
    index: nextIndex,
    github,
  };
}
