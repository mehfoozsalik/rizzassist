import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ColorAnalysisTool } from '@/components/calculators/ColorAnalysisTool';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema, ToolWebAppSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata, pageUrl } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'Color Analysis: Find Clothing Colors That Suit You',
  description:
    'Free personal color analysis for outfits. Check undertone and seasonal colors so shirts and jackets work with your skin, hair, and eyes.',
  path: '/color-analysis',
});

const FAQS = [
  {
    question: 'What is personal color analysis?',
    answer:
      'It is a way to match clothing colors to your natural coloring. Undertone, contrast, and brightness matter more than trends.',
  },
  {
    question: 'Do I need professional draping?',
    answer:
      'Studio draping is more precise. A home check in daylight, with a white cloth and a cream cloth near your face, is enough to start.',
  },
  {
    question: 'Can I wear colors outside my season?',
    answer:
      'Yes. Keep off-season colors away from your face, or wear them as pants, shoes, or a bag.',
  },
];

export default function ColorAnalysisPage() {
  return (
    <>
      <ToolWebAppSchema
        name="Personal Color Analysis"
        description="Find clothing colors that match undertone and seasonal coloring."
        url={pageUrl('/color-analysis')}
        featureList={['Undertone check', 'Seasonal palette', 'Outfit color tips']}
      />
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white">Color Analysis</h1>
          <p className="mx-auto mt-3 max-w-lg text-white/65">
            Find clothing colors that make you look rested and clear, not washed out.
          </p>
        </section>
        <section className="px-4 py-12">
          <ColorAnalysisTool />
        </section>
        <ToolGuide
          heading="How to use color analysis for a real wardrobe"
          intro="Color analysis answers a simple question: which colors near your face make you look awake? Start with undertone, then test a few shirts in daylight. You do not need a 40-color fan on day one."
          sections={[
            {
              title: 'A 2-minute home check',
              body: 'Stand by a window with no makeup if you can. Hold a bright white cloth under your chin, then a cream or off-white cloth. If cream looks kinder, you likely lean warm. If bright white looks cleaner, you likely lean cool.',
            },
            {
              title: 'What to buy first',
              body: 'Replace the two shirts you wear most. If you live in navy and black, try the versions that match your contrast. High-contrast coloring can handle sharp black and white. Softer coloring usually looks better in charcoal, navy, or chocolate.',
              bullets: [
                'Warm and soft: olive, camel, warm blue, cream',
                'Warm and bright: coral, teal, warm red, ivory',
                'Cool and soft: dusty rose, slate, cocoa, soft white',
                'Cool and bright: true red, cobalt, icy pink, pure white',
              ],
            },
            {
              title: 'A real example',
              body: 'If a gray tee makes you look tired in office photos, try a slightly warmer gray or a navy that matches your eyes. The cut can stay the same. The color near the face is doing most of the work.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/blog/personal-color-analysis', label: 'Wardrobe color guide' },
            { href: '/style-assessment', label: 'Style assessment' },
            { href: '/body-shape-calculator', label: 'Body shape calculator' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
