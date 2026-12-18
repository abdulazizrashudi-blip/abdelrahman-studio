var e=[[`Solar Bloom`,`تفتّح الشّمس`,`3D`,`Forty copper rings fold into a single rotating form.`,`أربعون حلقة نحاسية تطوى حول محور واحد وتتفتّح من جديد.`,`#ff542b`],[`Phase Shift`,`فرق الطور`,`3D`,`A wave travels down a row of glass-like violet rods.`,`موجة بتعدّي بين قضبان بنفسجية لامعة. كل قضيب بيتحرّك في توقيت مختلف.`,`#9980ff`],[`Move`,`حركة`,`Type`,`One word becomes a moving pattern of solid and outlined letters.`,`كلمة واحدة بين حروف مصمتة وخطوط بتتحرّك في اتجاهات متعاكسة.`,`#c8f632`]];function t({lang:t,other:n,L:r,link:i,chat:a}){return`<div class="room" dir="${r(`ltr`,`rtl`)}">
 <nav><a class="brand" dir="ltr" href="/${t}"><img src="/icon.svg" alt="">Abdelrahman Studio</a><a href="${n}">${r(`عربي`,`EN`)}</a><a class="order" href="/${t}services.html#s6">${r(`Start a project`,`اطلب فيديو`)} ↗</a></nav>
 <header><h1 dir="ltr">Motion Graphics Videos</h1>
 <div class="filters">${[`All`,`3D`,`Type`].map((e,t)=>`<button aria-pressed="${t===0}" data-cat="${e}">${r(e,[`الكل`,`3D`,`حروف`][t])}</button>`).join(``)}<button id="pause" aria-label="${r(`Pause previews`,`إيقاف المعاينات`)}">Ⅱ</button></div></header>
 <section class="theater" aria-label="${r(`Screening room`,`قاعة العرض`)}"><div class="arc">
 ${e.map(([e,t,n,o,s,c],l)=>`<article data-type="${n}" data-i="${l}" style="--glow:${c}">
 <a class="screen" href="/screen/${l}.mp4" aria-label="${r(`Play `,`شغّل `)+r(e,t)}"><img src="/screen/${l}.webp" alt="" width="1280" height="720" fetchpriority="${l?`low`:`high`}"><video playsinline preload="none" muted loop></video><b aria-hidden="true">▶</b><span aria-hidden="true">0${l+1} / AS</span></a>
 <div class="meta"><h2>${r(e,t)}</h2><p>${r(o,s)}</p><a href="${a(r(`a motion project like `,`مشروع موشن شبيه بـ `)+r(e,t))}" ${i}>${r(`Discuss a similar project`,`اطلب مشروع مشابه`)} ↗</a></div></article>`).join(``)}
 </div><canvas hidden></canvas></section>
 <section class="transport">
 <button id="prev" aria-label="${r(`Previous`,`السابق`)}">←</button>
 <div aria-live="polite"><small dir="ltr"></small><strong></strong></div>
 <button id="next" aria-label="${r(`Next`,`التالي`)}">→</button>
 </section>
 <footer><span>${r(`STUDIO STUDIES`,`تجارب الاستوديو`)}</span><span>${r(`Drag or scroll to explore`,`اسحب أو مرّر للاستكشاف`)}</span><a href="/${t}courses.html">${r(`Courses`,`الكورسات`)} ↗</a></footer>
 <div class="cue" aria-hidden="true"></div><div class="curtain" aria-hidden="true">AS &nbsp; / &nbsp; ${r(`PROJECTOR ON`,`تشغيل جهاز العرض`)}</div>
 <dialog aria-label="Motion Graphics Videos"><button class="close" aria-label="${r(`Close`,`إغلاق`)}">×</button><video playsinline controls loop></video><section></section></dialog></div>`}export{e as reels,t as screening};