"""Render scripts/render-three/index.html to an HD frame sequence with headless Chromium.
usage: python -I scripts/render-three/render.py <name> [frames=120] [w=1920] [h=1080]
Writes public/media/frames/<name>/frame_XXXX.webp + manifest.json + <name>-poster.webp
"""
import sys, os, base64, json, threading, io
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from PIL import Image
from playwright.sync_api import sync_playwright

root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
name = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 120
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1920; H = int(sys.argv[4]) if len(sys.argv) > 4 else 1080
out = os.path.join(root, 'public', 'media', 'frames', name); os.makedirs(out, exist_ok=True)

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    pg.on('pageerror', lambda e: print('ERR', e))
    pg.goto(f'http://127.0.0.1:{port}/scripts/render-three/index.html?w={W}&h={H}')
    pg.wait_for_function('window.ready === true', timeout=60000)
    print('renderer:', pg.evaluate("document.createElement('canvas').getContext('webgl2').getParameter(0x1F01)"))
    for i in range(N):
        data = pg.evaluate(f'renderFrame({i / max(N - 1, 1)})')
        img = Image.open(io.BytesIO(base64.b64decode(data.split(',', 1)[1]))).convert('RGB')
        img.save(os.path.join(out, f'frame_{i + 1:04d}.webp'), quality=82, method=4)
        if i == 0: img.save(os.path.join(root, 'public', 'media', 'frames', f'{name}-poster.webp'), quality=82)
        print(f'{i + 1}/{N}', end='\r', flush=True)
    b.close()
json.dump({'count': N, 'width': W, 'height': H, 'fps': 24, 'ext': 'webp', 'pad': 4}, open(os.path.join(out, 'manifest.json'), 'w'), indent=2)
print(f'\ndone -> {out}')
