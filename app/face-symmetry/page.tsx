import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FaceSymmetryTool } from '@/components/calculators/FaceSymmetryTool';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'Face Balance Check: Grooming Tips for Lighting and Symmetry',
  description:
    'Private face balance check for grooming. See how lighting, brows, and parting change facial balance. This is not an attractiveness score.',
  path: '/face-symmetry',
});

const FAQS = [
  {
    question: 'Is this an attractiveness test?',
    answer:
      'No. It looks at left-right balance to guide grooming, lighting, and parting. It does not score how attractive you are.',
  },
  {
    question: 'Why does my result change between photos?',
    answer:
      'Angle, smile, and side lighting change the reading. Use a straight-on photo in even light if you want a steadier check.',
  },
  {
    question: 'What should I change if one side reads stronger?',
    answer:
      'Start with brows, hair part, and the light source. Those three change facial balance faster than trying to "fix" bone structure.',
  },
];

export default function FaceSymmetryPage() {
  return (
    <>
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white">Face Balance Check</h1>
          <p className="mx-auto mt-3 max-w-lg text-white/65">
            Measure facial balance to guide grooming, lighting, and parting. Not a beauty score.
          </p>
        </section>
        <section className="px-4 py-12">
          <FaceSymmetryTool />
        </section>
        <ToolGuide
          heading="How to use a face balance check"
          intro="Almost every face is a little uneven. The useful question is not whether you are perfectly symmetrical. It is which grooming and lighting choices make the two sides read as one face."
          sections={[
            {
              title: 'Take a usable photo',
              body: 'Face the camera. Keep both ears roughly equally visible. Use window light from the front, not a lamp from one side. A tilted selfie will fake asymmetry.',
            },
            {
              title: 'What usually helps',
              body: 'If one brow sits higher, tidy the lower brow rather than over-plucking the higher one. If one side of the hair falls flatter, move the part a little. If photos always shade one cheek, turn toward the light.',
              bullets: [
                'Match brow tails so the eyes look level',
                'Try a part that adds a bit of height on the flatter side',
                'Keep the camera at eye level',
              ],
            },
            {
              title: 'What this tool will not do',
              body: 'It will not rank your looks, and it will not tell you to change your bone structure. Use it as a grooming note, then check the result in a normal mirror.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/face-shape-detector', label: 'Face shape detector' },
            { href: '/blog/eyebrow-grooming-guide', label: 'Eyebrow grooming guide' },
            { href: '/grooming-assessment', label: 'Grooming assessment' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
