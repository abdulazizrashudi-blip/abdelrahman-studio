// Two covers are real 3D scenes: the camera of the original site was moved through them and every
// angle saved. The card plays those angles (turning the stag, opening the door) without a 3D engine.
const SCENES = { 33: 'goldhart/2', 34: 'spartan', 35: 'forever', 36: 'messi', 37: 'alexandria' }
const link = navigator.connection || {}, still = matchMedia('(prefers-reduced-motion:reduce)').matches
const small = matchMedia('(max-width:900px)').matches
const slow = link.saveData || /2g|3g/.test(link.effectiveType || '')
const grid = document.querySelector('.grid')
const usable = !still && !slow && !!HTMLCanvasElement.prototype.transferControlToOffscreen

function scene(id, folder) {
  let worker, canvas, card, wait, seen = false, failed = false
  const tell = () => worker?.postMessage({ run: seen && !document.hidden })
  function start() {
    if (worker || failed) return
    try {
      canvas = document.createElement('canvas')
      canvas.className = 'turn3d'
      canvas.width = small ? 800 : 1200
      canvas.height = canvas.width * 0.625
      canvas.setAttribute('aria-hidden', 'true')
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s;pointer-events:none'
      worker = new Worker('/card3d-worker.js')
      worker.onerror = () => { failed = true; canvas.remove() }
      worker.onmessage = () => { canvas.style.opacity = 1; canvas.parentElement?.classList.add('turning') }
      const view = canvas.transferControlToOffscreen()
      worker.postMessage({ canvas: view, file: `/${folder}/turn${small ? '-sm' : ''}.bin`, title: `/${folder}/title.webp` }, [view])
    } catch { failed = true }
  }
  function dress(photo) {
    start()
    if (canvas && !failed && canvas.parentElement !== photo) { photo.append(canvas); if (canvas.style.opacity === '1') photo.classList.add('turning') }
    tell()
  }
  const watch = new IntersectionObserver((list) => {
    for (const e of list) {
      seen = e.isIntersecting
      // the cover itself is always first; the angles follow only if the visitor stays with the card,
      // so scrolling past never makes the other pictures wait
      clearTimeout(wait)
      if (seen) wait = setTimeout(() => { const im = e.target.querySelector('img'); im.complete ? dress(e.target) : im.addEventListener('load', () => dress(e.target), { once: true }) }, worker ? 0 : 1600)
      tell()
    }
  }, { rootMargin: '60px' })
  // the archive redraws its cards when it is filtered or searched
  function find() {
    const photo = grid.querySelector(`[data-id="${id}"] .photo`)
    watch.disconnect()
    clearTimeout(wait)
    seen = false
    tell()
    if (!photo) return
    watch.observe(photo)
    const next = photo.closest('[data-id]')
    if (next === card) return
    card = next
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return
      const r = photo.getBoundingClientRect()
      worker?.postMessage({ aim: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) })
    }, { passive: true })
    card.addEventListener('pointerleave', () => worker?.postMessage({ aim: null }))
  }
  find()
  new MutationObserver(find).observe(grid, { childList: true })
  document.addEventListener('visibilitychange', tell)
}
if (grid && usable) for (const id in SCENES) scene(id, SCENES[id])
