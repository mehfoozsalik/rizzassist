import type { Metadata } from 'next';
import { NOINDEX_ROBOTS, pageMetadata } from '@/lib/seo/pageMetadata';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'My Rizz Assist Profile: Scores and Progress',
    description:
      'View completed assessments, personality scores, and improvement progress saved on your device.',
    path: '/profile',
  }),
  robots: NOINDEX_ROBOTS,
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
