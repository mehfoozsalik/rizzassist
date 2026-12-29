import { canonicalSlugFor } from './canonical';
import { readGeneratedIndex } from './storage';
import type { BlogPost } from './types';

export type { BlogPost, BlogBlock, BlogReference } from './types';

export const STATIC_BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-become-more-confident-socially',
    title: 'How to become more confident socially',
    excerpt:
      'Social confidence grows from small daily reps, not a personality transplant. Start with one greeting, one question, and one recovery line.',
    category: 'Confidence',
    date: '2026-10-05',
    readMinutes: 8,
    author: 'Rizz Assist',
    content: [],
    blocks: [
      {
        type: 'paragraph',
        text: 'You get more confident socially by practicing small, repeatable actions until they feel ordinary. Waiting to "feel ready" keeps you stuck. One greeting, one follow-up question, and one calm recovery after an awkward pause will move you further than another pep talk.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Why confidence feels fake at first',
      },
      {
        type: 'paragraph',
        text: 'Most people treat confidence like a mood. If the mood is missing, they stay quiet. That is backwards. The feeling usually shows up after you act, not before.',
      },
      {
        type: 'paragraph',
        text: 'Think about the last time you walked into a room where you knew nobody. Your brain ran a threat check: Will I say something dumb? Will they notice I am nervous? That check is normal. The people who look relaxed have simply practiced enough that the check gets quieter.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'A simple weekly practice',
      },
      {
        type: 'paragraph',
        text: 'Pick reps that are slightly uncomfortable, not dramatic. If ordering coffee is easy, add one extra sentence. If group chats drain you, send one useful reply instead of lurking for an hour.',
      },
      {
        type: 'list',
        items: [
          'Day 1: Greet one person by name, even if it is a cashier or coworker.',
          'Day 2: Ask one open question and wait a full beat before jumping in.',
          'Day 3: Share one short opinion instead of only agreeing.',
          'Day 4: Stay in a conversation 30 seconds longer than you want to leave.',
          'Day 5: Recover from an awkward moment with a smile and a topic shift, not an apology loop.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Example: you blank after someone asks what you do. Instead of "Sorry, I am bad at this," try "I work in design. What about you, how did you end up here?" The second line moves the moment forward.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Mistakes that keep people stuck',
      },
      {
        type: 'list',
        items: [
          'Saving practice for high-stakes nights only. Low-stakes reps are where skill is built.',
          'Replaying every conversation for an hour afterward. Note one thing to try next time, then stop.',
          'Copying louder people. Confidence that does not match your pace looks like a costume.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: 'What to do next',
      },
      {
        type: 'paragraph',
        text: 'Choose one rep from the list and do it today. Then take the Social Confidence Test on Rizz Assist so you have a baseline. Repeat the same rep for a week before you add a harder one.',
      },
    ],
    relatedToolHref: '/social-confidence-test',
    relatedToolLabel: 'Take the Social Confidence Test',
  },
  {
    slug: 'how-to-start-conversations',
    title: 'How to start conversations that feel natural',
    excerpt:
      'Start with a specific, easy-to-answer opener tied to the room you are in. Skip clever lines that ask the other person to perform.',
    category: 'Social Skills',
    date: '2026-10-03',
    readMinutes: 8,
    author: 'Rizz Assist',
    content: [],
    blocks: [
      {
        type: 'paragraph',
        text: 'The easiest way to start a conversation is to name something you both can see, then ask a question that is simple to answer. Clever lines fail because they put the other person on stage. A plain opener gives them a way in.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Openers that actually work',
      },
      {
        type: 'paragraph',
        text: 'Good openers are specific to the moment. "This playlist is doing a lot" at a party beats "Come here often." At work, "How did the client call go?" beats a vague "Busy day?"',
      },
      {
        type: 'list',
        items: [
          'Shared context: the event, the line, the weather, the food.',
          'A preference: "Are you more of a tea person or a coffee person?"',
          'A light observation plus a question: "That talk ran long. Did you catch the last point?"',
        ],
      },
      {
        type: 'paragraph',
        text: 'Example: you are waiting for a friend outside a venue. Someone else is waiting too. "Have you been here before, or is this your first time?" is enough. If they answer, follow the detail they give you.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Keep it a two-way exchange',
      },
      {
        type: 'paragraph',
        text: 'After they answer, add one short detail about yourself, then return the ball. Questions without any sharing feel like an interview. Sharing without a question turns into a monologue.',
      },
      {
        type: 'paragraph',
        text: 'If the thread dies, that is not a verdict on you. End cleanly: "Good talking with you. I am going to grab a drink." Leaving well is part of starting well.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'What to do next',
      },
      {
        type: 'paragraph',
        text: 'Write two openers for the next place you will be, then use one of them. If you want a baseline first, take the Conversation Skills Assessment on Rizz Assist and practice the weak spot it flags.',
      },
    ],
    relatedToolHref: '/conversation-skills-test',
    relatedToolLabel: 'Assess Conversation Skills',
  },
];

/** @deprecated Prefer getAllPosts(), kept for modules that import the static list synchronously. */
export const BLOG_POSTS = STATIC_BLOG_POSTS;

function mergePosts(generated: BlogPost[]): BlogPost[] {
  const bySlug = new Map<string, BlogPost>();
  for (const post of STATIC_BLOG_POSTS) bySlug.set(post.slug, post);
  for (const post of generated) bySlug.set(post.slug, post);
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getAllPosts(): Promise<BlogPost[]> {
  const index = await readGeneratedIndex();
  return mergePosts(index.posts);
}

export async function getPost(slug: string): Promise<BlogPost | undefined> {
  const canonical = canonicalSlugFor(slug);
  const posts = await getAllPosts();
  return posts.find((p) => p.slug === canonical || p.slug === slug);
}

/** Sync lookup for static posts only (build-time helpers). */
export function getStaticPost(slug: string): BlogPost | undefined {
  return STATIC_BLOG_POSTS.find((p) => p.slug === slug);
}
