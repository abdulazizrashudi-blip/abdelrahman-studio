# Opens the home pages and the newest case study: errors, missing files, overflow, counts. check.py [base]
import asyncio,os,sys,re,glob,subprocess,time
from playwright.async_api import async_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8131'
srv=None if len(sys.argv)>1 else subprocess.Popen([sys.executable,'-m','http.server','8131'],stdout=-3,stderr=-3); time.sleep(1)
ID,SL=max((int(a),b) for a,b in re.findall(r'(\d+):`([\w-]+)`',open(glob.glob('assets/study-links-*.js')[0]).read())); bad=[]
for f in glob.glob('assets/*.js'):
    if any(k in f for k in ('content-','index-Hb','studio-D','study-links')): open('/tmp/x.mjs','w').write(open(f).read()); subprocess.run(['node','--check','/tmp/x.mjs'],check=True)
async def one(b,n,u,w,h,m):
    c=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,device_scale_factor=2 if m else 1); g=await c.new_page(); g.set_default_timeout(90000)
    g.on('pageerror',lambda e:bad.append((n,str(e)))); g.on('response',lambda r:r.status>=400 and bad.append((n,r.status,r.url))); await g.goto(B+u); await g.wait_for_timeout(1500)
    if 'work-' in u: await g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
    else: await g.evaluate(f"document.querySelector('[data-id=\"{ID}\"]').scrollIntoView({{block:'center',behavior:'instant'}})")
    await g.wait_for_timeout(5000); r=await g.evaluate("[document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('[data-jump]').length,document.querySelector('#count')?.textContent||'',document.querySelectorAll('.turning').length]"); print(n,r)
    if r[0]>0: bad.append((n,'overflow',r[0]))
    await g.screenshot(path=f'/tmp/k{n}.png'); await c.close()
P=(('ar','/ar/',1280,800,False),('mob','/ar/',390,844,True),('en','/',1280,800,False),('study',f'/ar/work-{SL}.html',1280,800,False),('studym',f'/work-{SL}.html',390,844,True))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'localhost'} if os.environ.get('HTTPS_PROXY') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for x in P: await one(b,*x)
        await b.close()
try: asyncio.run(main())
finally: srv and srv.terminate()
W=Image.new('RGB',(1660,820)); x=y=0
for n,*_ in P:
    i=Image.open(f'/tmp/k{n}.png').convert('RGB'); i=i.resize((640,400) if i.width==1280 else (184,398)); W.paste(i,{'ar':(0,0),'en':(0,410),'study':(650,0),'mob':(1300,0),'studym':(1300,410)}[n])
W.save('/tmp/check.jpg',quality=88); print('PROBLEMS' if bad else 'ALL GOOD',bad); sys.exit(bool(bad))
