// Full-screen fragment-shader canvas on three.js. Pauses when off-screen.
import * as THREE from 'three';

export function shaderQuad(canvas: HTMLCanvasElement, frag: string, uniforms: Record<string, THREE.IUniform>, opts: { dpr?: number; onFrame?: (t: number) => void } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, opts.dpr ?? 1.5));
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const u = { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, ...uniforms };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: frag,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    u.uRes.value.set(w, h);
    renderer.render(scene, cam);   // repaint now: a resized canvas is blank until the next render
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' }).observe(canvas);
  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    u.uTime.value = clock.getElapsedTime();
    opts.onFrame?.(u.uTime.value);
    renderer.render(scene, cam);
  };
  loop();
  return { uniforms: u, renderer };
}

export function loadTexture(src: string): Promise<THREE.Texture | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((res) => new THREE.TextureLoader().load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));
}

export { THREE };
