# Nocta — cinematic Astro theme

Dark, motion-first studio/portfolio theme: scroll-scrubbed video on canvas, pinned WebGL image helix, coverflow, 3D ring carousel, day/night relight shader, image trail, Lenis + GSAP, preloader, custom cursor.

## Run
```
npm i
npm run dev
npm run build
```
Node 18.20+ (Astro 5). Needs `ffmpeg` on PATH for `npm run frames`.

## Content
Everything editable is in `src/data/site.ts` (brand, nav, hero copy, works, capabilities, process, testimonials, FAQ, media paths). Colors/fonts: `src/styles/global.css` tokens.

## Footage → scroll frames
```
npm run frames -- path/to/clip.mp4 hero --fps 24 --width 1600 --start 0 --end 8
```
Produces `public/media/frames/hero/` (webp sequence + manifest.json), `hero.mp4` (all-keyframe fallback) and `hero-poster.webp`. Point `hero.frames` in `site.ts` at it, or use `<ScrubStory src="/media/frames/<name>" …/>`.

No footage yet? `npm run render:placeholder` raymarches a chrome ring/orb sequence (python + numpy + Pillow).

## Sections (`src/components`)
Hero · Statement · WorkGrid · PinnedWell (three.js) · ScrubStory · Coverflow · RingCarousel · DayNight · ImageTrail · Capabilities · Process · Testimonials · Faq · Cta · Header · Footer · Preloader · Cursor

Stock media credits: `public/media/stock/CREDITS.md`.
