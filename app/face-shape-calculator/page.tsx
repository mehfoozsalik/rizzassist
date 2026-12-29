import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FaceShapeCalculator } from '@/components/calculators/FaceShapeCalculator';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema, ToolWebAppSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata, pageUrl } from '@/lib/seo/pageMetadata';

const PAGE_URL = pageUrl('/face-shape-calculator');

export const metadata = pageMetadata({
  title: 'Face Shape Calculator: Measure Your Face for Hair and Glasses',
  description:
    'Free face shape calculator. Measure forehead, cheekbones, jaw, and face length to find oval, round, square, heart, or oblong, then get hair and glasses tips.',
  path: '/face-shape-calculator',
});

const FAQS = [
  {
    question: 'How do I measure my face shape at home?',
    answer:
      'Use a soft tape. Measure forehead width, cheekbone width, jaw width, and face length from hairline to chin. Compare those four numbers. The widest point and the length usually tell you the shape.',
  },
  {
    question: 'Is a calculator as accurate as a photo detector?',
    answer:
      'A careful measurement is close enough for grooming choices. A photo detector is faster if lighting is even and you face the camera straight on. Use both if the first result feels off.',
  },
  {
    question: 'What if my numbers sit between two shapes?',
    answer:
      'Most faces are mixed. Use the closer shape as a starting point, then check hair and glasses in a mirror. Fit and comfort beat a perfect label.',
  },
];

export default function FaceShapeCalculatorPage() {
  return (
    <>
      <ToolWebAppSchema
        name="Face Shape Calculator"
        description="Measure forehead, cheekbones, jaw, and face length to estimate face shape."
        url={PAGE_URL}
        featureList={['Tape-measure face shape', 'Hair and glasses tips', 'No photo required']}
      />
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            Face Shape Calculator
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/65">
            Enter four measurements to find your face shape and get hair and glasses direction. No photo required.
          </p>
        </section>
        <section className="px-4 py-12">
          <FaceShapeCalculator />
        </section>
        <ToolGuide
          heading="How to use a face shape calculator"
          intro="A face shape calculator turns four numbers into a practical label: oval, round, square, heart, diamond, oblong, or triangle. You do not need a studio photo. You need a tape, a mirror, and honest measurements."
          sections={[
            {
              title: 'Where to measure',
              body: 'Stand straight and look ahead. Keep the tape snug, not tight. Write the numbers down before you compare them.',
              bullets: [
                'Forehead: across the widest part, usually just above the brows',
                'Cheekbones: across the face under the eyes, at the widest cheek point',
                'Jaw: from one jaw angle to the other, under the ears',
                'Length: hairline at the center of the forehead down to the chin',
              ],
            },
            {
              title: 'How to read the result',
              body: 'If length is clearly greater than width and the jaw is soft, you are often oval or oblong. If width and length are close, look at the jaw. A sharp jaw leans square. A jaw narrower than the forehead leans heart.',
            },
            {
              title: 'What to do with the shape',
              body: 'Use the shape to choose contrast. Round faces usually like height and angles in hair and frames. Square faces often soften with texture. Long faces usually want width at the sides.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/face-shape-detector', label: 'Detect from a photo' },
            { href: '/blog/face-shape-hairstyles', label: 'Hairstyle guide' },
            { href: '/try-on/glasses', label: 'Glasses try-on' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
