// Goldhart on the home page: four chapters of the real site. Scrolling walks through them,
// and pressing and holding shows what each scene hides, exactly like the site itself.
const root = document.querySelector('#goldhart')
if (root) {
  const q = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)]
  const pin = q('.gh-pin'), scenes = all('.gh-scene'), lines = all('.gh-line'), dots = all('.gh-dots i'), button = q('.gh-hold'), word = q('.gh-hold b')
  const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (v) => ((v = clamp(v)), v * v * (3 - 2 * v))
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches
  let top = 0, len = 1, near = false, raf = 0, held = false, power = 0, last = 0, at = -1, aim = scrollY

  // pictures arrive only when the visitor gets close
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return
    o.disconnect()
    all('[data-src]').forEach((el) => { el.tagName === 'SOURCE' ? (el.srcset = el.dataset.src) : (el.src = el.dataset.src) })
  }, { rootMargin: '160% 0px' }).observe(root)
  new IntersectionObserver(([e]) => { near = e.isIntersecting; root.classList.toggle('near', near); if (!near) release(); ask() }, { rootMargin: '10% 0px' }).observe(root)

  const measure = () => { aim = scrollY; top = root.getBoundingClientRect().top + aim; len = Math.max(1, root.offsetHeight - pin.offsetHeight); ask() }
  const ask = () => { if (near) raf ||= requestAnimationFrame(paint) }
  function paint(now) {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const goal = held ? 1 : 0
    power += (goal - power) * (1 - Math.exp(-dt * (held ? 5 : 3.4)))
    if (Math.abs(goal - power) < 0.004) power = goal
    const p = clamp((aim - top) / len) * scenes.length, now2 = Math.min(scenes.length - 1, Math.floor(p))
    scenes.forEach((el, i) => {
      const x = p - i, seen = i === 0 ? 1 : soft((x + 0.16) / 0.32), gone = i < scenes.length - 1 && x > 1.2
      const on = seen > 0 && !gone
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.opacity = seen.toFixed(3)
      el.firstElementChild.style.transform = still ? 'none' : `scale(${(1.1 - clamp((x + 0.2) / 1.4) * 0.1).toFixed(4)})`
      // the hidden side also shows by itself late in every chapter, so nobody misses it
      el.querySelector('.gh-after').style.opacity = Math.max(i === now2 ? power : 0, soft((x - 0.42) / 0.3)).toFixed(3)
    })
    if (now2 !== at) {
      at = now2
      lines.forEach((el, i) => { el.classList.toggle('on', i === at); el.setAttribute('aria-hidden', i !== at) })
      dots.forEach((el, i) => el.classList.toggle('on', i === at))
      word.textContent = scenes[at].dataset.hold
    }
    button.style.setProperty('--p', power.toFixed(3))
    if (power !== goal) ask()
  }
  const press = () => { if (held) return; held = true; root.classList.add('held'); button.setAttribute('aria-pressed', 'true'); last = performance.now() - 16; ask() }
  function release() { if (!held) return; held = false; root.classList.remove('held'); button.setAttribute('aria-pressed', 'false'); last = performance.now() - 16; ask() }

  button.addEventListener('pointerdown', (e) => { button.setPointerCapture?.(e.pointerId); press() })
  // with a mouse the whole picture answers
  pin.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a,button')) { e.preventDefault(); press() } })
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, release)
  button.addEventListener('contextmenu', (e) => e.preventDefault())
  button.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press() } })
  button.addEventListener('keyup', release)
  addEventListener('scroll', () => { aim = scrollY; ask() }, { passive: true })
  new ResizeObserver(measure).observe(document.body)
  measure()
}
