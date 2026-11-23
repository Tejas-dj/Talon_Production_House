import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BunnyPlayer } from "@/components/media/BunnyPlayer";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectStillsGallery } from "@/components/work/ProjectStillsGallery";
import { getAllProjects, getProjectBySlug } from "@/lib/content";
import { bunnyThumbnailUrl } from "@/lib/media/bunny";
import { cdnImageUrl } from "@/lib/media/presets";
import { SITE_URL } from "@/lib/site";
import { buildBreadcrumbSchema, buildVideoObjectSchema, teamMemberHref } from "@/lib/structured-data";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

function truncateDescription(text: string, maxLength = 155): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };

  const description = truncateDescription(project.synopsis);
  const ogTitle = `${project.title} | Talon Production House`;
  const ogImage = project.posterImageId
    ? cdnImageUrl(project.posterImageId)
    : (bunnyThumbnailUrl(project.bunnyVideoId) ?? "");

  return {
    title: project.title,
    description,
    alternates: { canonical: `/work/motion/${project.slug}` },
    openGraph: {
      title: ogTitle,
      description,
      url: `/work/motion/${project.slug}`,
      images: [{ url: ogImage, width: 1200, height: 630, alt: project.title }],
    },
    twitter: { title: ogTitle, description, images: [ogImage] },
  };
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="type-meta text-muted">{label}</dt>
      <dd className="type-body">{value}</dd>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const projects = getAllProjects();
  const currentIndex = projects.findIndex((p) => p.slug === project.slug);
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const videoObjectSchema = buildVideoObjectSchema(project);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Motion", url: `${SITE_URL}/work/motion` },
    { name: project.title, url: `${SITE_URL}/work/motion/${project.slug}` },
  ]);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([videoObjectSchema, breadcrumbSchema]) }}
      />

      <div className="aspect-video w-full">
        <BunnyPlayer
          videoId={project.bunnyVideoId}
          title={project.title}
          posterImageId={project.posterImageId}
          className="h-full w-full"
        />
      </div>

      <header className="container-site pt-8 pb-6">
        {project.subtitle ? (
          <>
            <p className="type-display mb-2 uppercase">{project.client}</p>
            <h1 className="type-headline mb-3">{project.subtitle}</h1>
            {project.tagline && (
              <p className="type-meta text-muted mb-4">{project.tagline}</p>
            )}
            {project.headerDescription && (
              <Reveal>
                <p className="type-body max-w-[70ch]">{project.headerDescription}</p>
              </Reveal>
            )}
          </>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="type-meta text-muted">{project.category}</span>
              <span className="type-meta text-muted opacity-40">/</span>
              <span className="type-meta text-muted">{project.format}</span>
              <span className="type-meta text-muted opacity-40">/</span>
              <span className="type-meta text-muted">{String(project.year)}</span>
            </div>
            <p className="type-meta text-muted mb-2">{project.client}</p>
            <h1 className="type-headline flex items-baseline gap-2">
              <span className="text-muted opacity-30" aria-hidden="true">&ldquo;</span>
              {project.title}
              <span className="text-muted opacity-30" aria-hidden="true">&rdquo;</span>
            </h1>
          </>
        )}

        <Reveal className="mt-6">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
            <MetaField label="Client" value={project.client} />
            <MetaField
              label={project.releaseDate ? "Released" : "Year"}
              value={project.releaseDate ?? String(project.year)}
            />
            <MetaField label="Type" value={project.displayCategory ?? project.category} />
            {!project.productionCompany && (
              <MetaField label="Format" value={project.format} />
            )}
            <MetaField label="Runtime" value={project.runtime} />
            {project.productionCompany && (
              <MetaField label="Production Company" value={project.productionCompany} />
            )}
            <MetaField label="Role" value={project.role} />
          </dl>
        </Reveal>
      </header>

      <div className="hairline" />

      {/* Credits + Synopsis — structured layout inspired by Pure Cinema's "/ About the project" + "/ Credits" sections */}
      <section className="container-site grid grid-cols-1 gap-8 pt-6 pb-6 md:grid-cols-12 md:gap-gutter">
        <div className="md:[grid-column:1/5]">
          <h2 className="type-meta text-muted mb-3">/ Credits</h2>
          <ul className="flex flex-col">
            {project.credits.map((c) => (
              <li
                key={`${c.role}-${c.name}`}
                className="hairline flex items-baseline justify-between gap-3 py-2 first:border-t-0"
              >
                <span className="type-small text-muted shrink-0">{c.role}</span>
                {teamMemberHref(c.name) ? (
                  <Link
                    href={teamMemberHref(c.name)!}
                    className="type-small text-right transition-colors duration-[240ms] ease-shift hover:text-accent focus-visible:text-accent"
                  >
                    {c.name}
                  </Link>
                ) : (
                  <span className="type-small text-right">{c.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        {/* Sticky so a long credits roll doesn't leave this column empty. */}
        <div className="md:sticky md:top-(--header-height) md:self-start md:[grid-column:7/13]">
          <h2 className="type-meta text-muted mb-3">/ About the Project</h2>
          <Reveal>
            <div className="max-w-[70ch] space-y-4">
              {project.synopsis.split("\n\n").map((paragraph, i) => (
                <p key={i} className="type-body">{paragraph}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {project.studioNoteHeading && project.studioNote && (
        <>
          <div className="hairline" />
          <section className="container-site pt-6 pb-6">
            <h2 className="type-meta text-muted mb-3">/ {project.studioNoteHeading}</h2>
            <Reveal>
              <p className="type-body max-w-[70ch]">{project.studioNote}</p>
            </Reveal>
          </section>
        </>
      )}

      {project.streamingLinks && project.streamingLinks.length > 0 && (
        <>
          <div className="hairline" />
          <section className="container-site pt-6 pb-6">
            <h2 className="type-meta text-muted mb-3">
              / Listen to {project.songTitle ?? project.title}
            </h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-3">
              {project.streamingLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener"
                    className="link-draw type-meta inline-block pb-1"
                  >
                    {link.platform}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {project.stillImageIds && project.stillImageIds.length > 0 && (
        <section className="container-site pb-6">
          <ProjectStillsGallery
            projectTitle={project.title}
            stillImageIds={project.stillImageIds}
          />
        </section>
      )}

      <div className="hairline" />

      <nav
        aria-label="More projects"
        className="container-site grid grid-cols-1 gap-8 pt-8 pb-8 md:grid-cols-12 md:gap-gutter"
      >
        <Link
          href={`/work/motion/${prevProject.slug}`}
          className="link-draw block pb-1 md:[grid-column:1/6]"
        >
          <span className="type-meta text-muted mb-2 block">Previous</span>
          <span className="type-display block">{prevProject.title}</span>
        </Link>
        <Link
          href={`/work/motion/${nextProject.slug}`}
          className="link-draw block pb-1 md:[grid-column:8/13]"
        >
          <span className="type-meta text-muted mb-2 block">Next</span>
          <span className="type-display block">{nextProject.title}</span>
        </Link>
      </nav>
    </article>
  );
}
