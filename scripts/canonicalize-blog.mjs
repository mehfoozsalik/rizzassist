import { promises as fs } from 'fs';
import path from 'path';

const CANONICAL = {
  'body-shape-vs-type': 'body-shape-vs-body-type',
  'face-shape-hairstyles': 'face-shape-hairstyles',
  'glasses-for-face-shape': 'glasses-for-face-shape',
  'dating-first-impressions': 'dating-first-impressions',
  'color-analysis-wardrobe': 'personal-color-analysis',
  'charisma-conversation': 'charisma-conversation-skill',
  'photo-setup-face-tools': 'photo-setup-face-eye-tools',
  'eyebrow-grooming-presence': 'eyebrow-grooming-guide',
  'communication-styles': 'communication-styles',
  'first-message-dating': 'first-messages-dating',
  'social-confidence-habits': 'social-confidence-habits',
  'eye-shape-makeup-101': 'eye-shape-makeup',
};

const STATIC_REDIRECTS = {
  'face-shape-grooming-guide': 'face-shape-hairstyles',
  'mens-eyebrow-grooming-presence': 'eyebrow-grooming-guide',
  'body-shape-vs-body-type-confidence': 'body-shape-vs-body-type',
  'first-photo-setup-face-tools': 'photo-setup-face-eye-tools',
  'communication-styles-self-awareness': 'communication-styles',
  'dating-communication-first-impressions': 'dating-first-impressions',
};

function familyFromSlug(slug) {
  const s = slug.replace(/-\d{8}$/, '');
  if (s.startsWith('body-shape-vs')) return 'body-shape-vs-type';
  if (s.includes('face-shape') && (s.includes('hair') || s.includes('grooming'))) {
    return 'face-shape-hairstyles';
  }
  if (s.includes('glasses') || s.includes('frames-by-face')) return 'glasses-for-face-shape';
  if (s.includes('first-impression') || s.includes('dating-first')) return 'dating-first-impressions';
  if (s.includes('color-analysis') || s.includes('personal-color')) return 'color-analysis-wardrobe';
  if (s.includes('charisma')) return 'charisma-conversation';
  if (s.includes('photo-setup')) return 'photo-setup-face-tools';
  if (s.includes('eyebrow')) return 'eyebrow-grooming-presence';
  if (s.includes('communication-style')) return 'communication-styles';
  if (s.includes('first-message')) return 'first-message-dating';
  if (s.includes('social-confidence')) return 'social-confidence-habits';
  if (s.includes('eye-shape') || s.includes('eye-makeup')) return 'eye-shape-makeup-101';
  return null;
}

function words(post) {
  const blocks = post.blocks || [];
  const text = blocks
    .map((b) => (b.type === 'list' ? (b.items || []).join(' ') : b.text || ''))
    .join(' ');
  return (text || (post.content || []).join(' ')).split(/\s+/).filter(Boolean).length;
}

const filePath = path.join(process.cwd(), 'data/blog/generated.json');
const index = JSON.parse(await fs.readFile(filePath, 'utf8'));
const groups = new Map();
const unmatched = [];

for (const post of index.posts) {
  const family = familyFromSlug(post.slug);
  if (!family) {
    unmatched.push(post.slug);
    continue;
  }
  const list = groups.get(family) || [];
  list.push(post);
  groups.set(family, list);
}

if (unmatched.length) {
  console.error('Unmatched slugs:', unmatched);
  process.exit(1);
}

const kept = [];
const redirects = { ...STATIC_REDIRECTS };

for (const [family, posts] of groups) {
  posts.sort((a, b) => words(b) - words(a) || b.date.localeCompare(a.date));
  const winner = { ...posts[0], slug: CANONICAL[family] };
  kept.push(winner);
  for (const post of posts) {
    if (post.slug !== winner.slug) redirects[post.slug] = winner.slug;
  }
}

kept.sort((a, b) => b.date.localeCompare(a.date));
index.posts = kept;
index.topicHistory = Object.keys(CANONICAL);

await fs.writeFile(filePath, `${JSON.stringify(index, null, 2)}\n`, 'utf8');
await fs.writeFile(
  path.join(process.cwd(), 'data/blog/redirects.json'),
  `${JSON.stringify(redirects, null, 2)}\n`,
  'utf8'
);

console.log(
  JSON.stringify(
    {
      kept: kept.map((p) => ({ slug: p.slug, date: p.date, words: words(p) })),
      redirectCount: Object.keys(redirects).length,
    },
    null,
    2
  )
);
