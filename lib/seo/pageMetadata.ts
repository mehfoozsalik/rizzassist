import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/config';

const DEFAULT_OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Rizz Assist: AI rizz coach for pickup lines, style tips, and look analysis',
};

export function pageUrl(path: string): string {
  if (!path || path === '/') return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Strip a trailing brand suffix so the root title template does not double it. */
export function bareTitle(title: string): string {
  return title.replace(/\s*\|\s*Rizz Assist\s*$/i, '').trim();
}

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  image,
  imageAlt,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  image?: string;
  imageAlt?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const cleanTitle = bareTitle(title);
  const url = pageUrl(path);
  const ogImage = image
    ? { url: image, width: 1200, height: 630, alt: imageAlt || cleanTitle }
    : DEFAULT_OG_IMAGE;
  const branded = `${cleanTitle} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: branded } : cleanTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: branded,
      description,
      url,
      siteName: SITE_NAME,
      type,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: branded,
      description,
      images: [typeof ogImage.url === 'string' ? ogImage.url : '/twitter-image.png'],
    },
  };
}

export const NOINDEX_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};
