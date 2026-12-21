// Home page: the "your place here" scene, the archive's "show all", and landing on #plot / #archive.
const $=s=>document.querySelector(s),ar=document.documentElement.lang==='ar',L=(a,b)=>ar?b:a
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,coarse=matchMedia('(hover:none),(max-width:800px)').matches
const plot=$('#plot')

if(plot){
 const form=plot.querySelector('.deed'),field=form.elements.name,real=plot.querySelector('.real'),keep=plot.querySelector('.keep'),canvas=plot.querySelector('canvas')
 const kind=()=>form.querySelector('[name=kind]:checked')
 let scene,busy=false,seen=false
 const update=()=>{
  const name=field.value.trim(),label=kind().nextElementSibling.textContent
  real.href='https://wa.me/201033640833?text='+encodeURIComponent(L(
   'Hello Abdelrahman, I saw my place in your city and I want to build it for real.'+(name?'\nProject: '+name:'')+'\nType: '+label,
   'أهلاً عبدالرحمن، شفت مكاني في مدينتك وعايز أبنيه بجد.'+(name?'\nاسم المشروع: '+name:'')+'\nالنوع: '+label))
  keep.hidden=!scene||!name
  plot.dataset.name=name||L('Your place','مكانك هنا')
  scene?.set({name,kind:kind().value})
 }
 form.onsubmit=e=>{e.preventDefault();field.blur()}
 field.oninput=form.onchange=update
 keep.onclick=async()=>{
  const blob=await scene.photo(),a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download='abdelrahman-studio-'+(field.value.trim()||'city').replace(/[^\p{L}\p{N}]+/gu,'-')+'.jpg'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
 }
 async function open(){
  if(scene||busy)return
  busy=true
  try{
   const {mountPlot}=await import('/assets/plot.js')
   scene=mountPlot(canvas,{ar,coarse,still:reduce})
   canvas.addEventListener('webglcontextlost',()=>{scene.see(false);scene=null;plot.classList.add('flat');keep.hidden=true})
   scene.see(seen);update()
  }catch{plot.classList.add('flat')}
 }
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();open()}},{rootMargin:'900px'}).observe(plot)
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;scene?.see(seen)}).observe(plot)
 update()
 window.plotScene=()=>scene
}

const grid=$('.grid'),all=$('.showAll')
if(grid&&all){
 const show=()=>{if(!grid.classList.contains('short'))return;grid.classList.remove('short');all.hidden=true;dispatchEvent(new Event('resize'))}
 all.onclick=()=>{const next=grid.children[8];show();next?.focus({preventScroll:true})}
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',show))
 $('.filter input')?.addEventListener('input',show)
}

// the city tour is added after load, so settle on the right place once it exists
const goal=['#plot','#archive','#studio','#contact'].includes(location.hash)&&$(location.hash)
if(goal){
 let moved=false
 for(const t of ['wheel','touchstart','keydown'])addEventListener(t,()=>moved=true,{once:true,passive:true})
 const land=()=>moved||goal.scrollIntoView({behavior:'instant'})
 land();addEventListener('load',()=>{land();setTimeout(land,500)})
}
