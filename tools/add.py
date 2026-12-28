# Puts a filmed project everywhere on the site from one JSON file. Stops before writing if anything does not match.
import re,glob,json,sys,os
C=json.load(open(sys.argv[1])); os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
N,U,SL,K,AF=C['name'],C['url'],C['slug'],C.get('kind',0),C.get('after',33); ID=int(open(f'{SL}/.id').read()); SITE='https://abdelrahmanstudio.store/'
import subprocess; SEC=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'studies/{ID}.mp4'])))
F={}; rd=lambda f:F.setdefault(f,open(f).read())
def rx(f,pat,rep,n=1):
    s,q=re.subn(pat,rep,rd(f),flags=re.S); assert q==n,(f,pat,q); F[f]=s
con,ix,st,lk=(glob.glob('assets/'+x)[0] for x in ('content-*.js','index-Hb*.js','studio-D*.js','study-links-*.js'))
assert f'{ID}:`' not in rd(lk),'already added'
esc=lambda t:t.replace('\\','').replace('`','')
rx(con,r'(,c:\d)\}\](?=;function s\()',lambda m:m[1]+'},{name:`'+esc(N)+'`,url:`'+U+'`,en:`'+esc(C['en']['desc'])+'`,ar:`'+esc(C['ar']['desc'])+f'`,c:{K}}}]')
m=re.search(r'let v=\[([\d,]+)\]',rd(con)); v=[int(x) for x in m[1].split(',')]; at=v.index(AF)+1; v.insert(at,ID); F[con]=F[con].replace(m[0],'let v=['+','.join(map(str,v))+']')
m=re.search(r'\[((?:`#\w{6}`,?)+)\]\[t\]',rd(ix)); cs=m[1].split(','); cs.insert(at,'`'+C.get('color','#5b3a1e')+'`'); F[ix]=F[ix].replace(m[1],','.join(cs))
for f in (con,st): rx(f,r'(\(\{33:18[^}]*)\}\[t\]',lambda m:m[1]+f',{ID}:{SEC}}}[t]')
rx(lk,r'(34:`spartan-house`)',lambda m:m[1]+f',{ID}:`{SL}`')
if os.path.exists(f'{SL}/turn.bin'): rx('card3d.js',r"(const SCENES = \{[^}]*?) \}",lambda m:m[1]+f", {ID}: '{SL}' }}")
old=int(re.search(r'<sup>\((\d+)\)</sup>',rd('index.html'))[1]); new=old+1
prev=re.search(rf'data-id="{AF}"',rd('index.html')); pc=re.search(rf'<a href="/([\w-]+)\.html" data-id="{AF}">.*?<strong>(.*?)<svg',rd('index.html'),re.S); PS,PN=pc[1],pc[2]
for f in glob.glob('*.html')+glob.glob('ar/*.html'):
    s=rd(f); s=s.replace(f'[&quot;{PS}.html&quot;,&quot;{PN}&quot;],',f'[&quot;{PS}.html&quot;,&quot;{PN}&quot;],[&quot;work-{SL}.html&quot;,&quot;{N}&quot;],',1)
    s=s.replace(f'<sup> {old}</sup>',f'<sup> {new}</sup>'); F[f]=re.sub(rf'\b{old} (projects|مشروع)',rf'{new} \1',s)
TAG={0:[0,1],3:[3,1]}.get(K,[K])
for l,p in (('ar','ar/'),('en','')):
    f=p+'index.html'; d=C[l]['desc']; u='/'+p; s=rd(f)
    card=f'<a href="{u}work-{SL}.html" data-id="{ID}"><div class="photo"><img loading="lazy" decoding="async" src="/covers/{ID}-sm.webp" srcset="/covers/{ID}-sm.webp 840w, /covers/{ID}.webp 2000w" sizes="(max-width:740px) 56vw, (max-width:1000px) 47vw, 30vw" alt="{N} — {d}" width="1586" height="992"></div><small class="clipLabel">▶ {SEC:02}s</small><strong>{N}<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 19 19 5M5 5h14v14"/></svg></strong><span>{d}</span></a>'
    j=s.index('</a>',s.index(f'data-id="{AF}"'))+4; s=s[:j]+card+s[j:]
    m=re.search(r'<div class="ticks">(.*?)</div>',s); nm=re.findall('aria-label="(.*?)"',m[1]); nm.insert(at,N); s=s[:m.start(1)]+''.join(f'<button data-jump="{x}" aria-label="{y}"></button>' for x,y in enumerate(nm))+s[m.end(1):]
    s=s.replace(f'<sup>({old})</sup>',f'<sup>({new})</sup>').replace(f'data-filter="-1">{"الكل" if p else "All"} <sup>{old}<',f'data-filter="-1">{"الكل" if p else "All"} <sup>{new}<')
    for t in TAG: s,q=re.subn(rf'(<button data-filter="{t}">[^<]*<sup>)(\d+)',lambda m:m[1]+str(int(m[2])+1),s); assert q==1
    m=re.search(r'<script type="application/ld\+json">(.*?)</script>',s,re.S); g=json.loads(m[1]); ok=0
    for n in g['@graph']:
        t=n if n.get('@type')=='ItemList' else n.get('mainEntity') if isinstance(n.get('mainEntity'),dict) else {}
        if t.get('@type')=='ItemList':
            e=t['itemListElement']; e.insert(at,{"@type":"ListItem","position":0,"item":{**e[0]['item'],"name":N,"url":U,"image":f"{SITE}covers/{ID}.webp","description":d}}); ok=1
            for x,y in enumerate(e): y['position']=x+1
            if 'numberOfItems' in t: t['numberOfItems']=len(e)
    assert ok; F[f]=s[:m.start(1)]+json.dumps(g,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
    # case study, from the Spartan House page
    s=rd(p+'work-spartan-house.html'); k=s.index('<studio-nav'); b,nav=s[:k],s[k:]; w=C[l]
    o=re.findall(r'<div><h2>[^<]*</h2><p>(.*?)</p></div>',b,re.S)[:2]+[re.search('<h1>(.*?)</h1>',b)[1],re.search('alt="Spartan House — (.*?)"',b)[1]]
    for x,y in zip(o,(w['challenge'],w['design'],w['title'],d)): b=b.replace(x,y)
    b=re.sub(r'(· )20( (?:ثانية|seconds))',rf'\g<1>{SEC}\2',b)
    pics=''.join(f'<div style="flex:1 1 300px"><a href="/{SL}/wide-{i}.webp"><img loading="lazy" src="/{SL}/wide-{i}.webp" alt="{N} · {c}" width="1600" height="900"></a><figcaption>{c}</figcaption></div>' for i,c in enumerate(w['captions']))
    b,q=re.subn(r'(<h2 style="margin-top[^>]*>)[^<]*(</h2><figure style="display:grid[^>]*>).*?(</figure>\s*<p><strong>)[^<]*',lambda m:m[1]+w['gallery']+m[2]+pics+m[3]+w['facts'],b,flags=re.S); assert q==1
    b,q=re.subn(r'(<small>[^<]*</small><p>)Three\.js[^<]*',lambda m:m[1]+w['tech'],b); assert q==1
    page={0:'3d-web',1:'web-design',2:'management-systems',3:'portfolios',4:'web-apps',5:'ecommerce'}[K]
    if K:
        links=dict(json.loads(re.search('data-links="(.*?)"',nav)[1].replace('&quot;','"'))['services']); lab=links[page+'.html']
        b=re.sub(r'(<a href="[^"]*)3d-web(\.html">)[^<]*( ↗</a>)',lambda m:m[1]+page+m[2]+lab+m[3],b,count=1); b=re.sub(r'("position":2,"name":")[^"]*(","item":"[^"]*)3d-web',lambda m:m[1]+lab+m[2]+page,b)
    b=b.replace('https://spartan-house.vercel.app/',U).replace('covers/34','covers/%d'%ID).replace('studies/34','studies/%d'%ID).replace('spartan-house',SL).replace('Spartan%20House',N.replace(' ','%20')).replace('Spartan House',N)
    assert 'partan' not in b; json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',b,re.S)[1])
    b,q=re.subn(r'(<nav><a href="[^"]*#studio">[^<]*</a><a href=")[^"]*(">[^<]*<bdi>)[^<]*',lambda m:m[1]+'NEXT'+m[2]+'NAME',b); assert q==1
    pf=p+PS+'.html'; q=re.search(r'<nav><a href="[^"]*#studio">[^<]*</a><a href="([^"]*)">[^<]*<bdi>([^<]*)',rd(pf)); b=b.replace('NEXT',q[1]).replace('NAME',q[2]); F[f'{p}work-{SL}.html']=b+nav
    F[pf]=rd(pf).replace(q[0],q[0].replace(q[1],f'{u}work-{SL}.html').replace('<bdi>'+q[2],'<bdi>'+N))
    s=rd('sitemap.xml'); e=s.index('</url>',s.index(f'<loc>{SITE}{p}{PS}.html</loc>'))+6; F['sitemap.xml']=s[:e]+f'\n<url><loc>{SITE}{p}work-{SL}.html</loc><image:image><image:loc>{SITE}covers/{ID}.webp</image:loc></image:image></url>'+s[e:]
s=rd('llms.txt'); i=s.index('\n',s.index(PS))+1; F['llms.txt']=s[:i]+f"- [{C['en']['title']}]({SITE}work-{SL}.html) · [{C['ar']['title']}]({SITE}ar/work-{SL}.html)\n"+s[i:]
for f,s in F.items(): open(f,'w').write(s)
print('added',ID,N,'| projects',new,'| clip',SEC,'s')
