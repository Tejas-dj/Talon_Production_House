import type { Metadata } from "next";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { TiltCard } from "@/components/motion/TiltCard";
import { getPressFor } from "@/lib/content";
import { formatPressDate } from "@/lib/press-date";
import { buildTeamProfileSchemas } from "@/lib/structured-data";

const DESCRIPTION =
  "Meet the team behind Talon Production House — the people shaping every frame, every project, every decision.";

export const metadata: Metadata = {
  title: "The Team",
  description: DESCRIPTION,
  alternates: { canonical: "/team" },
  openGraph: {
    title: "The Team | Talon Production House",
    description: DESCRIPTION,
    url: "/team",
  },
  twitter: {
    title: "The Team | Talon Production House",
    description: DESCRIPTION,
  },
};

/* Exported so sitemap.ts can list portrait images without duplicating ids.
 *
 * `profileCreated`/`profileModified` feed the ProfilePage JSON-LD. They are
 * literal ISO 8601 datetimes with the +05:30 offset because Google rejects a
 * date-only value for these, and because they have to track when the profile
 * itself last changed — not when the site was last deployed. Update the
 * `profileModified` line for a person whenever their bio, title, or portrait
 * changes; leave it alone for every other kind of edit. */
export const LEADERS = [
  {
    name: "Pratham Raje Urs",
    title: "CEO & Founder",
    bio: "Pratham is the founder and CEO of Talon Production House, a production company built on a singular vision: craft before convenience. A director and filmmaker with 6 years of experience, he oversees every project from concept through final delivery, working with the conviction that the work itself is the only portfolio that matters.",
    portraitPlaceholder: "PRU",
    portraitId: "Team_Headshot/Pratham_Headshot.jpg" as string | undefined,
    profileCreated: "2026-07-22T15:10:59+05:30",
    profileModified: "2026-11-15T15:30:00+05:30",
  },
  {
    name: "Vikram Adithya Reddy",
    title: "Managing Director",
    bio: "Vikram is the producer behind Talon's operational backbone, bringing 3 years of experience to every shoot. He makes sure every shoot runs on time, every rental is seamless, and every client interaction reflects the standard the studio was built on: no shortcuts, no surprises.",
    portraitPlaceholder: "VAR",
    portraitId: "Team_Headshot/Vikram Photo 2.jpg.jpeg" as string | undefined,
    profileCreated: "2026-07-22T15:10:59+05:30",
    profileModified: "2026-08-28T22:13:21+05:30",
  },
] as const;

export default function TeamPage() {
  const profileSchemas = buildTeamProfileSchemas(LEADERS);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchemas) }}
      />
      <header className="container-site pt-8 pb-6">
        <SplitText as="h1" className="type-display">The Team</SplitText>
        <Reveal>
          <p className="type-subhead text-muted mt-4 max-w-[55ch]">
            The people behind the lens, the decisions, and the standard.
          </p>
        </Reveal>
      </header>

      <div className="hairline" />

      {LEADERS.map((leader, i) => (
        <section key={leader.name}>
          <div className="container-site grid grid-cols-1 gap-6 py-7 md:grid-cols-12 md:gap-gutter">
            {/* Portrait area with 3D tilt */}
            <div
              className={`md:col-span-5 md:w-[420px] ${
                i % 2 === 1 ? "md:col-start-8 md:row-start-1 md:ml-auto" : ""
              }`}
            >
              <TiltCard className="aspect-[3/4] overflow-hidden">
                <Reveal index={0} className="h-full w-full">
                  <div className="relative flex h-full w-full items-center justify-center bg-surface" data-tilt-portrait>
                    {leader.portraitId ? (
                      <CloudinaryImage
                        id={leader.portraitId}
                        preset="portraitCard"
                        alt={`${leader.name} portrait`}
                        fill
                        sizes="(min-width: 768px) 420px, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <span
                        className="select-none text-muted opacity-20"
                        style={{ fontSize: "clamp(4rem, 10vw, 8rem)", fontWeight: 800, fontStretch: "125%", letterSpacing: "-0.02em" }}
                      >
                        {leader.portraitPlaceholder}
                      </span>
                    )}
                  </div>
                </Reveal>
              </TiltCard>
            </div>

            {/* Text block */}
            <div
              className={`flex flex-col justify-end md:col-span-6 ${
                i % 2 === 1 ? "md:col-start-1 md:row-start-1" : "md:col-start-7"
              }`}
            >
              <Reveal index={1}>
                <p className="type-meta text-muted">{leader.title}</p>
              </Reveal>
              <Reveal index={2}>
                <h2 className="type-headline mt-3">{leader.name}</h2>
              </Reveal>
              <Reveal index={3}>
                <p className="type-body text-muted mt-4 max-w-[50ch]">
                  {leader.bio}
                </p>
              </Reveal>
              <FeaturedIn name={leader.name} />
            </div>
          </div>

          <div className="hairline" />
        </section>
      ))}
    </div>
  );
}

/* Press coverage about this person (content/press.json). Renders nothing
   for someone with no coverage. Plain accent hover instead of link-draw:
   the headline wraps, and link-draw's underline assumes a single line. */
function FeaturedIn({ name }: { name: string }) {
  const press = getPressFor(name);
  if (press.length === 0) return null;

  return (
    <Reveal index={4}>
      <div className="mt-6 max-w-[50ch]">
        <p className="type-meta text-muted">Featured in</p>
        <ul className="mt-3 flex flex-col gap-3">
          {press.map((p) => (
            <li key={p.url}>
              <p className="type-small text-muted">
                {p.outlet} · {formatPressDate(p.datePublished)}
              </p>
              <a
                href={p.url}
                target="_blank"
                rel="noopener"
                className="type-body mt-1 inline-block transition-colors duration-[240ms] ease-shift hover:text-accent focus-visible:text-accent"
              >
                {p.headline} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
