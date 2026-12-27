// The phone version of the home page motion: same journey as the desktop, but every frame only
// moves finished layers (transform and opacity). No live 3D, no layout, no repaint while scrolling.
const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => ((v = clamp(v)), v * v * (3 - 2 * v))
const last = new WeakMap()
// skip the write when nothing changed
const put = (el, transform, opacity) => {
  const p = last.get(el) || last.set(el, {}).get(el)
  if (transform !== undefined && p.t !== transform) el.style.transform = p.t = transform
  if (opacity !== undefined && (opacity = +opacity.toFixed(3)) !== p.o) el.style.opacity = p.o = opacity
}
const show = (el, on) => { const v = on ? '' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v }
const f2 = (n) => n.toFixed(2), f4 = (n) => n.toFixed(4)

export function motion({ $: q, all, ar }, onCard, go, onFilm) {
  const top = q('#top'), pin = q('#top .pin'), dusk = q('.dusk'), film = q('.film'), words = q('.statement'), gate = q('.gate'), deck = q('.deck'), hold = q('.motionSwitch'), rig = q('.apparatus')
  const films = q('#films'), figure = q('.cinema figure'), script = q('.script'), work = q('#work'), dark = q('.dark'), rail = q('.rail'), cards = all('[data-card]'), stage = q('#stage')
  const portal = q('.portal'), scene = q('.portalScene'), archive = q('#archive'), title = q('.title'), studio = q('#studio'), bio = q('.bio'), footer = q('footer'), talk = q('.talk'), arrow = q('.talk svg')
  const side = ar ? 1 : -1

  const passage = document.createElement('div')
  passage.className = 'passage'
  passage.setAttribute('aria-hidden', 'true')
  passage.innerHTML = '<div class="horizon"></div><div class="dust"></div><div class="traveller"></div>'
  document.body.prepend(passage)
  document.body.classList.add('travelling', 'gentle')
  const horizon = q('.horizon'), dust = q('.dust'), traveller = q('.traveller')

  /* ribbon: frames play in a worker, the slow spin and float run on the compositor */
  const old = q('.alloy'), ribbon = document.createElement('div')
  ribbon.className = 'ribbon'
  ribbon.innerHTML = '<div class="float"><img src="/ribbon-0.webp" alt=""><canvas width="416" height="416"></canvas></div>'
  old.replaceWith(ribbon)
  const canvas = ribbon.querySelector('canvas')
  const link = navigator.connection || {}
  let worker, paused = false, playing = null
  const start = () => {
    if (worker || !canvas.transferControlToOffscreen) return
    try {
      const view = canvas.transferControlToOffscreen()
      worker = new Worker('/ribbon-worker.js')
      worker.onmessage = () => ribbon.classList.add('ready')
      worker.postMessage({ canvas: view, file: link.downlink >= 8 && link.effectiveType === '4g' ? '/ribbon.bin' : '/ribbon-lite.bin', run: !!playing }, [view])
    } catch {}
  }
  const play = (on) => {
    if (on === playing) return
    playing = on
    ribbon.classList.toggle('resting', !on)
    worker?.postMessage({ run: on })
  }

  /* the round reveal: a circle that grows while its content stays still. The GPU does both. */
  const iris = document.createElement('div'), inside = document.createElement('div')
  iris.className = 'iris'
  inside.className = 'inside'
  inside.append(...film.childNodes)
  iris.append(inside)
  film.append(iris)

  let H, W, run, a, b, c, d, dw, e, eh, g, h, end, R, shiftX, shiftY, arch, bioTop, cx, cy
  function measure() {
    H = pin.offsetHeight
    W = top.clientWidth
    run = Math.max(1, top.offsetHeight - H)
    b = films.offsetTop
    d = work.offsetTop
    dw = Math.max(1, work.offsetHeight - dark.offsetHeight)
    e = portal.offsetTop
    eh = portal.offsetHeight
    arch = archive.offsetTop
    g = studio.offsetTop
    bioTop = g + (bio.offsetParent === studio ? bio.offsetTop : 0)
    h = footer.offsetTop
    aim = scrollY
    end = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    R = Math.ceil(Math.hypot(W, H) / 2) + 8
    const narrow = W <= 800
    shiftX = narrow ? 0 : -0.21 * W
    shiftY = (narrow ? 0.16 : 0.04) * H
    if (R + ':' + W + ':' + H !== frame) {
      frame = R + ':' + W + ':' + H
      last.delete(iris); last.delete(inside)
      iris.style.cssText = `width:${R * 2}px;height:${R * 2}px;left:${W / 2 - R}px;top:${H / 2 - R}px`
    inside.style.cssText = `width:${W}px;height:${H}px;left:${R - W / 2}px;top:${R - H / 2}px`
    }
    was = -1
    ask()
  }
  let frame = '', was = -1, raf = 0, before = 0, aim = scrollY, y = aim, seenY = y, travelling = false, turn = 0, filming = null, card = -1, live = ''
  const mute = (el, on) => { if (el.inert !== on) el.inert = on }
  function ask() { raf ||= requestAnimationFrame(paint) }

  function hero(s) {
    const P = clamp(s / run), j = ease(P * 1.42), open = ease((P - 0.24) / 0.53)
    const zoom = 1 + Math.max(1.25, W > 800 ? 0.9 : H / W) * j, near = 3.87 / (3.87 - 2.85 * j)
    put(words, `translate3d(${f2(-j * 28)}%,${f2(-j * 26)}%,0)`, clamp(1 - P * 3.5))
    put(gate, undefined, clamp(1 - P * 6))
    put(deck, undefined, clamp(1 - 3 * j))
    put(hold, undefined, clamp(1 - 3 * j))
    put(dusk, `scale(${f4(1.045 + 0.17 * j)})`)
    put(rig, `translate3d(${f2(shiftX * j)}px,${f2(shiftY * j)}px,0)`)
    if (!travelling) put(ribbon, `scale(${f4(zoom * near)}) rotate(${f2(-j * 97)}deg)`, 1 - ease((P - 0.62) / 0.16))
    const k = Math.max(0.0005, open)
    // the circle starts where the ribbon hangs and settles in the middle
    const from = (W <= 800 ? 0.34 : 0.46) - 0.5
    const oy = from * H + shiftY * j
    put(iris, `translate3d(0,${f2(oy)}px,0) scale(${k.toFixed(5)})`)
    put(inside, `scale(${(1 / k).toFixed(4)}) translate3d(0,${f2(-oy)}px,0)`)
    const v = open > 0 ? 'visible' : 'hidden'
    if (film.style.visibility !== v) film.style.visibility = v
    // whatever the film already covers is not drawn at all
    const covered = open >= 1
    show(dusk, !covered); show(rig, !covered); show(words, P < 0.3); show(deck, j < 0.34); show(hold, j < 0.34)
    mute(gate, P > 0.18); mute(hold, P > 0.25); mute(deck, P > 0.26); mute(words, P > 0.3); mute(film, P < 0.42 || s > run + H * 0.53)
    const on = P > 0.29 && s < run + H * 0.6
    if (on !== filming) onFilm((filming = on))
  }

  function paint(now) {
    raf = 0
    const dt = Math.min(50, now - before)
    before = now
    // a light follow smooths uneven finger input without feeling late
    const s = aim
    y += (s - y) * (1 - Math.exp(-dt / 26))
    if (Math.abs(s - y) < 0.4 || Math.abs(s - y) > H * 1.5) y = s
    if (y === was) return
    was = y

    const step = y - seenY
    seenY = y
    if (y >= run !== travelling) {
      travelling = y >= run
      ;(travelling ? traveller : rig).prepend(ribbon)
      if (travelling) put(ribbon, 'none', 1)
    }
    play(!paused && !travelling && y < run * 0.8 && !document.hidden)
    if (worker && y > run * 0.05) {
      turn += (step / (travelling || y >= run ? H : run)) * (travelling ? 1.14 : 2.5)
      if (Math.abs(turn) > 0.008) { worker.postMessage({ move: turn }); turn = 0 }
    }
    if (y < b + H) hero(y)

    const n = (y - b) / H, out = ease((n + 1) * 1.25)
    if (n < 0.4) put(pin, `translate3d(0,${f2(out * 23)}%,0) scale(${f4(1 - out * 0.25)}) rotate(${f2(-4 * out)}deg)`, 1 - out)
    const pv = n > -0.02 && out >= 1 ? 'hidden' : 'visible'
    if (pin.style.visibility !== pv) pin.style.visibility = pv
    if (n < -1.1) return void next(s)

    if (n < 1.4) {
      const m = 1 - ease((n + 1) / 0.91)
      put(figure, `perspective(1050px) translate3d(0,${f2(m * -16)}%,0) rotateX(${f2(m * 23)}deg) scale(${f4(1 + 0.35 * m)})`)
      put(script, `translate3d(0,${f2(m * 48)}px,0)`)
    }
    const t = (d - y) / H, u = (e - y) / H
    const near = ease((1.1 - u) / 0.94) * (1 - ease((-u - (eh / H) * 0.22) / 0.72))
    const late = ease((y - g + H * 0.94) / (H * 1.32)), foot = ease((y - h + H) / Math.max(1, end - h + H)), V = ease(1 - t) * (1 - late)
    put(horizon, `translate3d(${f2(-5 + 6 * Math.sin(n * 0.29))}%,${f2(-4 + 4 * Math.sin(n * 0.54))}%,0) scale(${f4(1.25 + 0.17 * V)})`, 0.66 - 0.58 * V + 0.12 * foot)
    put(dust, `translate3d(0,${f2((-y * 0.14) % 560)}px,0)`)
    put(traveller, `translate3d(${f2(side * 42 * Math.cos(n * 0.8))}vw,${f2(27 * Math.sin(n * 0.62))}svh,0) rotate(${f2(n * 21)}deg) scale(${f4(1.15 + 0.55 * Math.sin(n * 1.46))})`, (1 - near) * (0.4 - 0.19 * V + 0.08 * foot))

    if (t <= 1.25 && u >= -0.2) {
      const m = 1 - ease(1 - t), x = ease((1 - u) * 1.26)
      put(rail, `scale(${f4(1 + m * 0.5)}) rotate(${f2(m * -8)}deg)`)
      put(dark, `scale(${f4(1 - 0.22 * x)}) rotate(${f2(x * 5)}deg)`, 1 - x)
      deal(clamp((y - d) / dw) * (cards.length - 1))
    }
    if (u < 1.25 && u > -eh / H - 0.3) {
      const m = clamp((1 - u) / (1 + eh / H)), i = ease(m * 2), o = ease((m - 0.48) / 0.52)
      put(scene, `rotate(${f2(-14 + m * 23)}deg) scale(${f4(1.8 - 0.62 * i + o * 0.85)})`, i)
    }
    // the arrivals the desktop has
    const w = (arch - y) / H
    if (w < 1.1 && w > -1) { const m = clamp((1 - w) / 0.62); put(title, `translate3d(${f2(side * 8 * (1 - m))}%,0,0)`, m) }
    const z = (bioTop - y) / H
    if (z < 1.3 && z > -2) {
      const m = 1 - ease((y - g + H) / (0.86 * H))
      put(bio, `perspective(1200px) translate3d(0,${f2(52 * m)}px,0) rotateY(${f2(side * m * 24)}deg)`, 1 - m * 0.8)
    }
    if (y > h - H * 1.2) { put(talk, `translate3d(0,${f2((1 - foot) * 45)}px,0) scale(${f4(0.82 + 0.18 * foot)})`); put(arrow, `rotate(${f2(-135 * (1 - foot))}deg)`) }
    next(s)
  }
  function next(s) { if (y !== s) ask() }

  /* selected work: one card leaves as the next one arrives */
  function deal(at) {
    if (Math.abs(at - card) < 0.0004) return
    card = at
    cards.forEach((el, i) => {
      const r = i - at, far = Math.abs(r), show = far < 1.25
      if ((el.style.visibility === 'hidden') === show) el.style.visibility = show ? 'visible' : 'hidden'
      if (!show) return
      put(el, `perspective(950px) translate3d(${f2(r < 0 ? r * 83 : r * 14)}%,${f2(r < 0 ? r * 18 : -r * 12)}%,${f2(-r * 195)}px) rotateY(${f2(r * 19)}deg) rotateZ(${f2(r * 9)}deg)`, clamp(r < 0 ? 1.7 - far * 1.9 : 1.2 - far * 0.99))
    })
    const now = String(Math.round(at))
    if (now !== live) { live = now; cards.forEach((el, i) => mute(el, i !== +now)); onCard(+now) }
  }
  // open the card pictures before they are needed, one at a time
  const ready = new IntersectionObserver(async ([en]) => {
    if (!en.isIntersecting) return
    ready.disconnect()
    for (const im of all('[data-card] img')) { im.loading = 'eager'; try { await im.decode() } catch {} }
  }, { rootMargin: '200% 0px' })
  ready.observe(work)
  cards.forEach((el, i) => { el.style.zIndex = cards.length - i; el.style.visibility = 'hidden' })

  let press, quiet = 0
  stage.addEventListener('pointerdown', (ev) => { press = [ev.clientX, ev.clientY] })
  stage.addEventListener('pointercancel', () => { press = null })
  stage.addEventListener('pointerup', (ev) => {
    if (!press) return
    const dx = press[0] - ev.clientX, dy = press[1] - ev.clientY
    press = null
    if (ev.pointerType === 'touch' && Math.hypot(dx, dy) < 10) {
      const el = ev.target.closest('[data-card]')
      if (el && !el.inert) { ev.preventDefault(); quiet = performance.now() + 320; el.onclick() }
    } else if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      quiet = performance.now() + 320
      go(Math.max(0, Math.min(cards.length - 1, Math.round(card) + Math.sign(dx))))
    }
  })
  stage.addEventListener('click', (ev) => { if (performance.now() < quiet) ev.stopImmediatePropagation() }, true)

  // turning the ribbon by hand still works
  let grip = null
  ribbon.addEventListener('pointerdown', (ev) => { grip = ev.clientX })
  addEventListener('pointermove', (ev) => { if (grip !== null) { worker?.postMessage({ move: (ev.clientX - grip) * 0.016 }); grip = ev.clientX } }, { passive: true })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { grip = null })

  hold.hidden = false
  hold.onclick = () => {
    paused = !paused
    hold.textContent = paused ? '▶' : 'Ⅱ'
    hold.setAttribute('aria-label', ar ? (paused ? 'تشغيل الحركة' : 'إيقاف الحركة') : paused ? 'Resume motion' : 'Pause motion')
    was = -1
    ask()
  }
  document.addEventListener('visibilitychange', () => { was = -1; ask() })
  // read the position here, before anything is written, so the browser never lays out twice
  addEventListener('scroll', () => { aim = scrollY; ask() }, { passive: true })
  // the address bar sliding away is not a real resize
  let width = innerWidth
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; measure() } })
  let later = 0
  const watch = new ResizeObserver(() => { later ||= setTimeout(() => { later = 0; measure() }, 90) })
  ;[top, films, work, archive, studio, footer].forEach((el) => watch.observe(el))
  measure()
  // pictures come first: the ribbon frames wait until the page is loaded and nothing on screen is missing,
  // and a slow or metered connection keeps the finished still (it still spins and floats)
  const settle = () => {
    if (link.saveData || /2g|3g/.test(link.effectiveType || '')) return
    const missing = [...document.images].some((im) => { if (im.complete) return false; const r = im.getBoundingClientRect(); return r.width && r.bottom > -H && r.top < H * 2 })
    if (missing || document.readyState !== 'complete') setTimeout(settle, 600)
    else start()
  }
  setTimeout(settle, 900)
}
