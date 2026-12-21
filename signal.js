const ar=location.pathname.startsWith('/ar/'),L=(a,b)=>ar?b:a,base=ar?'/ar/':'/',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const $=s=>document.querySelector(s), home=$('.cityGate'),city=$('.city'),work=$('video[src^="/studies"]')
const tag=(n,html)=>{let a=document.createElement(n);a.innerHTML=html;return a}
const toPlot=()=>$('#plot')?$('#plot').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}):$('.ignite').click()
const wa=t=>'https://wa.me/201033640833?text='+encodeURIComponent(t)
let audio
function air(){
 if(!audio||audio.state!=='running')return
 let b=audio.createBuffer(1,12000,48000),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.07*Math.sin(i*Math.PI/d.length)**2
 let n=audio.createBufferSource(),f=audio.createBiquadFilter()
 f.frequency.value=1050;n.buffer=b;n.connect(f).connect(audio.destination);n.start()
}
if(home||city||work){
 const dialog=tag('dialog','<form method="dialog"><button aria-label="'+L('Close','إغلاق')+'">×</button></form><small>AS / SIGNAL CORE</small><canvas width="640" height="260" aria-hidden="true"></canvas><h2>'+L('Shape your project','شكّل مشروعك')+'</h2><div class="kinds"></div><div class="options"></div><a target="_blank" rel="noopener">'+L('Continue on WhatsApp','كمّل على واتساب')+' ↗</a>')
 dialog.setAttribute('data-lenis-prevent','');dialog.id='reactor';dialog.dir=L('ltr','rtl');document.body.append(dialog)
 const open=tag('button',L('Build a brief','صمّم طلبك')+' ✦');open.className='ignite'
 if(city){$('.directory .line').after(open);}
 else if(home){const slot=$('#plot .more');slot?slot.append(open):home.after(open);if(slot)open.textContent=L('Or write a detailed brief','أو اكتب طلبك بالتفصيل')}
 else work.closest('figure').after(open)
 open.onclick=()=>{dialog.showModal();draw()}

 const kinds=L(['Website','App','Store','Motion'],['موقع','تطبيق','متجر','موشن'])
 const opts=L(['Bilingual|Booking|Dashboard','iOS|Android|Notifications','Payments|Shipping|Inventory','3D|Voice-over|Vertical'],['لغتين|حجز|لوحة تحكم','آيفون|أندرويد|إشعارات','دفع|شحن|مخزون','ثلاثي الأبعاد|تعليق صوتي|رأسي'])
 let type=0,raf=0,t=0
 const ctx=dialog.querySelector('canvas').getContext('2d'),dots=Array.from({length:880},(_,i)=>[Math.random()*640,Math.random()*260,i])
 function draw(){
  cancelAnimationFrame(raf);if(!dialog.open)return
  ctx.clearRect(0,0,640,260);t+=reduce?0:.018
  const w=[162,57,100,159][type],h=[92,112,77,87][type],a=.34*Math.sin(t)
  for(const d of dots){
   let i=d[2],q=i%100/50-1,x=q*w,y=q*h,z=(i%7-3)*3
   if(i<400){if(i<200)x=i<100?-w:w;else y=i<300?-h:h}
   else if(type===3){x=(i%3===0?-.4:.28-.68*Math.abs(q))*w;y=q*55}
   else if(type===2){x=56*Math.cos(i*.032);y=-77-44*Math.abs(Math.sin(i*.032))}
   else if(type===1){x=28*Math.cos(i*.03);y=28*Math.sin(i*.03);z*=3}
   else y=i<520?-61:i<700?6:43
   const m=reduce?1:.105
   d[0]+=(320+x*Math.cos(a)+z*Math.sin(a)-d[0])*m;d[1]+=(130+y*(1+x*Math.sin(a)/550)+(type===2?24:0)-d[1])*m
   ctx.fillStyle=i%5?'#ff763d':'#fff5de';ctx.fillRect(d[0],d[1],3,3)
  }
  if(!reduce)raf=requestAnimationFrame(draw)
 }
 function update(){
  const picks=[...dialog.querySelectorAll(':checked')].map(n=>n.value)
  dialog.querySelector('a').href=wa(L('Hello Abdelrahman Studio, I need ','أهلاً عبدالرحمن استوديو، محتاج ')+[kinds[type],...picks,work?.getAttribute('aria-label')].filter(Boolean).join(' / '))
 }
 const controls=dialog.querySelector('.kinds')
 function pick(i){
  type=i;[...controls.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  dialog.querySelector('.options').innerHTML=opts[i].split('|').map(k=>'<label><input type="checkbox" value="'+k+'">'+k+'</label>').join('')
  update();draw();air()
 }
 kinds.forEach((k,i)=>{const b=tag('button',k);controls.append(b);b.onclick=()=>pick(i)})
 dialog.onchange=update;pick(0)
 if(location.hash==='#core')open.click()
}
if(work){
 const id=work.src.split('/').pop().split('.')[0],name=work.getAttribute('aria-label')
 const shade={14:'#ff6331',13:'#ac8147',15:'#068ca9',27:'#7460ec',9:'#e0bca6',20:'#a79b68'}[id]
 if(shade){
 const deck=tag('div','<div><img loading="lazy" alt="" src="/covers/'+id+'.webp"><img loading="lazy" alt="" src="/studies/'+id+'-95.jpg"></div><small>AS / '+name+' · '+shade+' &nbsp; + &nbsp; STUDIO PREVIEW</small><a href="'+wa(L('I want a project like ','عايز مشروع زي ')+name)+'">'+L('Request a similar project','عايز مشروع زي ده')+' ↗</a>')
 deck.className='deviceSet';deck.style.setProperty('--tone',shade);work.closest('figure').before(deck)
 }
}

if(home){
 const panel=tag('div','<div class="lens"><div class="plates"></div><div class="controls"><button class="fx">FX ○</button><button class="tilt" hidden>'+L('Tilt','ميل')+'</button><button class="advanceAS">'+L('Next','التالي')+' →</button></div><div class="caption"><small></small><a></a></div></div>')
 panel.id='flight';home.before(panel)
 const chapters=[
 ['city/'+(innerWidth<innerHeight?'portrait':'sunset')+'.webp','signal-city.html','Signal City','مدينة الإشارة'],
 ['city/district-1'+(innerWidth<innerHeight?'-sm':'')+'.webp','signal-city.html#stop-1','Web Quarter','حيّ المواقع'],
 ['covers/15.webp','work-abyss-dive.html','Abyss Dive','أعماق المحيط'],
 ['screen/0.webp','motion-graphics-videos.html','Motion Graphics Videos','موشن جرافيكس'],
 ['covers/lab.webp','courses.html','Build Lab','معمل البرمجة'],
 ['icon.svg','#core','Signal Core','صمّم مشروعك']]
 const planes=chapters.map(([src])=>{const img=new Image();img.loading='lazy';if(reduce||navigator.connection?.saveData||src.startsWith('city/sunset')||src.startsWith('city/portrait'))img.src='/'+src;img.alt='';$('.plates').append(img);return img})
 const lens=panel.firstChild,link=panel.querySelector('a')
 lens.addEventListener('lite-view',()=>{planes.forEach((img,i)=>img.src='/'+chapters[i][0]);plot()})
 let current=-1,tick=0,flight
 function launch(){
  if(reduce||navigator.connection?.saveData||flight)return
  flight=window.startSignalFlight(lens);plot()
 }
 if(window.startSignalFlight)launch()
 else window.addEventListener('signal-ready',launch,{once:true})
 function plot(){
  tick=0
  const r=panel.getBoundingClientRect()
  if((r.bottom<0||r.top>innerHeight)&&current>=0)return
  const n=Math.max(0,Math.min(5,-r.top/Math.max(1,r.height-lens.offsetHeight)*5)),i=Math.round(n)
  flight?.seek(n);if(!lens.classList.contains("flying"))planes.forEach((img,j)=>{
   const v=n-j
   img.style.visibility=Math.abs(v)>1?'hidden':'visible'
   if(Math.abs(v)>1)return
   img.style.opacity=j===0||v>=0?1:Math.max(0,1+v)
   img.style.transform=reduce?'none':'scale('+ (1.06+Math.max(0,v)**2*1.6+Math.min(0,v)**2*.18)+') rotate('+v*4+'deg)'
  })
  if(i===current)return
  if(current>=0)air()
  current=i;link.href=base+chapters[i][1];link.textContent=chapters[i][ar?3:2]+' ↗'

  panel.querySelector('small').textContent='AS   /   0'+(i+1)+' — 06'
  panel.querySelector('.advanceAS').textContent=i===5?L('Start','ابدأ'):L('Next →','التالي ←')
  if(!reduce)link.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:330})
 }
 link.onclick=e=>{if(current===5){e.preventDefault();toPlot()}}
 panel.querySelector('.advanceAS').onclick=()=>{if(current===5)return toPlot();scrollTo({top:scrollY+panel.getBoundingClientRect().top+(current+1)*(panel.offsetHeight-lens.offsetHeight)/5,behavior:reduce?'instant':'smooth'})}
 panel.querySelector('.fx').onclick=async e=>{
  const btn=e.currentTarget
  if(!audio)audio=new AudioContext()
  else if(audio.state==='running'){await audio.suspend();btn.textContent='FX ○';return}
  await audio.resume();btn.textContent='FX ●';air()
 }
 const tilt=panel.querySelector('.tilt')
 if(window.DeviceOrientationEvent&&!reduce){
  tilt.hidden=false
  function move(e){flight?.tilt(e.gamma);panel.querySelector('.plates').style.translate=Math.min(10,Math.max(-10,e.gamma/2))+'px 0'}
  tilt.onclick=async()=>{
   try{
    if(tilt.ariaPressed==='true'){removeEventListener('deviceorientation',move);move({gamma:0});tilt.ariaPressed='false';return}
    if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return
    addEventListener('deviceorientation',move);tilt.ariaPressed='true'
   }catch{tilt.hidden=true}
  }
 }
 const cue=()=>{if(flight&&lens.classList.contains("flying"))plot();else if(!tick)tick=requestAnimationFrame(plot)}
 addEventListener('scroll',cue,{passive:true});addEventListener('resize',cue);plot()
}

