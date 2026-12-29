import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StyleTryOn } from '@/components/tryon/StyleTryOn';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema, ToolWebAppSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata, pageUrl } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'Glasses Try-On: Preview Frames on Your Face',
  description:
    'Free glasses try-on. Overlay frame shapes on your selfie and see which frames balance your face before you buy.',
  path: '/try-on/glasses',
});

const FAQS = [
  {
    question: 'How do I choose frames for my face shape?',
    answer:
      'Start with contrast. Round faces usually suit angular frames. Square faces usually suit rounder frames. Long faces usually suit taller frames.',
  },
  {
    question: 'Does frame size matter as much as shape?',
    answer:
      'Yes. Frames that are much wider than your face slide and look heavy. Frames that sit inside the face can look pinched. Match width to your temples.',
  },
  {
    question: 'Can I use this for sunglasses too?',
    answer: 'Yes. The same outline rules apply. Check that the lens does not cover your brows in a strange way.',
  },
];

export default function GlassesTryOnPage() {
  return (
    <>
      <ToolWebAppSchema
        name="Glasses Try-On"
        description="Preview glasses frames on your selfie with on-device face detection."
        url={pageUrl('/try-on/glasses')}
        featureList={['Frame overlays', 'Face landmark alignment', 'Private preview']}
      />
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white">Glasses Try-On</h1>
          <p className="mx-auto mt-3 max-w-lg text-white/65">
            Preview frames that complement your face proportions before you buy.
          </p>
        </section>
        <section className="px-4 py-12">
          <StyleTryOn mode="glasses" />
        </section>
        <ToolGuide
          heading="How to try on glasses without buying three pairs"
          intro="Use the try-on to reject frames that fight your face, then try the shortlist in a shop. Shape, width, and brow line matter more than the brand name on the temple."
          sections={[
            {
              title: 'Match shape to outline',
              body: 'If your face is round, look for rectangles or wayfarer-style corners. If your jaw is square, look for rounds or ovals. If your face is long, look for frames with more lens height.',
            },
            {
              title: 'Check three fit points',
              body: 'The frame should sit close to the width of your face, the bridge should not pinch, and the top of the frame should follow or sit just under the brow. If any of those fail, keep looking.',
              bullets: [
                'Too wide: frames extend past the temples',
                'Too narrow: the outer edge cuts into the face',
                'Too low: the frame covers the cheek in a heavy way',
              ],
            },
            {
              title: 'A practical example',
              body: 'If you have a square jaw and keep buying sharp rectangles, preview a rounder acetate frame. If the face looks softer and the jaw less boxed-in, that is the shape to try on in person.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/blog/glasses-for-face-shape', label: 'Frames by face shape' },
            { href: '/face-shape-detector', label: 'Face shape detector' },
            { href: '/try-on/hairstyle', label: 'Hairstyle try-on' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
