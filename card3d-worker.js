// Decodes a few angles ahead and draws them with the title floating in front, off the main thread.
let N = 1, ctx, W, H, blobs, title, pos = 0, aim = null, run = false, timer = 0, last = 0, t = 0, drawn = -9, busy = 0
const near = new Map()
const frame = self.requestAnimationFrame ? (f) => requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16)
function want(i) {
  if (i < 0 || i >= N || near.has(i) || busy > 1) return
  busy++
  near.set(i, null)
  createImageBitmap(blobs[i]).then((b) => near.set(i, b), () => near.delete(i)).finally(() => { busy--; wake() })
}
function tick(now) {
  timer = 0
  const dt = Math.min(0.05, (now - last) / 1000), mid = (N - 1) / 2
  last = now
  if (run && aim === null) t += dt
  // on its own he looks slowly from side to side; under the pointer he follows it
  const goal = mid + mid * (aim === null ? Math.sin(t * 0.62) * 0.92 : aim * 0.98)
  const step = (goal - pos) * (1 - Math.exp(-dt * (aim === null ? 2.6 : 7)))
  pos += step
  const i = Math.max(0, Math.min(N - 2, Math.floor(pos))), k = Math.max(0, Math.min(1, pos - i)), a = near.get(i), b = near.get(i + 1), way = step < 0 ? -1 : 1
  want(i); want(i + 1)
  for (let j = 1; j < 5; j++) want(way > 0 ? i + 1 + j : i - j)
  if (near.size > 14) for (const [n, p] of near) if (p && Math.abs(n - i) > 6) { p.close(); near.delete(n) }
  if (a && b && Math.abs(pos - drawn) > 0.02) {
    ctx.globalAlpha = 1
    ctx.drawImage(k < 0.5 ? a : b, 0, 0, W, H)
    const m = k < 0.5 ? k : 1 - k
    if (m > 0.04) { ctx.globalAlpha = m; ctx.drawImage(k < 0.5 ? b : a, 0, 0, W, H); ctx.globalAlpha = 1 }
    // the name hangs closer to the visitor than the stag, so it slides the other way
    if (title) ctx.drawImage(title, -((pos - mid) / mid) * W * 0.022, 0, W, H)
    if (drawn < -1) postMessage('ready')
    drawn = pos
  }
  if (run) wake()
}
function wake() { if (!timer && blobs && ctx && run) { if (performance.now() - last > 100) last = performance.now() - 16; timer = 1; frame(tick) } }
onmessage = async ({ data }) => {
  if ('run' in data) run = data.run
  if ('aim' in data) aim = data.aim
  if (data.canvas) {
    W = data.canvas.width
    H = data.canvas.height
    const [buf, pic] = await Promise.all([fetch(data.file, { priority: 'low' }).then((r) => r.arrayBuffer()), fetch(data.title).then((r) => r.blob()).then((b) => createImageBitmap(b)).catch(() => null)])
    title = pic
    const head = new DataView(buf)
    N = head.getUint32(0, true)
    pos = (N - 1) / 2
    let at = 4 + N * 4
    blobs = Array.from({ length: N }, (_, i) => { const n = head.getUint32(4 + i * 4, true), b = new Blob([new Uint8Array(buf, at, n)], { type: 'image/webp' }); at += n; return b })
    ctx = data.canvas.getContext('2d', { alpha: false })
  }
  wake()
}
