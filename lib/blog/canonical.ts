import type { BlogPost } from './types';

/** One public URL per topic. Old generated and static slugs 301 here. */
export const CANONICAL_BLOG_SLUGS: Record<string, string> = {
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

export const STATIC_BLOG_REDIRECTS: Record<string, string> = {
  'face-shape-grooming-guide': 'face-shape-hairstyles',
  'mens-eyebrow-grooming-presence': 'eyebrow-grooming-guide',
  'body-shape-vs-body-type-confidence': 'body-shape-vs-body-type',
  'first-photo-setup-face-tools': 'photo-setup-face-eye-tools',
  'communication-styles-self-awareness': 'communication-styles',
  'dating-communication-first-impressions': 'dating-first-impressions',
};

export function topicFamilyFromSlug(slug: string): string | null {
  const s = slug.replace(/-\d{8}$/, '');
  if (s.startsWith('body-shape-vs')) return 'body-shape-vs-type';
  if (s.includes('face-shape') && (s.includes('hair') || s.includes('grooming'))) {
    return 'face-shape-hairstyles';
  }
  if (s.includes('glasses') || s.includes('frames-by-face')) {
    return 'glasses-for-face-shape';
  }
  if (s.includes('first-impression') || s.includes('dating-first-impression')) {
    return 'dating-first-impressions';
  }
  if (s.includes('color-analysis') || s.includes('personal-color')) {
    return 'color-analysis-wardrobe';
  }
  if (s.includes('charisma')) return 'charisma-conversation';
  if (s.includes('photo-setup')) return 'photo-setup-face-tools';
  if (s.includes('eyebrow')) return 'eyebrow-grooming-presence';
  if (s.includes('communication-style')) return 'communication-styles';
  if (s.includes('first-message')) return 'first-message-dating';
  if (s.includes('social-confidence')) return 'social-confidence-habits';
  if (s.includes('eye-shape') || s.includes('eye-makeup')) return 'eye-shape-makeup-101';
  return null;
}

export function canonicalSlugFor(slug: string): string {
  if (STATIC_BLOG_REDIRECTS[slug]) return STATIC_BLOG_REDIRECTS[slug];
  const family = topicFamilyFromSlug(slug);
  if (family && CANONICAL_BLOG_SLUGS[family]) return CANONICAL_BLOG_SLUGS[family];
  return slug;
}

export function wordCount(post: BlogPost): number {
  const fromBlocks = (post.blocks || [])
    .map((b) => {
      if (b.type === 'list') return b.items.join(' ');
      if (b.type === 'image') return '';
      return 'text' in b ? b.text : '';
    })
    .join(' ');
  const text = fromBlocks || (post.content || []).join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}
