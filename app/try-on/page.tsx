import Link from 'next/link';
import { Glasses, Scissors } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { pageMetadata } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'Style Try-On: Hairstyles and Glasses on Your Photo',
  description:
    'Free private try-on for hairstyles and glasses. Preview grooming looks on your selfie with on-device AI. No login required.',
  path: '/try-on',
});

const FAQS = [
  {
    question: 'What can I try on?',
    answer: 'Hairstyle overlays and glasses frames on your own selfie.',
  },
  {
    question: 'Do I need an account?',
    answer: 'No. Open a tool, upload a photo, and preview. No login required.',
  },
  {
    question: 'Should I use try-on or a detector first?',
    answer:
      'If you do not know your face shape, start with the face shape detector. Then use try-on to compare two or three looks.',
  },
];

export default function TryOnHubPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section className="bg-ink-900 px-4 py-14 text-center">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Style Try-On</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/65">
            Preview hairstyles and glasses on your own photo before you commit. Private, free, and focused on how you present yourself.
          </p>
        </section>
        <section className="bg-cream-50 px-4 py-14 dark:bg-ink-800">
          <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
            <Link
              href="/try-on/hairstyle"
              className="group rounded-2xl border border-gray-100 bg-white p-8 transition hover:border-brand-200 hover:shadow-md dark:border-white/5 dark:bg-ink-900"
            >
              <Scissors className="h-8 w-8 text-brand-500" />
              <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">Hairstyle try-on</h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-white/50">
                Detect face shape, then overlay stylized cuts aligned to your landmarks.
              </p>
              <span className="mt-4 inline-block text-sm font-semibold text-brand-600 group-hover:underline">
                Open hairstyle try-on
              </span>
            </Link>
            <Link
              href="/try-on/glasses"
              className="group rounded-2xl border border-gray-100 bg-white p-8 transition hover:border-brand-200 hover:shadow-md dark:border-white/5 dark:bg-ink-900"
            >
              <Glasses className="h-8 w-8 text-brand-500" />
              <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">Glasses try-on</h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-white/50">
                Preview frame shapes on your selfie to match your face proportions.
              </p>
              <span className="mt-4 inline-block text-sm font-semibold text-brand-600 group-hover:underline">
                Open glasses try-on
              </span>
            </Link>
          </div>
        </section>
        <ToolGuide
          heading="When to use a style try-on"
          intro="Try-on is for comparison, not for a perfect render. Use it when you are stuck between a shorter cut and a longer one, or between round frames and square frames."
          sections={[
            {
              title: 'A simple order',
              body: 'Find your face shape, pick two options that contrast that shape, preview both, then take the better outline to a barber or optical shop.',
            },
            {
              title: 'What try-on cannot do',
              body: 'It will not copy your exact hair texture or a specific designer frame. Treat it as a silhouette check.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/face-shape-detector', label: 'Face shape detector' },
            { href: '/blog/glasses-for-face-shape', label: 'Glasses guide' },
            { href: '/blog/face-shape-hairstyles', label: 'Hairstyle guide' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
