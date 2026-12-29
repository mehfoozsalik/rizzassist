import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAssessment } from '@/lib/assessments/registry';
import { pageMetadata } from '@/lib/seo/pageMetadata';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { FaqSchema } from '@/components/seo/SchemaMarkup';
import { AssessmentExperience } from '@/components/assessments/AssessmentExperience';

export function assessmentMetadata(slug: string): Metadata {
  const def = getAssessment(slug);
  if (!def) return {};
  return pageMetadata({
    title: `${def.title}: Free ${def.minutes}-Minute Online Assessment`,
    description: def.description,
    path: `/${def.slug}`,
  });
}

export function AssessmentToolPage({ slug }: { slug: string }) {
  const def = getAssessment(slug);
  if (!def) notFound();

  return (
    <>
      <Navbar />
      <FaqSchema
        items={
          def.faqs.some((f) => f.question.toLowerCase().includes('measure'))
            ? def.faqs
            : [
                {
                  question: `What does the ${def.title} measure?`,
                  answer: def.whatItMeasures,
                },
                ...def.faqs,
              ]
        }
      />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-800">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
          <Breadcrumbs
            crumbs={[
              { name: 'Home', href: '/' },
              { name: 'Tools', href: '/tools' },
              { name: def.title, href: `/${def.slug}` },
            ]}
          />
          <div className="mt-6">
            <AssessmentExperience definition={def} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
