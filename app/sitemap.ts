import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
import { getAllPosts } from '@/lib/blog/posts';
import { ASSESSMENTS, APPEARANCE_TOOLS } from '@/lib/assessments/registry';

const STATIC_LASTMOD = '2026-12-29';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogPosts = await getAllPosts();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/tools`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/face-shape-detector`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/face-shape-calculator`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/face-shape-quiz`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/face-symmetry`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/try-on`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/try-on/hairstyle`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/try-on/glasses`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/color-analysis`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/professionals`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/body-type-calculator`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/body-shape-calculator`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/eye-shape-detector`, lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/how-it-works`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/faq`, lastModified: STATIC_LASTMOD, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${SITE_URL}/privacy`, lastModified: STATIC_LASTMOD, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const appearanceExtra = APPEARANCE_TOOLS.filter(
    (t) => !staticRoutes.some((r) => r.url === `${SITE_URL}${t.href}`)
  ).map((t) => ({
    url: `${SITE_URL}${t.href}`,
    lastModified: STATIC_LASTMOD,
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  const assessments = ASSESSMENTS.map((a) => ({
    url: `${SITE_URL}/${a.slug}`,
    lastModified: STATIC_LASTMOD,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const posts = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.date || STATIC_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...appearanceExtra, ...assessments, ...posts];
}
