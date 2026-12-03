#!/usr/bin/env node
/**
 * Video -> scroll-scrub assets.
 *
 *   npm run frames -- <input.mp4> <name> [--fps 24] [--width 1600] [--quality 72] [--start 0] [--end 0]
 *
 * Writes:
 *   public/media/frames/<name>/frame_0001.webp ...   (image sequence, best scrub quality)
 *   public/media/frames/<name>/manifest.json          ({ count, width, height, fps, ext })
 *   public/media/frames/<name>.mp4                     (all-keyframe mp4 fallback: every frame seekable)
 *   public/media/frames/<name>-poster.webp             (first frame, used before JS / reduced motion)
 *
 * Needs ffmpeg + ffprobe on PATH.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const pos = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i > -1 ? Number(args[i + 1]) : d;
};
const [input, name] = pos;
if (!input || !name) {
  console.error('usage: npm run frames -- <input.mp4> <name> [--fps 24] [--width 1600] [--quality 72] [--start s] [--end s]');
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`not found: ${input}`);
  process.exit(1);
}
const fps = opt('fps', 24);
const width = opt('width', 1600);
const quality = opt('quality', 72);
const start = opt('start', 0);
const end = opt('end', 0);

const outDir = resolve('public/media/frames', name);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const trim = [...(start ? ['-ss', String(start)] : []), ...(end ? ['-to', String(end)] : [])];
const run = (cmd, a) => {
  console.log(`> ${cmd} ${a.join(' ')}`);
  const r = spawnSync(cmd, a, { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

// 1. image sequence
run('ffmpeg', ['-y', '-loglevel', 'error', ...trim, '-i', input, '-an',
  '-vf', `fps=${fps},scale=${width}:-2:flags=lanczos`,
  '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '4',
  join(outDir, 'frame_%04d.webp')]);

// 2. all-keyframe mp4 (every frame is an I-frame, so currentTime seeks are instant)
run('ffmpeg', ['-y', '-loglevel', 'error', ...trim, '-i', input, '-an',
  '-vf', `fps=${fps},scale=${width}:-2:flags=lanczos`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-g', '1', '-keyint_min', '1',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', resolve('public/media/frames', `${name}.mp4`)]);

const frames = readdirSync(outDir).filter((f) => f.endsWith('.webp')).sort();
copyFileSync(join(outDir, frames[0]), resolve('public/media/frames', `${name}-poster.webp`));

const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
  '-of', 'csv=p=0', join(outDir, frames[0])], { encoding: 'utf8' });
const [w, h] = probe.stdout.trim().split(',').map(Number);

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({ count: frames.length, width: w, height: h, fps, ext: 'webp', pad: 4 }, null, 2));
console.log(`done: ${frames.length} frames ${w}x${h} -> ${outDir}`);
