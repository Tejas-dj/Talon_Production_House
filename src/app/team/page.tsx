import type { Metadata } from "next";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { TiltCard } from "@/components/motion/TiltCard";
import { getPressFor } from "@/lib/content";
import { formatPressDate } from "@/lib/press-date";
import { buildTeamMemberSchemas, buildTeamProfileSchemas } from "@/lib/structured-data";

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
    portraitId: "Team_Headshot/Vikram_Headshot.jpeg" as string | undefined,
    profileCreated: "2026-07-22T15:10:59+05:30",
    profileModified: "2026-11-23T12:00:00+05:30",
  },
] as const;

/* Wider team: name, title and portrait only, no bio. Rendered as a compact
 * grid under LEADERS and given a plain Person entity each (no ProfilePage,
 * since a name and title alone is too thin a profile). Exported for the
 * sitemap like LEADERS. Names must match TEAM_MEMBER_NAMES in
 * src/lib/structured-data.ts so matching project credits link here. */
export const TEAM_MEMBERS = [
  {
    name: "Lokesh Lingaraju",
    title: "Cinematographer",
    portraitPlaceholder: "LL",
    portraitId: "Team_Headshot/Lokesh_Lingaraju_Headshot.jpeg" as string | undefined,
    sameAs: [
      "https://www.instagram.com/lokesh_lingaraju_/",
      "https://in.bookmyshow.com/person/lokesh-lingaraju/2042146",
    ] as readonly string[],
  },
  {
    name: "Aarya Achal",
    title: "Cinematographer & Photographer",
    portraitPlaceholder: "AA",
    portraitId: "Team_Headshot/Aarya_Achal_Headshot.jpeg" as string | undefined,
    sameAs: [
      "https://www.linkedin.com/in/aarya-achal-52871128a/",
      "https://www.instagram.com/aarya.achal/",
    ] as readonly string[],
  },
  {
    name: "Sankalp Ashirwad Mandol",
    title: "Art Director",
    portraitPlaceholder: "SAM",
    portraitId: "Team_Headshot/Sam _Sankalp_Headshot.jpeg" as string | undefined,
    sameAs: [] as readonly string[],
  },
  {
    name: "Infant John",
    title: "Cinematographer",
    portraitPlaceholder: "IJ",
    portraitId: "Team_Headshot/Infant_John_Headshot.jpeg" as string | undefined,
    sameAs: ["https://infant-john-portfolio.vercel.app/"] as readonly string[],
  },
  {
    name: "Prashant Daniel",
    title: "Colourist",
    portraitPlaceholder: "PD",
    portraitId: "Team_Headshot/Prashant_Daniel_Headshot.jpeg" as string | undefined,
    sameAs: ["https://www.instagram.com/colorist_daniel/"] as readonly string[],
  },
] as const;

export default function TeamPage() {
  const profileSchemas = [
    ...buildTeamProfileSchemas(LEADERS),
    ...buildTeamMemberSchemas(TEAM_MEMBERS),
  ];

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
        <section key={leader.name} id={leader.name.toLowerCase().replace(/\s+/g, "-")} className="scroll-mt-(--header-height)">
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

      <section className="container-site py-7" aria-labelledby="crew-heading">
        <Reveal>
          <h2 id="crew-heading" className="type-meta text-muted">The Crew</h2>
        </Reveal>
        <ul className="mt-6 grid grid-cols-2 gap-x-gutter gap-y-6 md:grid-cols-4">
          {TEAM_MEMBERS.map((member, i) => (
            <li key={member.name} id={member.name.toLowerCase().replace(/\s+/g, "-")} className="scroll-mt-(--header-height)">
              <Reveal index={i}>
                <TiltCard className="aspect-[3/4] overflow-hidden">
                  <div className="relative flex h-full w-full items-center justify-center bg-surface" data-tilt-portrait>
                    {member.portraitId ? (
                      <CloudinaryImage
                        id={member.portraitId}
                        preset="portraitCard"
                        alt={`${member.name} portrait`}
                        fill
                        sizes="(min-width: 768px) 25vw, 50vw"
                        className="object-cover"
                      />
                    ) : (
                      <span
                        className="select-none text-muted opacity-20"
                        style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 800, fontStretch: "125%", letterSpacing: "-0.02em" }}
                      >
                        {member.portraitPlaceholder}
                      </span>
                    )}
                  </div>
                </TiltCard>
                <h3 className="type-subhead mt-4">{member.name}</h3>
                <p className="type-small text-muted mt-1">{member.title}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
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
