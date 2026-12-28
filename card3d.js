// The Goldhart cover is a real 3D stag: the camera of the original site was flown around him and
// every angle saved. The card plays those angles, so the visitor turns him without any 3D engine.
const link = navigator.connection || {}, still = matchMedia('(prefers-reduced-motion:reduce)').matches
const small = matchMedia('(max-width:900px)').matches
const slow = link.saveData || /2g|3g/.test(link.effectiveType || '')
const grid = document.querySelector('.grid')
let worker, canvas, seen = false, over = false, failed = still || slow || !HTMLCanvasElement.prototype.transferControlToOffscreen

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
    worker.postMessage({ canvas: view, file: small ? '/goldhart/turn-sm.bin' : '/goldhart/turn.bin', title: '/goldhart/title.webp' }, [view])
  } catch { failed = true }
}
const tell = () => worker?.postMessage({ run: seen && !document.hidden })
const watch = new IntersectionObserver((list) => {
  for (const e of list) {
    seen = e.isIntersecting
    // the cover itself is always first; the angles follow once it is on screen
    if (seen) { const im = e.target.querySelector('img'); im.complete ? dress(e.target) : im.addEventListener('load', () => dress(e.target), { once: true }) }
    tell()
  }
}, { rootMargin: '60px' })
function dress(photo) {
  start()
  if (canvas && !failed && canvas.parentElement !== photo) { photo.append(canvas); if (canvas.style.opacity === '1') photo.classList.add('turning') }
}
// the archive redraws its cards when it is filtered or searched
function find() {
  const photo = grid.querySelector('[data-id="33"] .photo')
  watch.disconnect()
  seen = false
  tell()
  if (!photo) return
  watch.observe(photo)
  const card = photo.closest('[data-id]')
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const r = photo.getBoundingClientRect()
    worker?.postMessage({ aim: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) })
  }, { passive: true })
  card.addEventListener('pointerleave', () => worker?.postMessage({ aim: null }))
}
if (grid && !failed) {
  find()
  new MutationObserver(find).observe(grid, { childList: true })
  document.addEventListener('visibilitychange', tell)
}
