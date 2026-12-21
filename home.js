// Home page. No 3D engine runs here: every scene is a finished picture, so scrolling only moves pictures.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const ar=document.documentElement.lang==='ar',L=(a,b)=>ar?b:a
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches

/* ---------- your place here ---------- */
const plot=$('#plot')
if(plot){
 // corners of the roof sign and of the building's screen on each picture (written by _src/plot-frames.py)
 const spots={"wide":{"empty":[[[0.396,0.3031],[0.6065,0.2892],[0.6066,0.4011],[0.3959,0.4085]],null],"site":[[[0.396,0.2591],[0.6065,0.2424],[0.6066,0.3543],[0.396,0.3644]],[[0.4269,0.526],[0.5433,0.526],[0.5434,0.6823],[0.4268,0.6772]]],"store":[[[0.396,0.3325],[0.6066,0.3204],[0.6067,0.4324],[0.3959,0.438]],[[0.4155,0.4914],[0.5634,0.4898],[0.5635,0.6087],[0.4154,0.6053]]],"app":[[[0.3961,0.2004],[0.6064,0.1801],[0.6065,0.2918],[0.396,0.3056]],[[0.4459,0.3407],[0.5442,0.3354],[0.5444,0.7268],[0.4457,0.7213]]],"world":[[[0.3962,0.1222],[0.6064,0.0971],[0.6065,0.2087],[0.3961,0.2273]],[[0.4212,0.6006],[0.5376,0.603],[0.5376,0.7206],[0.4212,0.7142]]],"motion":[[[0.3961,0.1808],[0.6064,0.1594],[0.6065,0.271],[0.396,0.286]],[[0.4125,0.4506],[0.5697,0.447],[0.5698,0.6137],[0.4124,0.6099]]]},"tall":{"empty":[[[0.2898,0.3046],[0.7156,0.2927],[0.7155,0.3872],[0.2898,0.3935]],null],"site":[[[0.2898,0.2674],[0.7156,0.2531],[0.7155,0.3476],[0.2898,0.3563]],[[0.3525,0.4923],[0.5875,0.4923],[0.5875,0.6236],[0.3525,0.6192]]],"store":[[[0.2898,0.3294],[0.7156,0.3191],[0.7155,0.4135],[0.2899,0.4183]],[[0.3294,0.4632],[0.6281,0.4619],[0.6281,0.5618],[0.3294,0.5589]]],"app":[[[0.2897,0.2178],[0.7156,0.2004],[0.7156,0.2949],[0.2898,0.3067]],[[0.3906,0.3362],[0.5895,0.3317],[0.5894,0.6608],[0.3907,0.6561]]],"world":[[[0.2897,0.1516],[0.7157,0.13],[0.7156,0.2246],[0.2897,0.2405]],[[0.3411,0.555],[0.5759,0.5571],[0.5758,0.6557],[0.3411,0.6503]]],"motion":[[[0.2897,0.2012],[0.7156,0.1828],[0.7156,0.2773],[0.2898,0.2901]],[[0.3233,0.4289],[0.6409,0.4258],[0.6408,0.566],[0.3234,0.5628]]]}}
 const faces={site:[1024,650,512,268,128,894,'#1a1730'],store:[1160,440,580,198,120,640,'#fff6e4'],app:[600,1136,300,158,84,510,'#fff'],world:[1024,490,512,186,150,904,'#ffe3a3'],motion:[1180,590,590,248,150,1020,'#fff4e6']}
 const tones={empty:'#ff9a45',site:'#ff7a35',store:'#2fd3c4',app:'#9d7bff',world:'#ffc83d',motion:'#ff4d6d'}
 const view=$('.view',plot),stage=$('.stage',plot),base=$('.base',plot),rise=$('.rise',plot),top=$('img',rise),plate=$('.plate',plot),face=$('.face',plot)
 const form=$('.deed',plot),field=form.elements.name,real=$('.real',plot),keep=$('.keep',plot)
 const narrow=matchMedia('(max-width:900px),(max-aspect-ratio:21/20)')
 let shown='empty',run=0
 const size=()=>narrow.matches?['tall',900,1080]:['wide',2000,1000]
 const url=k=>'/plot/'+size()[0]+'-'+k+'.webp'
 // lays a flat w×h box onto four corners
 function lay(el,w,h,q){
  const [,W,H]=size(),[a,b,c,d]=q.map(([x,y])=>[x*W,y*H])
  const dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1
  const g=(sx*dy2-dx2*sy)/det,i=(dx1*sy-sx*dy1)/det
  el.style.width=w+'px';el.style.height=h+'px'
  el.style.transform='matrix3d('+[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(d[0]-a[0]+i*d[0])/h,(d[1]-a[1]+i*d[1])/h,0,i/h,0,0,1,0,a[0],a[1],0,1]+')'
 }
 const fit=(b,text,max,px)=>{b.textContent=text;b.dir='auto';b.style.fontSize=px+'px';const w=b.scrollWidth;if(w>max)b.style.fontSize=Math.max(20,px*max/w)+'px'}
 const kind=()=>form.querySelector('[name=kind]:checked')
 function label(){
  const [s]=size(),name=field.value.trim(),k=name?kind().value:'empty',[sign,screen]=spots[s][k]
  plot.style.setProperty('--tone',tones[k])
  lay(plate,1024,256,sign);fit($('b',plate),name||L('Your place','مكانك هنا'),850,132)
  if(screen){const [w,h,x,y,px,max,ink]=faces[k],b=$('b',face);lay(face,w,h,screen);b.style.left=x+'px';b.style.top=y+'px';b.style.color=ink;fit(b,name,max,px)}
 }
 async function build(){
  const next=field.value.trim()?kind().value:'empty'
  if(next===shown)return label()
  const mine=++run,from=shown
  shown=next
  const img=new Image();img.src=url(next)
  try{await img.decode()}catch{}
  if(mine!==run)return
  $('img',base).src=url(from);$('source',base)?.remove()
  top.src=img.src
  try{await top.decode()}catch{}
  if(mine!==run)return
  plot.classList.toggle('built',next!=='empty')
  label()
  if(reduce)return
  const t={duration:1150,easing:'cubic-bezier(.22,.9,.24,1)'},late={duration:420,delay:760,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'}
  rise.animate([{transform:'translateY(100%)'},{transform:'none'}],t);top.animate([{transform:'translateY(-100%)'},{transform:'none'}],t)
  for(const el of [plate,face])$('b',el).animate([{opacity:0,translate:'0 -40px'},{opacity:1,translate:'0 0'}],late)
 }
 function place(){const [,w,h]=size(),r=view.getBoundingClientRect(),k=narrow.matches?Math.max(r.width/w,r.height/h):Math.max(r.width*1.34/w,r.height/h);stage.style.width=w+'px';stage.style.height=h+'px';stage.style.transform='translate(-50%,-50%) scale('+k+')'}
 function link(){
  const name=field.value.trim(),type=kind().nextElementSibling.textContent
  real.href='https://wa.me/201033640833?text='+encodeURIComponent(L('Hello Abdelrahman, I saw my building on your site and I want to build it for real.'+(name?'\nProject: '+name:'')+'\nType: '+type,'أهلاً عبدالرحمن، شفت مبنى مشروعي على موقعك وعايز أبنيه بجد.'+(name?'\nاسم المشروع: '+name:'')+'\nالنوع: '+type))
  keep.hidden=!name
 }
 form.onsubmit=e=>{e.preventDefault();field.blur()}
 field.oninput=form.onchange=()=>{link();build()}
 narrow.addEventListener('change',()=>{place();$('img',base).src=url(shown);top.src=url(shown);label()})
 new ResizeObserver(place).observe(view)
 place();label();link();document.fonts.ready.then(label)
 // fetch the other buildings once the visitor is close, so a tap answers at once
 new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();if(!navigator.connection?.saveData)(window.requestIdleCallback||setTimeout)(()=>['site','store','app','world','motion'].forEach(k=>{new Image().src=url(k)}))},{rootMargin:'300px'}).observe(plot)
 keep.onclick=async()=>{
  const k=kind().value,name=field.value.trim(),W=900,H=1080,pic=new Image(),c=document.createElement('canvas'),g=c.getContext('2d'),font='"Manrope Variable",Alex,sans-serif'
  pic.src='/plot/tall-'+k+'.webp';await pic.decode()
  c.width=W;c.height=H;g.drawImage(pic,0,0)
  const [sign,screen]=spots.tall[k],on=(q,w,h,draw)=>{g.save();const p=q.map(([x,y])=>[x*W,y*H]);g.transform((p[1][0]-p[0][0]+p[2][0]-p[3][0])/2/w,(p[1][1]-p[0][1]+p[2][1]-p[3][1])/2/w,(p[3][0]-p[0][0])/h,(p[3][1]-p[0][1])/h,p[0][0],p[0][1]);draw();g.restore()}
  const write=(x,y,px,max,ink)=>{g.textAlign='center';g.textBaseline='middle';g.direction=/[\u0600-\u06ff]/.test(name)?'rtl':'ltr';do g.font='800 '+px+'px '+font;while(g.measureText(name).width>max&&(px-=4)>20);g.fillStyle=ink;g.fillText(name,x,y);return g.measureText(name).width}
  const f=faces[k];on(screen,f[0],f[1],()=>write(f[2],f[3],f[4],f[5],f[6]))
  on(sign,1024,256,()=>{let px=132;do g.font='800 '+px+'px '+font;while(g.measureText(name).width>850&&(px-=4)>20);const w=Math.max(430,g.measureText(name).width+110);g.beginPath();g.roundRect(512-w/2,34,w,188,42);g.fillStyle='#170d26e0';g.fill();g.lineWidth=8;g.strokeStyle=tones[k];g.stroke();g.shadowColor=tones[k];g.shadowBlur=26;write(512,128,132,850,'#fff8ec')})
  const v=g.createLinearGradient(0,H-150,0,H);v.addColorStop(0,'#0b081900');v.addColorStop(1,'#0b0819e6');g.fillStyle=v;g.fillRect(0,H-150,W,150)
  g.font='700 27px '+font;g.textAlign='center';g.direction='ltr';g.fillStyle='#fff4e4';g.fillText('abdelrahmanstudio.store',W/2,H-42)
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='abdelrahman-studio-'+name.replace(/[^\p{L}\p{N}]+/gu,'-')+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/jpeg',.92)
 }
}

/* ---------- archive ---------- */
const grid=$('.grid'),all=$('.showAll')
if(grid){
 const cards=$$('.grid>[data-id]'),search=$('.filter input'),none=document.createElement('p')
 none.textContent=L('No matching projects.','لا توجد نتائج.');none.hidden=true;grid.append(none)
 let type=-1
 const open=()=>{grid.classList.remove('short');if(all)all.hidden=true}
 const sift=()=>{
  const q=search.value.trim().toLowerCase();let n=0
  cards.forEach(c=>{const ok=(type<0||c.dataset.tags.split(' ').includes(String(type)))&&c.textContent.toLowerCase().includes(q);c.hidden=!ok;n+=ok})
  none.hidden=n>0
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===type))
 }
 $$('[data-filter]').forEach(b=>b.onclick=()=>{type=+b.dataset.filter;open();sift()})
 search.oninput=()=>{open();sift()}
 if(all)all.onclick=()=>{open();cards[8]?.focus({preventScroll:true})}
 const asked=Number(new URLSearchParams(location.search).get('type')??-1)
 if(asked>=0&&$('[data-filter="'+asked+'"]')){type=asked;open()}
 sift()
}

/* ---------- small things ---------- */
$$('.cast button').forEach(b=>b.onclick=()=>{$$('.cast button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#films blockquote').textContent=b.dataset.line})
const box=$('dialog')
$$('.reel').forEach(b=>b.onclick=()=>{
 box.className='movie'
 box.innerHTML='<button class="x" aria-label="'+L('Close','إغلاق')+'">×</button><video autoplay playsinline controls poster="/covers/reel.webp" src="/reel.mp4"></video>'
 $('.x',box).onclick=()=>box.close()
 box.onclick=e=>{if(e.target===box)box.close()}
 box.onclose=()=>{box.innerHTML=''}
 box.showModal()
})
const copy=$('#copy'),mail='abdelrahman.studio.info@gmail.com'
if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(mail);copy.textContent=L('Copied!','تم النسخ')}catch{prompt('Email',mail)}}
