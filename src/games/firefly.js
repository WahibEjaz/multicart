import { C, clamp, rand, range, sound } from '../js/kit.js'

const W = 640
const H = 440

export default {
  size: [W, H],
  pad: ['left', 'up', 'down', 'right'],
  start(stage) {
    const me = { x: W / 2, y: H / 2, vx: 0, vy: 0 }
    const owl = { x: 60, y: 60, tx: W - 80, ty: 80, awake: 0 }
    let lights = 0
    let time = 0
    let noise = 0
    const spot = () => { for (;;) { const at = { x: 40 + rand(W - 80), y: 40 + rand(H - 80), t: Math.random() * 6 }; if (trees.every(tree => Math.hypot(tree.x - at.x, tree.y - at.y) > tree.r + 16)) return at } }
    const trees = []
    while (trees.length < 13) { const tree = { x: 30 + rand(W - 60), y: 30 + rand(H - 60), r: 17 + rand(15) }; if (Math.hypot(tree.x - W / 2, tree.y - H / 2) > 80 && trees.every(other => Math.hypot(other.x - tree.x, other.y - tree.y) > other.r + tree.r + 42)) trees.push(tree) }
    let flies = range(4).map(spot)
    stage.say('Quiet. The owl is listening.')
    return {
      update(dt) {
        time += dt
        const keys = [(stage.held.has('right') ? 1 : 0) - (stage.held.has('left') ? 1 : 0), (stage.held.has('down') ? 1 : 0) - (stage.held.has('up') ? 1 : 0)]
        let [dx, dy] = keys
        if (!dx && !dy && stage.pointer?.down) { const far = Math.hypot(stage.pointer.x - me.x, stage.pointer.y - me.y); if (far > 8) { dx = (stage.pointer.x - me.x) / far; dy = (stage.pointer.y - me.y) / far } }
        const size = Math.hypot(dx, dy) || 1
        me.vx += ((dx / size) * 165 - me.vx) * Math.min(1, dt * 5)
        me.vy += ((dy / size) * 165 - me.vy) * Math.min(1, dt * 5)
        me.x = clamp(me.x + me.vx * dt, 14, W - 14)
        me.y = clamp(me.y + me.vy * dt, 14, H - 14)
        for (const tree of trees) { const a = me.x - tree.x; const b = me.y - tree.y; const far = Math.hypot(a, b); const least = tree.r + 11; if (far < least) { me.x = tree.x + (a / far) * least; me.y = tree.y + (b / far) * least } }
        const fast = Math.hypot(me.vx, me.vy)
        noise = clamp(noise + (fast > 90 ? dt * 0.75 : -dt * 0.7), 0, 1)
        // The owl flies to the last sound it heard, and gets better with time
        if (noise > 0.55) { owl.tx = me.x; owl.ty = me.y; owl.awake = 1.2 } else if ((owl.awake -= dt) < 0 && Math.hypot(owl.tx - owl.x, owl.ty - owl.y) < 12) { owl.tx = 40 + rand(W - 80); owl.ty = 40 + rand(H - 80); owl.awake = 0.6 }
        const far = Math.hypot(owl.tx - owl.x, owl.ty - owl.y) || 1
        const speed = Math.min(far * 4, (noise > 0.55 ? 118 : 62) + Math.min(70, time * 0.9))
        owl.x += ((owl.tx - owl.x) / far) * speed * dt
        owl.y += ((owl.ty - owl.y) / far) * speed * dt
        flies.forEach((fly, i) => {
          fly.t += dt
          if (Math.hypot(fly.x - me.x, fly.y - me.y) > 24) return
          flies[i] = spot()
          lights++
          stage.score(lights)
          sound('good')
          if (lights % 8 === 0 && flies.length > 2) flies.pop()
        })
        stage.say(noise > 0.55 ? 'It heard you. Slow down.' : 'Quiet. The owl is listening.')
        if (Math.hypot(owl.x - me.x, owl.y - me.y) < 22) stage.end({ score: lights, text: 'The owl found you.' })
      },
      draw(p) {
        p.box(0, 0, W, H, '#132a2c')
        for (const i of range(60)) p.line([[(i * 137) % W, (i * 89) % H], [(i * 137) % W + 3, (i * 89) % H - 8]], '#1d3f3d', 3)
        for (const fly of flies) { const glow = 0.5 + 0.5 * Math.sin(fly.t * 3); p.dot(fly.x, fly.y, 17 + glow * 6, 'rgb(255 214 90 / 0.18)'); p.dot(fly.x + Math.sin(fly.t * 2) * 4, fly.y + Math.cos(fly.t * 1.6) * 4, 5, C.yellow) }
        if (noise > 0.1) p.ring(me.x, me.y, 18 + noise * 34, noise > 0.55 ? C.red : 'rgb(255 255 255 / 0.35)', 2.5)
        p.dot(me.x, me.y, 11, C.sky); p.dot(me.x - 4, me.y - 2, 1.9, C.ink); p.dot(me.x + 4, me.y - 2, 1.9, C.ink)
        for (const { x, y, r } of trees) { p.dot(x, y + 5, r, '#0c1d1f'); p.dot(x, y, r, '#23614b'); p.dot(x - r * 0.25, y - r * 0.28, r * 0.6, '#2d7a5c') }
        const flap = Math.sin(time * 9) * 7
        p.shape([[owl.x - 34, owl.y - 6 + flap], [owl.x, owl.y - 10], [owl.x + 34, owl.y - 6 + flap], [owl.x + 13, owl.y + 9], [owl.x - 13, owl.y + 9]], '#b98a5e')
        p.dot(owl.x, owl.y, 15, '#d9ab7c')
        for (const side of [-1, 1]) { p.dot(owl.x + side * 6, owl.y - 2, 5.5, C.paper); p.dot(owl.x + side * 6, owl.y - 2, 2.6, noise > 0.55 ? C.red : C.ink) }
        p.shape([[owl.x - 3, owl.y + 3], [owl.x + 3, owl.y + 3], [owl.x, owl.y + 9]], C.yellow)
      },
    }
  },
}
