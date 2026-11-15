import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { getAllPress } from "@/lib/content";
import { formatPressDate } from "@/lib/press-date";
import { buildPressPageSchema } from "@/lib/structured-data";

const DESCRIPTION =
  "Press coverage of Talon Production House and its founder Pratham Raje Urs: interviews, profiles, and features from independent outlets.";

export const metadata: Metadata = {
  title: "Press",
  description: DESCRIPTION,
  alternates: { canonical: "/press" },
  openGraph: {
    title: "Press | Talon Production House",
    description: DESCRIPTION,
    url: "/press",
  },
  twitter: { title: "Press | Talon Production House", description: DESCRIPTION },
};

/* Linked from the footer only, not the main nav. Rows follow Careers' and
   Studio's left-label / right-content split. Entries come from
   content/press.json; summaries are our own words, never quoted copy. */
export default function PressPage() {
  const press = getAllPress();

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPressPageSchema()) }}
      />
      <header className="container-site pt-8 pb-6">
        <SplitText as="h1" className="type-display">
          Press
        </SplitText>
        <Reveal>
          <p className="type-subhead text-muted mt-4 max-w-[55ch]">
            What others have written about Talon.
          </p>
        </Reveal>
      </header>

      <div className="hairline" />

      <ul>
        {press.map((p, i) => (
          <li key={p.url}>
            <article className="container-site grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:gap-gutter">
              <Reveal index={i * 2} className="md:[grid-column:1/5]">
                <p className="type-meta">{p.outlet}</p>
                <p className="type-small text-muted mt-1">
                  <time dateTime={p.datePublished}>{formatPressDate(p.datePublished)}</time>
                  {p.author ? ` · ${p.author}` : ""}
                </p>
              </Reveal>

              <Reveal index={i * 2 + 1} className="md:[grid-column:5/13]">
                <h2 className="type-headline max-w-[30ch]">
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener"
                    className="transition-colors duration-[240ms] ease-shift hover:text-accent focus-visible:text-accent"
                  >
                    {p.headline} <span aria-hidden="true">↗</span>
                  </a>
                </h2>
                <p className="type-body text-muted mt-4 max-w-[55ch]">{p.summary}</p>
              </Reveal>
            </article>
            <div className="hairline" />
          </li>
        ))}
      </ul>
    </div>
  );
}
