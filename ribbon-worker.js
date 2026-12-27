// Plays the ready-made ribbon frames off the main thread, so scrolling never waits for it.
// Neighbouring frames are blended, which turns 60 or 120 pictures into continuous motion.
let N = 120, STEP = N / 16.5
let ctx, size, blobs, near = new Map(), pos = 0, goal = 0, run = false, busy = 0, last = 0, drawn = -1, timer = 0
const wrap = (i) => ((i % N) + N) % N
const frame = self.requestAnimationFrame ? (f) => requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16)

function want(i) {
  i = wrap(i)
  if (near.has(i) || busy > 1) return
  busy++
  near.set(i, null)
  createImageBitmap(blobs[i]).then((b) => near.set(i, b), () => near.delete(i)).finally(() => { busy--; wake() })
}
function tidy(at) {
  if (near.size < 16) return
  for (const [i, b] of near) {
    const d = Math.abs(((i - at + N * 1.5) % N) - N / 2)
    if (b && d > 7) { b.close(); near.delete(i) }
  }
}
function tick(now) {
  timer = 0
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (run) goal += dt * STEP
  const gap = goal - pos
  pos = Math.abs(gap) > N ? goal : pos + gap * (1 - Math.exp(-dt * 14))
  const i = Math.floor(pos), k = pos - i, a = near.get(wrap(i)), b = near.get(wrap(i + 1)), way = gap < 0 ? -1 : 1
  for (let j = 0; j < 5; j++) want(i + (way > 0 ? j : 1 - j))
  tidy(wrap(i))
  if ((a || b) && Math.abs(pos - drawn) > 0.04) {
    // while the second picture is on its way the first one stands in
    ctx.globalCompositeOperation = 'copy'
    ctx.globalAlpha = 1
    ctx.drawImage(a || b, 0, 0, size, size)
    if (a && b && k > 0.03) {
      // copy → fade out by k, then add the next one weighted by k: a true mix, edges stay solid
      ctx.globalCompositeOperation = 'destination-out'
      ctx.globalAlpha = k
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'lighter'
      ctx.drawImage(b, 0, 0, size, size)
    }
    if (drawn < 0) postMessage('ready')
    drawn = a && b ? pos : -0.5
  }
  if (run || Math.abs(goal - pos) > 0.02 || !a || !b) wake()
}
function wake() {
  if (!timer && blobs && ctx) { if (performance.now() - last > 100) last = performance.now() - 16; timer = 1; frame(tick) }
}
onmessage = async ({ data }) => {
  if (data.canvas) {
    ctx = data.canvas.getContext('2d')
    size = data.canvas.width
    const buf = await (await fetch(data.file, { priority: 'low' })).arrayBuffer(), head = new DataView(buf)
    N = head.getUint32(0, true)
    STEP = N / 16.5
    let at = 4 + N * 4
    blobs = Array.from({ length: N }, (_, i) => { const n = head.getUint32(4 + i * 4, true), b = new Blob([new Uint8Array(buf, at, n)], { type: 'image/webp' }); at += n; return b })
  }
  if ('run' in data) run = data.run
  if (data.move) goal += (data.move / (Math.PI * 2)) * N
  wake()
}
