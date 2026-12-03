// All theme content lives here. Swap copy + media paths; components read from this file.

// Prefix for every absolute URL so the site also works under a sub-path (GitHub Pages: /nocta/).
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => (p.startsWith('/') ? base + p : p);
const V = (n: string) => url(`/media/stock/videos/${n}.mp4`);
const I = (n: string) => url(`/media/stock/images/${n}.jpg`);

// ── Content managed in Keystatic (s../cms/*.json). Edit at /keystatic in dev. ──
type Json = Record<string, any>;
const one = (m: Record<string, Json>) => Object.values(m)[0] as Json;
const siteJson = one(import.meta.glob('../cms/settings/site.json', { eager: true, import: 'default' }) as Record<string, Json>);
const heroJson = one(import.meta.glob('../cms/settings/hero.json', { eager: true, import: 'default' }) as Record<string, Json>);
const quotesJson = one(import.meta.glob('../cms/settings/testimonials.json', { eager: true, import: 'default' }) as Record<string, Json>);
const workJson = import.meta.glob('../cms/work/*.json', { eager: true, import: 'default' }) as Record<string, Json>;
/** Keystatic stores file picks as repo paths (public/media/…); strip `public` and prefix the base. */
const asset = (p?: string) => (p ? url(p.replace(/^public/, '')) : undefined);

export const site = {
  brand: siteJson.brand as string,
  tagline: siteJson.tagline as string,
  description: siteJson.description as string,
  email: siteJson.email as string,
  phone: siteJson.phone as string,
  location: siteJson.location as string,
  nav: [
    { label: 'Work', href: url('/work') },
    { label: 'Lab', href: url('/lab') },
    { label: 'Process', href: url('/#process') },
  ],
  socials: (siteJson.socials ?? []) as { label: string; href: string }[],
};

export const hero = {
  titleTop: heroJson.titleTop as string,
  titleBottom: heroJson.titleBottom as string,
  invite: heroJson.invite as string,
  sub: heroJson.sub as string,
  /** frame sequence made by `npm run frames -- in.mp4 hero` */
  frames: url('/media/frames/hero'),
  poster: url('/media/frames/hero-poster.webp'),
};

export const statement = heroJson.statement as string;

export type Work = {
  slug: string;
  title: string;
  client: string;
  year: string;
  tags: string[];
  summary: string;
  video?: string;
  poster: string;
  gallery?: string[];
  order?: number;
};

export const works: Work[] = Object.entries(workJson)
  .map(([file, w]) => ({
    slug: file.split('/').pop()!.replace(/\.json$/, ''),
    title: w.title, client: w.client, year: w.year, tags: w.tags ?? [], summary: w.summary,
    video: asset(w.video), poster: asset(w.poster)!, gallery: (w.gallery ?? []).map((g: string) => asset(g)!),
    order: w.order ?? 99,
  }))
  .sort((a, b) => a.order - b.order);

export const logos = ['Atrium', 'VELOUR', 'ember.', 'Fluxion', 'District', 'TERRA', 'Monolith', 'Halcyon', 'Oro&Co', 'Parallax'];

/** Images for the pinned WebGL gallery, coverflow and ring carousel. */
export const gallery = Array.from({ length: 16 }, (_, i) => I(`img-${String(i + 1).padStart(2, '0')}`));

export const relight = {
  day: I('day'),
  /** optional: same scene at night. Leave '' to synthesise night in the shader. */
  night: I('night'),
};

export const capabilities = [
  { name: 'Scroll-scrubbed film', text: 'Video broken into frames and played by the scrollbar. The page plays like a film as you move.', video: V('work-1') },
  { name: 'Real-time WebGL', text: 'Three.js scenes, shaders and particles that respond to cursor, scroll and time.', video: V('work-4') },
  { name: 'Product turns', text: 'Studio-lit objects that rotate frame by frame under your thumb.', video: V('work-2') },
  { name: 'Day / night relight', text: 'One scene, two moods. A switch, a wipe, and every light in the room responds.', video: V('work-5') },
  { name: 'Interactive imagery', text: 'Coverflows, rings, trails and lenses. Images you can grab, throw and play with.', video: V('work-6') },
];

export const processSteps = [
  { n: '01', title: 'Plan', text: 'Goals, audience and the one feeling the site must leave. We storyboard the scroll before we design a pixel.', video: V('process-1') },
  { n: '02', title: 'Design', text: 'Art direction, type and motion studies. Footage is generated, shot or rendered to match the story.', video: V('process-2') },
  { n: '03', title: 'Build', text: 'Hand-written Astro, GSAP and WebGL. Built twice: once for desktop, once for a thumb on a phone.', video: V('process-3') },
  { n: '04', title: 'Launch', text: 'Speed-tuned, SEO-ready and measured. Then we keep shipping improvements.', video: V('process-4') },
];

export const testimonials = (quotesJson.items ?? []) as { quote: string; name: string; role: string }[];

export const faq = [
  { q: 'How long does a site take?', a: 'Most projects launch in four to six weeks. Footage generation and rendering happen in parallel with design, so motion never holds up the build.' },
  { q: 'Will all this motion slow the site down?', a: 'No. Frames are streamed progressively, videos only play when visible, WebGL pauses off-screen and everything respects reduced-motion settings.' },
  { q: 'Where does the footage come from?', a: 'Three routes: AI image-to-video (start and end frame), 3D renders from Blender, or your own shoot. All of it is converted into scroll-ready frame sequences.' },
  { q: 'Does it work on phones?', a: 'Yes. Every effect has a mobile version tuned for touch, smaller screens and lower power.' },
  { q: 'Can I edit the content myself?', a: 'Yes. Copy and media live in one content file, or we connect a headless CMS of your choice.' },
  { q: 'Who owns the site?', a: 'You do. Domain, code and media. If you ever move on, it all goes with you.' },
];
