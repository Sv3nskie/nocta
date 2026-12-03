// Shared motion runtime: one Lenis + one GSAP ticker for the whole page.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = window.matchMedia('(pointer: coarse)').matches;

let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  (window as any).__lenis = lenis;
}

export { gsap, ScrollTrigger, lenis };

/** Smoothed scroll velocity (px/frame-ish), handy for shader distortion. */
export const velocity = { value: 0 };
lenis?.on('scroll', (l: Lenis) => { velocity.value = l.velocity; });

/** Run fn once the preloader has lifted (or immediately if already done). */
export function afterPreload(fn: () => void) {
  if (document.documentElement.dataset.pre === 'done' || document.documentElement.dataset.pre === 'lift') fn();
  else window.addEventListener('preloader:lift', fn, { once: true });
}

/** Wrap each word of an element in <span class="w"> (keeps <br>, <em> etc. at top level). */
export function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return el.querySelectorAll<HTMLElement>('.w');
  let i = 0;
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent!.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(' ');
          else {
            const s = document.createElement('span');
            s.className = 'w';
            s.style.setProperty('--i', String(i++));
            s.textContent = part;
            frag.append(s);
          }
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && (child as HTMLElement).tagName !== 'BR') walk(child);
    });
  };
  walk(el);
  el.dataset.splitDone = '1';
  return el.querySelectorAll<HTMLElement>('.w');
}

/**
 * Animated stage height. Pinned stages size with `--stage-h` instead of 100dvh: on phones the
 * browser bar collapses mid-scroll and dvh snaps, so we tween the variable to the new height
 * (desktop resizes snap instantly) and refresh ScrollTrigger once it settles.
 */
{
  const root = document.documentElement;
  const h = { v: innerHeight };
  root.style.setProperty('--stage-h', `${h.v}px`);
  let w = innerWidth;
  addEventListener('resize', () => {
    const target = innerHeight, widthChanged = innerWidth !== w; w = innerWidth;
    gsap.killTweensOf(h);
    if (widthChanged || reduced || Math.abs(target - h.v) > 240) { h.v = target; root.style.setProperty('--stage-h', `${target}px`); ScrollTrigger.refresh(); return; }
    gsap.to(h, { v: target, duration: 0.45, ease: 'power2.out', onUpdate: () => root.style.setProperty('--stage-h', `${h.v}px`), onComplete: () => ScrollTrigger.refresh() });
  });
}
