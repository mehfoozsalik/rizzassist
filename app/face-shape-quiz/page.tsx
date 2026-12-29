import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FaceShapeQuiz } from '@/components/calculators/FaceShapeQuiz';
import { ToolGuide } from '@/components/seo/ToolGuide';
import { FaqSchema } from '@/components/seo/SchemaMarkup';
import { pageMetadata } from '@/lib/seo/pageMetadata';

export const metadata = pageMetadata({
  title: 'Face Shape Quiz: Find Your Shape in 3 Questions',
  description:
    'Take a free face shape quiz. Answer three questions about forehead, jaw, and face length to get a grooming estimate for hair and glasses.',
  path: '/face-shape-quiz',
});

const FAQS = [
  {
    question: 'How accurate is a 3-question face shape quiz?',
    answer:
      'It is a fast estimate, not a lab measurement. Use it when you want a starting point, then confirm with a photo detector or a tape measure if the result will guide a haircut.',
  },
  {
    question: 'Do I need a photo for this quiz?',
    answer: 'No. The quiz uses what you see in the mirror: forehead width, jaw shape, and whether your face looks longer or wider.',
  },
  {
    question: 'What should I do after I get a shape?',
    answer:
      'Check one haircut and one pair of frames that contrast your outline. Then preview them if you want a visual before you commit.',
  },
];

export default function FaceShapeQuizPage() {
  return (
    <>
      <FaqSchema items={FAQS} />
      <Navbar />
      <main id="main-content" className="bg-cream-50 dark:bg-ink-900">
        <section className="bg-ink-900 px-4 py-12 text-center">
          <h1 className="text-3xl font-extrabold text-white">Face Shape Quiz</h1>
          <p className="mx-auto mt-3 max-w-lg text-white/65">
            Three questions. A grooming-focused face shape estimate. No photo needed.
          </p>
        </section>
        <section className="mx-auto max-w-lg px-4 py-12">
          <FaceShapeQuiz />
        </section>
        <ToolGuide
          heading="When a face shape quiz is enough"
          intro="Use this quiz when you want a quick read before a haircut or a glasses shop visit. It will not replace a careful measurement, and that is fine. Most people only need a direction: longer, wider, softer, or sharper."
          sections={[
            {
              title: 'How to answer honestly',
              body: 'Look in a mirror with hair pulled back. Do not tilt your chin to make the jaw look sharper. Answer for the face you have today, not the one in a filtered selfie.',
            },
            {
              title: 'What each answer is checking',
              body: 'The quiz is looking at three signals: how wide the forehead is compared with the jaw, whether the jaw is rounded or angular, and whether the face reads long or compact.',
              bullets: [
                'Forehead wider than jaw often points toward heart',
                'Jaw as wide as the forehead often points toward square',
                'Length clearly greater than width often points toward oblong',
              ],
            },
            {
              title: 'After you get a result',
              body: 'Pick one change you can test this week. A side part, a shorter fringe, or a frame shape is enough. If you are booking a cut, take the result and a photo of a style you like.',
            },
          ]}
          faqs={FAQS}
          links={[
            { href: '/face-shape-detector', label: 'AI face shape detector' },
            { href: '/face-shape-calculator', label: 'Measurement calculator' },
            { href: '/blog/face-shape-hairstyles', label: 'Hairstyles by face shape' },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
