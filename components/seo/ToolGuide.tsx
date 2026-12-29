import Link from 'next/link';

export type ToolGuideFaq = { question: string; answer: string };

export function ToolGuide({
  heading,
  intro,
  sections,
  faqs,
  links,
}: {
  heading: string;
  intro: string;
  sections: { title: string; body: string; bullets?: string[] }[];
  faqs: ToolGuideFaq[];
  links?: { href: string; label: string }[];
}) {
  return (
    <section className="bg-white px-4 py-14 dark:bg-ink-900">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{heading}</h2>
        <p className="mt-3 text-gray-600 dark:text-white/60">{intro}</p>

        {sections.map((section) => (
          <div key={section.title} className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{section.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">
              {section.body}
            </p>
            {section.bullets?.length ? (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-gray-600 dark:text-white/60">
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}

        <h3 className="mt-10 text-lg font-semibold text-gray-900 dark:text-white">
          Frequently asked questions
        </h3>
        <dl className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <dt className="font-semibold text-gray-900 dark:text-white">{faq.question}</dt>
              <dd className="mt-1 text-sm text-gray-600 dark:text-white/60">{faq.answer}</dd>
            </div>
          ))}
        </dl>

        {links?.length ? (
          <p className="mt-10 text-center text-sm text-gray-500 dark:text-white/45">
            {links.map((link, i) => (
              <span key={link.href}>
                {i > 0 ? ' · ' : null}
                <Link href={link.href} className="font-medium text-brand-600 underline">
                  {link.label}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  );
}
