/**
 * Scroll-scrubbed video on a <canvas>.
 *
 * Mode "frames" (best): image sequence + manifest.json made by `npm run frames`.
 *   Frames stream in progressively (keyframes first, then fill the gaps), the
 *   nearest loaded frame is drawn, so scrubbing works before everything arrives.
 * Mode "video": an all-keyframe mp4 (`-g 1`), drawn on seek. Lighter on requests.
 *
 * <canvas data-scrub data-src="/media/frames/hero" data-mode="frames"></canvas>
 * Call scrub.set(progress 0..1) from a ScrollTrigger.
 */
type Manifest = { count: number; width: number; height: number; ext: string; pad: number };

export class FrameScrub {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  frames: (HTMLImageElement | ImageBitmap | null)[] = [];
  m: Manifest | null = null;
  target = 0;
  current = 0;
  drawn = -1;
  video?: HTMLVideoElement;
  raf = 0;
  ready: Promise<void>;
  onFirst?: () => void;

  /** cover-fit focal point in frame space (0..1): the point kept in view when the frame is cropped (portrait phones) */
  focus = { x: 0.5, y: 0.5 };

  constructor(canvas: HTMLCanvasElement, opts: { src: string; mode?: 'frames' | 'video'; onFirst?: () => void; focus?: { x: number; y: number } }) {
    this.canvas = canvas;
    if (opts.focus) this.focus = opts.focus;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.onFirst = opts.onFirst;
    this.resize();
    new ResizeObserver(() => { this.resize(); const i = this.drawn; this.drawn = -1; if (i >= 0 && this.frames[i] && this.m) { this.draw(this.frames[i]!, this.m.width, this.m.height); this.drawn = i; } }).observe(canvas);
    this.ready = opts.mode === 'video' ? this.initVideo(opts.src) : this.initFrames(opts.src);
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(r.width * dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * dpr));
  }

  async initFrames(dir: string) {
    const res = await fetch(`${dir}/manifest.json`);
    if (!res.ok) throw new Error(`no manifest at ${dir}`);
    this.m = await res.json();
    const { count, ext, pad } = this.m!;
    this.frames = new Array(count).fill(null);
    const url = (i: number) => `${dir}/frame_${String(i + 1).padStart(pad, '0')}.${ext}`;
    const load = (i: number) => new Promise<void>((done) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url(i);
      img.decode().then(() => { this.frames[i] = img; if (i === 0) this.onFirst?.(); done(); }).catch(() => done());
    });
    await load(0);
    // coarse-to-fine order: every 16th, every 8th, ... then the rest
    const order: number[] = [];
    const seen = new Set([0]);
    for (let step = 16; step >= 1; step = step >> 1)
      for (let i = 0; i < count; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    const pool = 6;
    let k = 0;
    await Promise.all(Array.from({ length: pool }, async () => { while (k < order.length) await load(order[k++]); }));
  }

  async initVideo(src: string) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
    this.video = v;
    await new Promise((r) => v.addEventListener('loadeddata', r, { once: true }));
    this.onFirst?.();
    v.addEventListener('seeked', () => this.draw(v, v.videoWidth, v.videoHeight));
    this.draw(v, v.videoWidth, v.videoHeight);
  }

  /** progress 0..1 */
  set(p: number) { this.target = Math.min(1, Math.max(0, p)); }

  nearest(i: number) {
    for (let d = 0; d < this.frames.length; d++) {
      if (this.frames[i - d]) return i - d;
      if (this.frames[i + d]) return i + d;
    }
    return -1;
  }

  draw(src: CanvasImageSource, w: number, h: number) {
    const cw = this.canvas.width, ch = this.canvas.height;
    const s = Math.max(cw / w, ch / h); // cover
    const dw = w * s, dh = h * s;
    const ox = (cw - dw) * this.focus.x, oy = (ch - dh) * this.focus.y;   // same rule as CSS object-position, so poster/video/frames all line up
    this.ctx.drawImage(src, ox, oy, dw, dh);
  }

  loop() {
    this.raf = requestAnimationFrame(this.loop);
    this.current += (this.target - this.current) * 0.18; // inertia
    if (this.video) {
      const v = this.video;
      if (v.duration && !v.seeking) {
        const t = this.current * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 1 / 60) v.currentTime = t;
      }
      return;
    }
    if (!this.m) return;
    const want = Math.round(this.current * (this.m.count - 1));
    const i = this.nearest(want);
    if (i < 0 || i === this.drawn) return;
    const f = this.frames[i]!;
    this.draw(f, this.m.width, this.m.height);
    this.drawn = i;
  }

  destroy() { cancelAnimationFrame(this.raf); }
}
