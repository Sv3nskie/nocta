// Page-wide behaviours: word blur-rise, fade-ups, scroll-lit text, lazy videos.
import { gsap, ScrollTrigger, afterPreload, splitWords, reduced } from './motion';

// 1. [data-split] — words blur-rise. data-split="pre" waits for the preloader.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }),
  { rootMargin: '0px 0px -12% 0px' },
);
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  splitWords(el);
  if (el.dataset.split === 'pre') afterPreload(() => requestAnimationFrame(() => el.classList.add('is-in')));
  else io.observe(el);
});
document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => io.observe(el));

// 2. [data-lit] — words light up as the paragraph scrolls through the viewport.
document.querySelectorAll<HTMLElement>('[data-lit]').forEach((el) => {
  const words = splitWords(el);
  if (reduced) return;
  gsap.to(words, {
    opacity: 1,
    stagger: 0.1,
    ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
  });
});

// 3. video[data-lazy] — attach src late, play only while visible (saves CPU + data).
const vio = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (!reduced) v.play().catch(() => {});
    } else v.pause();
  }),
  { rootMargin: '200px 0px' },
);
document.querySelectorAll<HTMLVideoElement>('video[data-lazy]').forEach((v) => vio.observe(v));

// 4. [data-parallax="0.2"] — simple y parallax.
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '0.15');
    gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
