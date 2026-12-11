import type { BlogReference } from './types';

const MD_LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
const PARTNER_HOST_RE = /makeupfaceai\.com/i;

export type CitationInput = {
  title: string;
  url: string;
  author?: string;
  note?: string;
};

export function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isPartnerBacklinkUrl(url: string): boolean {
  return PARTNER_HOST_RE.test(url);
}

export function normalizeCitationUrl(url: string): string {
  try {
    const u = new URL(url.trim());
    u.hash = '';
    return u.toString().replace(/\/$/, '');
  } catch {
    return url.trim();
  }
}

/** Collect unique Markdown links from body text. */
export function extractCitationLinksFromText(
  texts: string[]
): Array<{ title: string; url: string }> {
  const byUrl = new Map<string, string>();
  for (const text of texts) {
    const re = new RegExp(MD_LINK_RE.source, 'g');
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const title = match[1]!.trim();
      const url = match[2]!.trim();
      if (!byUrl.has(url)) byUrl.set(url, title);
    }
  }
  return [...byUrl.entries()].map(([url, title]) => ({ title, url }));
}

/** Keep 3–6 real https citation URLs (drop partner links). */
export function normalizeCitationList(
  citations: CitationInput[] | undefined
): CitationInput[] {
  if (!Array.isArray(citations)) return [];
  const byUrl = new Map<string, CitationInput>();
  for (const c of citations) {
    if (!c?.title?.trim() || !c?.url?.trim()) continue;
    if (!isHttpsUrl(c.url)) continue;
    if (isPartnerBacklinkUrl(c.url)) continue;
    const key = normalizeCitationUrl(c.url);
    if (byUrl.has(key)) continue;
    byUrl.set(key, {
      title: c.title.trim(),
      url: c.url.trim(),
      author: c.author?.trim() || undefined,
      note: c.note?.trim() || undefined,
    });
  }
  return [...byUrl.values()].slice(0, 6);
}

/**
 * Recover citations from inline body links when citations[] is missing/short.
 * Needs ≥3 external https source links (partner URLs excluded).
 */
export function recoverCitationsFromBody(texts: string[]): CitationInput[] | null {
  const fromBody = extractCitationLinksFromText(texts)
    .filter((l) => isHttpsUrl(l.url) && !isPartnerBacklinkUrl(l.url))
    .map((l) => ({
      title: l.title,
      url: l.url,
      note: 'Recovered from an inline link in the article body.',
    }));
  const normalized = normalizeCitationList(fromBody);
  if (normalized.length < 3) return null;
  return normalized;
}

/**
 * Require 3–6 citations. Prefer the model list; fall back to body links.
 * Throws when neither path yields enough real https sources.
 */
export function requireCitations(options: {
  citations?: CitationInput[];
  bodyTexts: string[];
}): CitationInput[] {
  const listed = normalizeCitationList(options.citations);
  if (listed.length >= 3) return listed.slice(0, 6);

  const recovered = recoverCitationsFromBody(options.bodyTexts);
  if (recovered) {
    const merged = normalizeCitationList([...listed, ...recovered]);
    if (merged.length >= 3) return merged.slice(0, 6);
  }

  throw new Error(
    'Citation requirement failed: need a citations array with 3–6 real https URLs, or at least 3 external source links in the article body.'
  );
}

export function citationsToReferences(citations: CitationInput[]): BlogReference[] {
  return citations.map((c) => ({
    title: c.title,
    url: c.url,
    author: c.author,
    note: c.note || 'Cited for a factual claim in the article body.',
  }));
}

export function mergeBlogReferences(
  ...groups: Array<BlogReference[] | undefined>
): BlogReference[] {
  const byUrl = new Map<string, BlogReference>();
  for (const group of groups) {
    if (!group) continue;
    for (const ref of group) {
      if (!ref.url) continue;
      const key = normalizeCitationUrl(ref.url);
      const existing = byUrl.get(key);
      if (!existing) {
        byUrl.set(key, { ...ref });
        continue;
      }
      byUrl.set(key, {
        ...existing,
        title: existing.title || ref.title,
        author: existing.author || ref.author,
        note: existing.note || ref.note,
      });
    }
  }
  return [...byUrl.values()];
}
