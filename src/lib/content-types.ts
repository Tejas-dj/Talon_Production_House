/**
 * Content types for the JSON content layer (Bible §8 / wireframes.html).
 * Field structure and character budgets are taken directly from the
 * wireframes' annotations. See DECISIONS.md "Content layer (Step 6)" for
 * judgment calls made where the wireframes and brief didn't fully agree.
 */

export type VideoCategory =
  | "Commercial"
  | "Music Video"
  | "Documentary"
  | "Brand Film"
  | "Short Film"
  | "Reel";

export interface Credit {
  /** [8–22 ch] e.g. "Direction", "Cinematography" */
  role: string;
  /** [8–28 ch] */
  name: string;
}

export interface StreamingLink {
  /** Display name, e.g. "Spotify", "Apple Music" */
  platform: string;
  /** Full official listing URL, tracking parameters stripped */
  url: string;
}

export interface VideoProject {
  slug: string;
  /** [18–48 ch] */
  title: string;
  /** [8–28 ch] */
  client: string;
  /** 4-digit year */
  year: number;
  /** Delivery format / aspect ratio, e.g. "16:9 · 4K" — distinct from `category` (see DECISIONS.md) */
  format: string;
  /** [5–8 ch], e.g. "04:12" */
  runtime: string;
  /** Talon's own role on the project, [8–22 ch] */
  role: string;
  /** 4–10 rows */
  credits: Credit[];
  /** [300–600 ch] */
  synopsis: string;
  /** Filter category — matches the wireframe's TYPE filter chips, [6–14 ch] */
  category: VideoCategory;
  /** Portrait (9:16) reels vs default landscape (16:9). Omit for landscape. */
  orientation?: "portrait" | "landscape";
  /** Hand-picked Home-page highlight (Phase 3). Selection AND ordering both
   * come from this flag plus the array's own order — no separate order field. */
  featured?: boolean;
  /** Bunny Stream video GUID */
  bunnyVideoId: string;
  /** Full YouTube URL when the video is also published there. Used in
   * VideoObject structured data (embedUrl) to help Google surface rich results. */
  youtubeUrl?: string;
  /** On-page display title when different from the SEO title, e.g. "Jhumki | Official Music Video" */
  subtitle?: string;
  /** Tagline shown under the subtitle, e.g. "Produced by Talon Production House" */
  tagline?: string;
  /** Short description shown in the header area, below the tagline */
  headerDescription?: string;
  /** Full date string for display, e.g. "10 September 2026" (replaces year in metadata) */
  releaseDate?: string;
  /** Display override for category, e.g. "Kannada Music Video" */
  displayCategory?: string;
  /** Schema.org `genre` for the VideoObject, e.g. "Kannada indie-pop" */
  genre?: string;
  /** BCP 47 language code for the VideoObject's `inLanguage`, e.g. "kn" */
  inLanguage?: string;
  /** Song title for music videos, e.g. "Menake". Names the MusicRecording
   * the VideoObject is `about`. */
  songTitle?: string;
  /** Official listings of the song on streaming platforms, rendered as the
   * "Listen" row and emitted as the MusicRecording's `sameAs`. */
  streamingLinks?: StreamingLink[];
  /** The artist's own official profiles (YouTube channel, Instagram), emitted
   * as `sameAs` on the MusicRecording's `byArtist` Person. */
  artistProfiles?: string[];
  /** Production company name when shown as its own metadata field */
  productionCompany?: string;
  /** Heading + body for a "shot at" note below the About section */
  studioNoteHeading?: string;
  /** Body text for the studio note */
  studioNote?: string;
  /** R2 object path. Omit if no real poster still exists yet — falls
   * back to Bunny Stream's own auto-generated thumbnail (src/lib/media/bunny.ts). */
  posterImageId?: string;
  /** R2 object paths, 2–3 stills per the wireframes. Omit/empty when no
   * real production stills exist yet — the Stills section is hidden. */
  stillImageIds?: string[];
}

export interface PhotoSeries {
  slug: string;
  /** [12–30 ch] */
  title: string;
  /** Curatorial one-liner, [60–110 ch] */
  statement: string;
  /** R2 object paths. Images carry no captions (Bible §3.4). */
  imageIds: string[];
}

export interface StudioRateRow {
  /** [10–24 ch] */
  item: string;
  /** [6–10 ch], e.g. "₹3,500" */
  price: string;
}

export interface BackdropGroup {
  /** [4–24 ch], e.g. "Paper Roll" */
  label: string;
  /** 1+ items, each [3–30 ch] */
  items: string[];
}

export interface StudioSpaceSpecs {
  /** 1+ groups */
  backdrops: BackdropGroup[];
  /** [20–40 ch] */
  power: string;
  /** 6–10 rows, each [20–44 ch] */
  gripAndLighting: string[];
  /** [20–44 ch] */
  amenities: string;
}

/** Third-party coverage of Talon or its people (content/press.json). */
export interface PressMention {
  /** Publication name, e.g. "WowNews 24x7" */
  outlet: string;
  /** Outlet home page */
  outletUrl: string;
  /** The article's headline, verbatim */
  headline: string;
  /** Canonical article URL */
  url: string;
  /** ISO 8601 datetime with offset, e.g. "2026-11-05T21:10:00+05:30" */
  datePublished: string;
  /** Byline, if the article has one */
  author?: string;
  /** One line in our own words; never quoted from the article */
  summary: string;
  /** Team member names (exactly as in LEADERS) the piece is about */
  about: string[];
}

export interface Testimonial {
  /** [40–200 ch] */
  quote: string;
  /** [4–32 ch] */
  name: string;
  /** [4–32 ch] */
  company?: string;
}

export interface ClientLogo {
  /** [4–24 ch], used as alt text */
  name: string;
  /** R2 object path, monochrome-treatable SVG/PNG */
  logoId: string;
}

export interface StudioSpace {
  slug: string;
  /** [12–24 ch] */
  name: string;
  /** [16–32 ch], e.g. "J. P. Nagar, Bengaluru" */
  location: string;
  heroImageId: string;
  galleryImageIds: string[];
  specs: StudioSpaceSpecs;
  rates: {
    hourly: StudioRateRow;
    halfDay: StudioRateRow;
    fullDay: StudioRateRow;
    /** 1+ add-ons */
    equipmentAddOns: StudioRateRow[];
  };
  /** [60–120 ch] */
  terms: string;
  /** [16–34 ch], e.g. "Enquire on WhatsApp" */
  whatsappCtaText: string;
}
