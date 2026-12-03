// All theme content lives here. Swap copy + media paths; components read from this file.

// Prefix for every absolute URL so the site also works under a sub-path (GitHub Pages: /nocta/).
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => (p.startsWith('/') ? base + p : p);
const V = (n: string) => url(`/media/stock/videos/${n}.mp4`);
const I = (n: string) => url(`/media/stock/images/${n}.jpg`);

export const site = {
  brand: 'Nocta',
  tagline: 'Motion-first web studio',
  description: 'Nocta designs and builds cinematic websites: scroll-driven film, WebGL scenes and interactive imagery that make people stop scrolling.',
  email: 'hello@nocta.studio',
  phone: '+00 000 000 000',
  location: 'Remote · Worldwide',
  nav: [
    { label: 'Work', href: url('/work') },
    { label: 'Lab', href: url('/lab') },
    { label: 'Process', href: url('/#process') },
  ],
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'Behance', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'X', href: '#' },
  ],
};

export const hero = {
  titleTop: 'Websites that',
  titleBottom: 'move people',
  invite: 'Scroll to enter',
  sub: 'Bespoke sites built like short films. Scroll-scrubbed video, real-time WebGL and imagery that reacts to every move.',
  /** frame sequence made by `npm run frames -- in.mp4 hero` */
  frames: url('/media/frames/hero'),
  poster: url('/media/frames/hero-poster.webp'),
};

export const statement =
  'We treat every page like a scene. Light, camera, motion, sound of the scroll. Code and footage blended until visitors forget they are reading a website and start exploring one.';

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
};

export const works: Work[] = [
  { slug: 'atrium', title: 'Atrium', client: 'Atrium Architects', year: '2026', tags: ['Architecture', 'WebGL'], summary: 'A scroll-built house: walls rise, light sweeps the rooms, floors lay themselves.', video: V('work-1'), poster: I('img-01'), gallery: [I('img-02'), I('img-03'), I('img-04')] },
  { slug: 'velour', title: 'Velour', client: 'Velour Atelier', year: '2026', tags: ['Fashion', 'Video'], summary: 'Fabric in slow motion, product turns scrubbed frame by frame.', video: V('work-2'), poster: I('img-05'), gallery: [I('img-06'), I('img-07')] },
  { slug: 'ember-roast', title: 'Ember Roast', client: 'Ember Coffee Co.', year: '2025', tags: ['Food', 'Scroll film'], summary: 'A pour that follows your thumb. Orders up 38% in the first month.', video: V('work-3'), poster: I('img-08'), gallery: [I('img-09'), I('img-10')] },
  { slug: 'fluxion', title: 'Fluxion', client: 'Fluxion Labs', year: '2025', tags: ['Tech', 'Shader'], summary: 'Liquid-metal shader hero that reacts to the cursor in real time.', video: V('work-4'), poster: I('img-11'), gallery: [I('img-12')] },
  { slug: 'neon-district', title: 'Neon District', client: 'District Hotels', year: '2025', tags: ['Hospitality', 'Day/Night'], summary: 'Every room relit from dusk to midnight with one toggle.', video: V('work-5'), poster: I('img-13'), gallery: [I('img-14')] },
  { slug: 'terra', title: 'Terra', client: 'Terra Botanics', year: '2024', tags: ['Wellness', 'Ring carousel'], summary: 'Macro botanicals spun on a 3D ring you can throw with a flick.', video: V('work-6'), poster: I('img-15'), gallery: [I('img-16')] },
];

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

export const process = [
  { n: '01', title: 'Plan', text: 'Goals, audience and the one feeling the site must leave. We storyboard the scroll before we design a pixel.', video: V('process-1') },
  { n: '02', title: 'Design', text: 'Art direction, type and motion studies. Footage is generated, shot or rendered to match the story.', video: V('process-2') },
  { n: '03', title: 'Build', text: 'Hand-written Astro, GSAP and WebGL. Built twice: once for desktop, once for a thumb on a phone.', video: V('process-3') },
  { n: '04', title: 'Launch', text: 'Speed-tuned, SEO-ready and measured. Then we keep shipping improvements.', video: V('process-4') },
];

export const testimonials = [
  { quote: 'People spend minutes on the homepage. Minutes. Our old site had a 70% bounce rate.', name: 'Lena M.', role: 'Founder, Atrium' },
  { quote: 'The scroll film of our product sells it better than any photo shoot we ever paid for.', name: 'Daniel R.', role: 'CEO, Velour' },
  { quote: 'Fast, sharp and honest about trade-offs. The site loads quicker than our old template.', name: 'Priya K.', role: 'Marketing Lead, Fluxion' },
  { quote: 'Guests book the room they saw relight at night. That toggle paid for the project.', name: 'Marco T.', role: 'GM, District Hotels' },
  { quote: 'They built it twice, desktop and mobile, and it shows. Feels native on a phone.', name: 'Ava S.', role: 'Owner, Ember Roast' },
  { quote: 'Every investor demo starts on our homepage now.', name: 'Jonas W.', role: 'CTO, Halcyon' },
];

export const faq = [
  { q: 'How long does a site take?', a: 'Most projects launch in four to six weeks. Footage generation and rendering happen in parallel with design, so motion never holds up the build.' },
  { q: 'Will all this motion slow the site down?', a: 'No. Frames are streamed progressively, videos only play when visible, WebGL pauses off-screen and everything respects reduced-motion settings.' },
  { q: 'Where does the footage come from?', a: 'Three routes: AI image-to-video (start and end frame), 3D renders from Blender, or your own shoot. All of it is converted into scroll-ready frame sequences.' },
  { q: 'Does it work on phones?', a: 'Yes. Every effect has a mobile version tuned for touch, smaller screens and lower power.' },
  { q: 'Can I edit the content myself?', a: 'Yes. Copy and media live in one content file, or we connect a headless CMS of your choice.' },
  { q: 'Who owns the site?', a: 'You do. Domain, code and media. If you ever move on, it all goes with you.' },
];
