import type { Metadata } from 'next';
import { NOINDEX_ROBOTS, pageMetadata } from '@/lib/seo/pageMetadata';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Personality Improvement Report',
    description:
      'Your free Rizz Assist Personality Improvement Report, strengths, growth areas, personalized recommendations, and a 30-day plan.',
    path: '/report',
  }),
  robots: NOINDEX_ROBOTS,
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
