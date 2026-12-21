"""Draws the "your place here" pictures. Run from the repo root with a local server on :8130."""
import asyncio, base64, io, json, sys
from playwright.async_api import async_playwright
from PIL import Image
PAGE = """<style>@font-face{font-family:Alex;src:url(/ar.woff2);font-weight:100 900}canvas{width:800px;height:400px;display:block}</style><b style="font-family:Alex">م</b><div><canvas></canvas></div>
<script type=module>import{mountPlot}from'/_src/plot.js';window.P=mountPlot(document.querySelector('canvas'),{ar:true,coarse:false,still:true})</script>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = await b.new_page(); g.set_default_timeout(180000); g.on('pageerror', lambda e: print('ERR', e))
        await g.route('**/plot-frames.html', lambda r: r.fulfill(body=PAGE, content_type='text/html; charset=utf-8'))
        await g.goto('http://localhost:8130/plot-frames.html'); await g.wait_for_function('window.P'); await g.wait_for_timeout(4000)
        spots = {}
        for size, w, h in (('wide', 2000, 1000), ('tall', 900, 1080)):
            for kind in ('', 'site', 'store', 'app', 'world', 'motion'):
                r = await g.evaluate(f"P.still('{kind}',{w*2},{h*2})")
                im = Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1]))).convert('RGB').resize((w, h), Image.LANCZOS)
                im.save(f"plot/{size}-{kind or 'empty'}.webp", quality=74, method=6)
                rnd = lambda q: q and [[round(v, 4) for v in c] for c in q]
                spots.setdefault(size, {})[kind or 'empty'] = [rnd(r['sign']), rnd(r['screen'])]
        json.dump(spots, open('_src/spots.json', 'w'), separators=(',', ':')); await b.close()
asyncio.run(main())
