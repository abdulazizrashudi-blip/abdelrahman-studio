const host=document.querySelector('studio-nav')
const root=host.attachShadow({mode:'open'})
const ar=location.pathname.startsWith('/ar/'),L=(a,b)=>ar?b:a,base=ar?'/ar/':'/',page=location.pathname.slice(base.length)
const {projects,services}=JSON.parse(host.dataset.links)
const entries=[
 ['',L('Home','الرئيسية'),'sculpture.webp'],
 ['#archive',L('Work','الأعمال'),'covers/14-sm.webp'],
 ['motion-graphics-videos.html',L('Motion Graphics Videos','موشن جرافيكس'),'screen/0.webp'],
 ['services.html',L('Services','الخدمات'),'covers/15-sm.webp'],
 ['courses.html',L('Courses','الكورسات'),'covers/lab.webp']]
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;')
const anchor=([url,name,img],i,card=false)=>'<a href="'+base+url+'" '+(page===url?'aria-current="page"':'')+(card?' class="card" style="--i:'+i+'"':'')+'>'+(card?'<small>0'+(i+1)+'</small><img loading="lazy" alt="" src="/'+img+'">':'')+'<bdi>'+esc(name)+'</bdi>'+(card?'<span>↗</span>':'')+'</a>'
const label=L('Menu','القائمة'),close=L('Close menu','إغلاق القائمة')
const brand='<a class="brand" dir="ltr" href="'+base+'"><img src="/icon.svg" alt="">Abdelrahman<br>Studio</a>'
const lang='<a class="lang" href="'+(ar?'/':'/ar/')+page+'">'+L('عربي','EN')+'</a>'
const cta='<a class="cta" target="_blank" rel="noopener" href="https://wa.me/201033640833?text='+encodeURIComponent(L('Hello Abdelrahman Studio, I would like to discuss a project.','أهلاً عبدالرحمن استوديو، حابب أتكلم معاكم عن مشروع.'))+'">'+L('Start a project','ابدأ مشروعك')+' ↗</a>'
const build='<a class="cta" href="'+base+'#plot">'+L('Build your place','ابني مكانك')+' ✦</a>'
const group=(name,items)=>'<details><summary>'+name+'<small>'+items.length+'</small></summary>'+items.map((v,i)=>anchor(v,i)).join('')+'</details>'
root.innerHTML=`<link rel="stylesheet" href="/studio-nav.css"><div dir="${L('ltr','rtl')}">
<div class="bar">${brand}<nav>${entries.slice(1).map((v,i)=>anchor(v,i)).join('')}</nav>${lang}${build}
<button aria-expanded="false" aria-label="${label}" aria-controls="panel"><i></i><i></i><i></i></button></div>
<dialog id="panel" aria-label="${label}" data-lenis-prevent><div class="cap">${brand}${lang}<button aria-label="${close}" autofocus>×</button></div>
<div class="scroll" data-lenis-prevent><div class="list">${entries.map((e,i)=>anchor(e,i,true)).join('')}
${group(L('All services','كل الخدمات'),services)}${group(L('Project stories','تفاصيل المشاريع'),projects)}
<a href="${base}courses.html#mentor">${L('Instructor','المدرّب')} ↗</a><a href="${base}courses.html#faq">${L('Course FAQ','أسئلة الكورسات')} ↗</a>
</div><div class="foot">${cta}</div></div></dialog></div>`
const $=s=>root.querySelector(s),panel=$('dialog'),toggle=$('.bar button')
const sheet=$('link')
function ready(){document.documentElement.classList.add('studio-ready')}
sheet.onload=ready;if(sheet.sheet)ready()
let closing=false
toggle.onclick=()=>{
 panel.showModal();$('.scroll').scrollTop=0
 toggle.setAttribute('aria-expanded','true')
 document.documentElement.classList.add('studio-open')
}
function leave(now=false){
 if(!panel.open)return
 const done=()=>{
  panel.close();closing=false;panel.classList.remove('exit')
  document.documentElement.classList.remove('studio-open')
  toggle.setAttribute('aria-expanded','false')
 }
 if(now||matchMedia('(prefers-reduced-motion:reduce)').matches)return done()
 if(closing)return
 closing=true;panel.classList.add('exit')
 setTimeout(done,320)
}
$('.cap button').onclick=()=>leave()
panel.oncancel=e=>{e.preventDefault();leave()}
panel.onclick=e=>{if(e.target.closest('a'))leave(true)}
panel.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();leave()}}
panel.onwheel=e=>e.stopPropagation()
panel.ontouchmove=e=>e.stopPropagation()
panel.onpointerdown=e=>e.stopPropagation()
panel.onpointerup=e=>e.stopPropagation()
window.addEventListener('pageshow',()=>{if(panel.open)leave(true)})
root.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.classList.contains('lang')){
  const destination=new URL(location.href)
  destination.pathname=a.pathname;destination.searchParams.delete('lang')
  a.href=destination.href
 }
 if(a&&a.origin===location.origin&&a.pathname===location.pathname&&a.hash&&document.getElementById(a.hash.slice(1))){
  e.preventDefault();history.pushState(null,'',a.hash);document.getElementById(a.hash.slice(1)).scrollIntoView()
 }
})


// fetch a page as soon as a finger or pointer lands on its link, so moving between pages feels instant
if(HTMLScriptElement.supports?.('speculationrules')){
 const s=document.createElement('script');s.type='speculationrules'
 s.textContent=JSON.stringify({prefetch:[{where:{href_matches:'/*'},eagerness:'moderate'}]})
 document.head.append(s)
}
