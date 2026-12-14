/**
 * JSON-LD builders — the single place structured data gets assembled, same
 * "one place builds this" convention as media/presets.ts and site.ts.
 * Callers embed the result via
 * <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
 */

import { getAllPress, getPressFor, getStudioSpace } from "./content";
import type { PhotoSeries, PressMention, VideoProject } from "./content-types";
import { bunnyThumbnailUrl } from "./media/bunny";
import { getPhotoDescription, getPhotoTitle } from "./media/photo-metadata";
import { cdnImageUrl } from "./media/presets";
import { CONTACT_LINKS, GOOGLE_MAPS_URL, SITE_URL, STUDIO_ADDRESS_PARTS } from "./site";

const ORG_ID = `${SITE_URL}/#organization`;

/** "09:45" -> "PT9M45S", "01:11:21" -> "PT1H11M21S". */
export function runtimeToIso8601(runtime: string): string {
  const parts = runtime.split(":").map(Number);
  const [hours, minutes, seconds] =
    parts.length === 3 ? parts : [0, parts[0] ?? 0, parts[1] ?? 0];
  let duration = "PT";
  if (hours) duration += `${hours}H`;
  if (minutes) duration += `${minutes}M`;
  duration += `${seconds}S`;
  return duration;
}

/**
 * LocalBusiness for the Studio page. No openingHoursSpecification — no real
 * hours exist anywhere in content or site.ts, so it's omitted rather than
 * invented.
 */
export function buildLocalBusinessSchema() {
  const studio = getStudioSpace();
  const phone = CONTACT_LINKS.find((c) => c.label === "Phone");

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#local-business`,
    name: "Talon Production House",
    url: SITE_URL,
    image: cdnImageUrl(studio.heroImageId),
    telephone: phone?.handle,
    address: {
      "@type": "PostalAddress",
      streetAddress: STUDIO_ADDRESS_PARTS.street,
      addressLocality: STUDIO_ADDRESS_PARTS.locality,
      addressRegion: STUDIO_ADDRESS_PARTS.region,
      postalCode: STUDIO_ADDRESS_PARTS.postalCode,
      addressCountry: STUDIO_ADDRESS_PARTS.country,
    },
    hasMap: GOOGLE_MAPS_URL,
    parentOrganization: { "@id": ORG_ID },
  };
}

/**
 * VideoObject for a project detail page. thumbnailUrl mirrors the same
 * posterImageId -> R2 CDN, else Bunny-thumbnail fallback already used by
 * the page's own generateMetadata. contentUrl/embedUrl are only included
 * when the Bunny pull zone is configured — mirrors bunnyThumbnailUrl's own
 * graceful-omission pattern rather than throwing.
 */
export function buildVideoObjectSchema(project: VideoProject) {
  const thumbnailUrl = project.posterImageId
    ? cdnImageUrl(project.posterImageId)
    : (bunnyThumbnailUrl(project.bunnyVideoId) ?? "");

  const pullZone = process.env.NEXT_PUBLIC_BUNNY_PULL_ZONE;
  const playbackUrl = pullZone
    ? `https://${pullZone}.b-cdn.net/${project.bunnyVideoId}/playlist.m3u8`
    : undefined;

  const youtubeEmbedUrl = project.youtubeUrl
    ? project.youtubeUrl
        .replace("youtu.be/", "www.youtube.com/embed/")
        .replace("youtube.com/watch?v=", "youtube.com/embed/")
    : undefined;

  const director = creditPeople(project, /^Director\b/i);
  const actor = creditPeople(project, /^(Cast|Featuring)$/i);
  const musicBy = creditPeople(project, /Composer/i);
  const producer = creditPeople(project, /^Executive Producer$/i);
  const contributor = teamContributors(project, [...director, ...actor, ...musicBy, ...producer]);

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: project.title,
    description: project.synopsis,
    thumbnailUrl,
    uploadDate: projectUploadDate(project),
    duration: runtimeToIso8601(project.runtime),
    ...(playbackUrl ? { contentUrl: playbackUrl } : {}),
    ...(youtubeEmbedUrl ? { embedUrl: youtubeEmbedUrl } : playbackUrl ? { embedUrl: playbackUrl } : {}),
    ...(project.inLanguage ? { inLanguage: project.inLanguage } : {}),
    ...(project.genre ? { genre: project.genre } : {}),
    ...(director.length ? { director } : {}),
    ...(actor.length ? { actor } : {}),
    ...(musicBy.length ? { musicBy } : {}),
    ...(producer.length ? { producer } : {}),
    ...(contributor.length ? { contributor } : {}),
    ...(project.songTitle ? { about: buildMusicRecording(project, project.songTitle) } : {}),
    ...(project.productionCompany
      ? {
          productionCompany: {
            "@type": "Organization",
            name: project.productionCompany,
            ...(project.productionCompany === "Talon Production House" ? { "@id": ORG_ID } : {}),
          },
        }
      : {}),
  };
}

/* The song a music video is about. Its `sameAs` points at the official
   streaming listings, which is how search and answer engines tie this page to
   the exact track (there are many songs called "Menake") rather than to the
   word. `byArtist` is the client, carrying their own official profiles. */
function buildMusicRecording(project: VideoProject, songTitle: string) {
  const streamingUrls = project.streamingLinks?.map((l) => l.url) ?? [];
  return {
    "@type": "MusicRecording",
    name: songTitle,
    byArtist: {
      "@type": "Person",
      name: project.client,
      ...(project.artistProfiles?.length ? { sameAs: project.artistProfiles } : {}),
    },
    ...(project.inLanguage ? { inLanguage: project.inLanguage } : {}),
    ...(project.genre ? { genre: project.genre } : {}),
    ...(streamingUrls.length ? { sameAs: streamingUrls } : {}),
  };
}

/* Team members with their own Person entity on /team (buildTeamProfileSchemas,
   fed by LEADERS in src/app/team/page.tsx). A credit naming one of them links
   to that same @id, so search and answer engines read "director of this
   video" and "founder of Talon" as one person rather than two strings. Keep in
   step with LEADERS; importing it here would make this module depend on a
   page. */
const TEAM_MEMBER_NAMES = [
  "Pratham Raje Urs",
  "Vikram Adithya Reddy",
  "Lokesh Lingaraju",
  "Aarya Achal",
  "Sankalp Ashirwad Mandol",
  "Infant John",
  "Prashant Daniel",
];

function teamPersonId(name: string): string {
  return `${SITE_URL}${teamMemberHref(name)}`;
}

/** On-site link to a team member's entry on /team, or undefined for anyone
 *  not on the team. Used by the credits list on project pages. */
export function teamMemberHref(name: string): string | undefined {
  return TEAM_MEMBER_NAMES.includes(name)
    ? `/team#${name.toLowerCase().replace(/\s+/g, "-")}`
    : undefined;
}

/** Team members credited in roles the specific properties above don't cover
 *  (cinematography, art direction, assistant direction...), as `contributor`.
 *  Limited to the team so the entity links stay meaningful; anyone already
 *  listed as director/actor/composer/producer is skipped. */
function teamContributors(project: VideoProject, alreadyListed: { name: string }[]) {
  const skip = new Set(alreadyListed.map((p) => p.name));
  const names = new Set(
    project.credits
      .map((c) => c.name)
      .filter((n) => TEAM_MEMBER_NAMES.includes(n) && !skip.has(n)),
  );
  return [...names].map((name) => ({
    "@type": "Person",
    "@id": teamPersonId(name),
    name,
  }));
}

/** Person entities for every credit whose role matches, deduplicated by name. */
function creditPeople(project: VideoProject, role: RegExp) {
  const names = new Set(
    project.credits.filter((c) => role.test(c.role)).map((c) => c.name),
  );
  return [...names].map((name) => ({
    "@type": "Person",
    name,
    ...(TEAM_MEMBER_NAMES.includes(name) ? { "@id": teamPersonId(name) } : {}),
  }));
}

/** The real release day in IST when one is known, else the 1 January
 *  placeholder for projects that only carry a year. */
function projectUploadDate(project: VideoProject): string {
  if (project.releaseDate) {
    const parsed = new Date(project.releaseDate);
    if (!Number.isNaN(parsed.getTime())) {
      const yyyy = parsed.getFullYear();
      const mm = String(parsed.getMonth() + 1).padStart(2, "0");
      const dd = String(parsed.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}T00:00:00+05:30`;
    }
  }
  return `${project.year}-01-01`;
}

/** Site-wide Organization, embedded once in the root layout. */
export function buildOrganizationSchema() {
  const phone = CONTACT_LINKS.find((c) => c.label === "Phone");
  const email = CONTACT_LINKS.find((c) => c.label === "Email");
  const instagram = CONTACT_LINKS.find((c) => c.label === "Instagram");
  const youtube = CONTACT_LINKS.find((c) => c.label === "YouTube");

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Talon Production House",
    url: SITE_URL,
    logo: `${SITE_URL}/apple-touch-icon.png`,
    description:
      "Motion production, stills, and studio rental in Bengaluru.",
    foundingDate: "2020",
    address: {
      "@type": "PostalAddress",
      streetAddress: STUDIO_ADDRESS_PARTS.street,
      addressLocality: STUDIO_ADDRESS_PARTS.locality,
      addressRegion: STUDIO_ADDRESS_PARTS.region,
      postalCode: STUDIO_ADDRESS_PARTS.postalCode,
      addressCountry: STUDIO_ADDRESS_PARTS.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      ...(email ? { email: email.handle } : {}),
      ...(phone ? { telephone: phone.handle } : {}),
    },
    sameAs: [instagram?.href, youtube?.href].filter(Boolean),
    knowsAbout: ["Video Production", "Photography", "Studio Rental"],
  };
}

/** OfferCatalog listing Talon's three service lines, for the home page. */
export function buildServiceCatalogSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Talon Production House Services",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Video Production",
          serviceType: "Video Production",
          description:
            "End-to-end production including direction, cinematography, audio production, art direction, and logistics.",
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "City", name: "Bengaluru" },
          url: `${SITE_URL}/work/motion`,
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Photography",
          serviceType: "Photography",
          description:
            "Portrait and product photography, from concept through post-production and delivery.",
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "City", name: "Bengaluru" },
          url: `${SITE_URL}/work/stills`,
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Studio Rental",
          serviceType: "Studio Rental",
          description:
            "Cyclorama studio floor with grip and lighting, equipment rental, and styling area. Hourly, half-day, and full-day sessions.",
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "City", name: "Bengaluru" },
          url: `${SITE_URL}/studio`,
        },
      },
    ],
  };
}

/** NewsArticle for one piece of press coverage. `about` links each named team
 *  member to their Person @id on /team, plus the Organization. */
function pressArticle(p: PressMention) {
  return {
    "@type": "NewsArticle",
    headline: p.headline,
    url: p.url,
    datePublished: p.datePublished,
    ...(p.author ? { author: { "@type": "Person", name: p.author } } : {}),
    publisher: { "@type": "Organization", name: p.outlet, url: p.outletUrl },
    about: [...p.about.map((name) => ({ "@id": teamPersonId(name) })), { "@id": ORG_ID }],
  };
}

/** CollectionPage listing every press article, for /press. */
export function buildPressPageSchema() {
  const press = getAllPress();
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Press",
    url: `${SITE_URL}/press`,
    about: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: press.length,
      itemListElement: press.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: pressArticle(p),
      })),
    },
  };
}

/**
 * ProfilePage + Person schemas for the team page. Returns an array of
 * JSON-LD objects (one ProfilePage per leader) to be serialised as a
 * single array inside one <script> tag.
 *
 * `dateCreated`/`dateModified` come in from the caller as literal ISO 8601
 * strings rather than being computed here. Two reasons:
 *  - Google requires a full datetime with a timezone for these on
 *    ProfilePage, not a bare `YYYY-MM-DD` date (a date-only value is what
 *    Search Console reported as "Invalid datetime value for dateModified").
 *  - They must describe when the *profile content* changed. A `new Date()`
 *    here is evaluated at build time, so every unrelated deploy would claim
 *    both bios had just been rewritten — exactly the "don't update
 *    dateModified without changing the content" case Google warns about.
 * Bump the literal in `LEADERS` (src/app/team/page.tsx) when a bio, title,
 * or portrait actually changes.
 */
export function buildTeamProfileSchemas(
  leaders: ReadonlyArray<{
    name: string;
    title: string;
    bio: string;
    portraitId?: string;
    profileCreated: string;
    profileModified: string;
  }>,
) {
  return leaders.map((leader) => {
    const slug = leader.name.toLowerCase().replace(/\s+/g, "-");
    const press = getPressFor(leader.name);
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      dateCreated: leader.profileCreated,
      dateModified: leader.profileModified,
      mainEntity: {
        "@type": "Person",
        "@id": `${SITE_URL}/team#${slug}`,
        name: leader.name,
        jobTitle: leader.title,
        description: leader.bio,
        worksFor: { "@id": ORG_ID },
        ...(leader.portraitId
          ? { image: cdnImageUrl(leader.portraitId) }
          : {}),
        ...(press.length ? { subjectOf: press.map(pressArticle) } : {}),
      },
    };
  });
}

/** Plain Person entities for the wider team on /team (TEAM_MEMBERS): no bio,
 *  so no ProfilePage wrapper. Same @id scheme as the leaders, so credits
 *  that name them resolve to the same entity. */
export function buildTeamMemberSchemas(
  members: ReadonlyArray<{
    name: string;
    title: string;
    portraitId?: string;
    /** Profiles elsewhere (Instagram, LinkedIn, BookMyShow, portfolio). */
    sameAs?: readonly string[];
  }>,
) {
  return members.map((m) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": teamPersonId(m.name),
    name: m.name,
    jobTitle: m.title,
    worksFor: { "@id": ORG_ID },
    url: `${SITE_URL}/team`,
    ...(m.portraitId ? { image: cdnImageUrl(m.portraitId) } : {}),
    ...(m.sameAs?.length ? { sameAs: [...m.sameAs] } : {}),
  }));
}

/** ImageGallery for a photo-series detail page. */
export function buildImageGallerySchema(series: PhotoSeries) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: series.title,
    description: series.statement,
    url: `${SITE_URL}/work/stills/${series.slug}`,
    numberOfItems: series.imageIds.length,
    image: series.imageIds.map((id, i) => ({
      "@type": "ImageObject",
      contentUrl: cdnImageUrl(id),
      name: getPhotoTitle(id) ?? `${series.title}, photograph ${i + 1}`,
      ...(getPhotoDescription(id) ? { description: getPhotoDescription(id) } : {}),
      creator: { "@type": "Organization", name: "Talon Production House" },
      creditText: "Talon Production House",
    })),
    isPartOf: {
      "@type": "CollectionPage",
      name: "Stills",
      url: `${SITE_URL}/work/stills`,
    },
    provider: { "@id": `${SITE_URL}/#organization` },
  };
}

/** BreadcrumbList for detail pages (motion projects, stills series). */
export function buildBreadcrumbSchema(
  crumbs: ReadonlyArray<{ name: string; url: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}
