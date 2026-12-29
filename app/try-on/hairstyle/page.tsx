import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StyleTryOn } from '@/components/tryon/StyleTryOn';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema, ToolWebAppSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata, pageUrl } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'AI Hairstyle Try-On: Preview Cuts for Your Face Shape',
  description:
    'Free hairstyle try-on on your photo. Detect face shape and preview cuts privately in the browser before you book a barber or stylist.',
  path: '/try-on/hairstyle',
});

const FAQS = [
  {
    question: 'Does the hairstyle try-on upload my photo?',
    answer:
      'The overlay runs in your browser. Use a clear front-facing selfie so the cut sits on your landmarks.',
  },
  {
    question: 'Will the preview match a real haircut?',
    answer:
      'It is a shape preview, not a salon simulation. Use it to compare length, volume, and fringe ideas, then show your barber a photo.',
  },
  {
    question: 'Which photo works best?',
    answer:
      'Even light, hair off the forehead if you can, and the camera at eye level. Heavy filters make the overlay sit wrong.',
  },
];

export default function HairstyleTryOnPage() {
  return (
    <>
      <ToolWebAppSchema
        name="AI Hairstyle Try-On"
        description="Preview hairstyle shapes on your selfie after a face shape read."
        url={pageUrl('/try-on/hairstyle')}
        featureList={['Face shape detection', 'Hairstyle overlays', 'Private in-browser preview']}
      />
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white">AI Hairstyle Try-On</h1>
          <p className="mx-auto mt-3 max-w-lg text-white/65">
            See how cuts sit on your face before the barber. Illustration overlays, fully private.
          </p>
        </section>
        <section className="px-4 py-12">
          <StyleTryOn mode="hairstyle" />
        </section>
        <ToolGuide
          heading="How to preview a haircut before you book it"
          intro="A hairstyle try-on is most useful when you already know your face shape and you are choosing between two or three cuts. Compare volume, length, and fringe. Ignore tiny texture differences."
          sections={[
            {
              title: 'What to compare',
              body: 'Look at the outline, not the illustration style. Does the cut add height? Does it cover a wide forehead? Does it add width at the jaw? Those are the decisions that change how the haircut reads.',
              bullets: [
                'Round faces: try height on top and less width at the sides',
                'Square faces: try texture that softens the jaw',
                'Long faces: try a fringe or side volume',
                'Heart faces: try a bit of weight near the chin',
              ],
            },
            {
              title: 'How to brief a barber',
              body: 'Save two screenshots: one you like and one you do not. Say the length in inches or centimeters, and name the one thing you want to change, such as "less bulk over the ears."',
            },
            {
              title: 'A practical example',
              body: 'If you have a round face and you keep getting the same short crop, preview a slightly longer top with tighter sides. If the outline looks more oval, that is the brief to take in.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/face-shape-detector', label: 'Face shape detector' },
            { href: '/blog/face-shape-hairstyles', label: 'Hairstyle guide' },
            { href: '/try-on/glasses', label: 'Glasses try-on' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
