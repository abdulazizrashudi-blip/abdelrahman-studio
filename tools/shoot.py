# Films a website: cover, clip, poster, collage and stills; --turn also makes the moving 3D cover.
import asyncio,os,sys,glob,io,struct,subprocess,argparse,re
from playwright.async_api import async_playwright
from PIL import Image
a=argparse.ArgumentParser(); a.add_argument('url'); a.add_argument('slug'); a.add_argument('--click'); a.add_argument('--turn',action='store_true'); a.add_argument('--css',default='',help='e.g. hide a dated offer bar'); a.add_argument('--pose',help='js file that sets up window.pose(u), u 0..1, for the 3D cover'); a.add_argument('--wait',type=float,default=5); a.add_argument('--sec',type=int,default=8); a=a.parse_args()
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ID=max(int(re.match(r'\d+',os.path.basename(f))[0]) for f in glob.glob('covers/[0-9]*.webp'))+1
if os.path.isdir(a.slug): ID=int(open(f'{a.slug}/.id').read())
os.makedirs(a.slug,exist_ok=True); open(f'{a.slug}/.id','w').write(str(ID)); T='/tmp/shoot-'+a.slug; os.makedirs(T,exist_ok=True)
FLAGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def opened(b,w,h,d=1):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=d); g=await c.new_page(); g.set_default_timeout(120000)
    await g.goto(a.url,wait_until='load'); await g.wait_for_timeout(a.wait*1000)
    if a.click: await g.get_by_text(a.click).first.click(); await g.wait_for_timeout(a.wait*1000)
    if a.css: await g.add_style_tag(content=a.css)
    return g
async def stills(b):
    g=await opened(b,1600,1000,1.25)
    if a.pose: await g.evaluate(open(a.pose).read()); await g.wait_for_timeout(2500); await g.evaluate('pose(.5)')
    await g.screenshot(path=T+'/cover.png')
    if a.turn:
        for i in range(25):
            if a.pose: await g.evaluate(f'pose({i/24})'); await g.screenshot(path=f'{T}/t{i:02}.png'); continue
            await g.mouse.move(80+1440*i/24,480); await g.wait_for_timeout(500 if i else 1800); await g.screenshot(path=f'{T}/t{i:02}.png')
    await g.context.close(); g=await opened(b,1600,900); H=await g.evaluate('document.documentElement.scrollHeight-innerHeight')
    for i in range(4): await g.evaluate(f"scrollTo({{top:{H*(i+.6)/4.6},behavior:'instant'}})"); await g.wait_for_timeout(2200); await g.screenshot(path=f'{T}/s{i}.png')
    await g.context.close()
async def clip(b):
    g=await opened(b,1280,720); H=min(await g.evaluate('document.documentElement.scrollHeight-innerHeight'),720*14); n=a.sec*24
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-vf',f'hqdn3d=1:1:3:3,fade=t=in:st=0:d=0.3,fade=t=out:st={a.sec-.4}:d=0.4','-c:v','libx264','-crf','26','-preset','slow','-maxrate','1700k','-bufsize','3400k','-pix_fmt','yuv420p','-movflags','+faststart',f'studies/{ID}.mp4'],stdin=subprocess.PIPE)
    for i in range(n):
        u=max(0,i-20)/(n-20); await g.evaluate(f"scrollTo({{top:{H*u*u*(3-2*u)},behavior:'instant'}})"); p.stdin.write(await g.screenshot(type='jpeg',quality=92))
    p.stdin.close(); p.wait()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'localhost'} if os.environ.get('HTTPS_PROXY') else None,args=FLAGS); await asyncio.gather(stills(b),clip(b)); await b.close()
asyncio.run(main())
O=lambda f:Image.open(f'{T}/{f}.png').convert('RGB'); L=Image.LANCZOS
c=O('t12' if a.turn else 'cover'); c.save(f'covers/{ID}.webp',quality=88,method=6); c.resize((960,600),L).save(f'covers/{ID}-sm.webp',quality=76,method=6); c.resize((1280,800),L).crop((0,40,1280,760)).save(f'studies/{ID}-95.jpg',quality=86)
W=Image.new('RGB',(1080,1500))
for i in range(4):
    s=O(f's{i}'); s.save(f'{a.slug}/wide-{i}.webp',quality=80,method=6)
    if i<3: W.paste(s.crop((0,80,1600,821)).resize((1080,500),L),(0,i*500))
W.save(f'studies/{a.slug}.jpg',quality=86)
if a.turn:
    def pack(name,w,step,q):
        o=[]
        for i in range(0,25,step): f=io.BytesIO(); O(f't{i:02}').resize((w,w*5//8),L).save(f,'WEBP',quality=q,method=6); o.append(f.getvalue())
        open(f'{a.slug}/{name}.bin','wb').write(struct.pack(f'<{len(o)+1}I',len(o),*map(len,o))+b''.join(o))
    pack('turn',1200,1,55); pack('turn-sm',800,2,42); Image.new('RGBA',(1200,750)).save(f'{a.slug}/title.webp')
P=Image.new('RGB',(1640,820)); P.paste(c.resize((800,500),L),(0,0)); P.paste(W.resize((580,805),L),(1040,0))
if a.turn: P.paste(O('t00').resize((400,250),L),(0,510)); P.paste(O('t24').resize((400,250),L),(410,510))
P.save('/tmp/shoot.jpg',quality=88); print('id',ID,'| look at /tmp/shoot.jpg | clip KB',os.path.getsize(f'studies/{ID}.mp4')//1024)
