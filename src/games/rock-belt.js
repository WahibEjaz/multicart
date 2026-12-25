import { C, range, sound } from '../js/kit.js'

const W = 640
const H = 480
const SIZE = { 3: 44, 2: 25, 1: 13 }

export default {
  size: [W, H],
  pad: ['left', 'right', 'up', 'fire'],
  start(stage) {
    let ships = 3
    let points = 0
    let wave = 0
    let safe = 2
    let wait = 0
    let ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, turn: -Math.PI / 2 }
    let rocks = []
    let shots = []
    let dust = []
    const rock = (x, y, size) => {
      const angle = Math.random() * 6.28
      const speed = (30 + Math.random() * 35) * (4 - size) ** 0.55 * (1 + wave * 0.06)
      return { x, y, size, r: SIZE[size], vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, spin: Math.random() - 0.5, turn: 0, form: range(10).map(() => 0.78 + Math.random() * 0.3) }
    }
    const wrap = thing => { const edge = thing.r ?? 10; thing.x = ((thing.x + edge + W + edge * 2) % (W + edge * 2)) - edge; thing.y = ((thing.y + edge + H + edge * 2) % (H + edge * 2)) - edge }
    const burst = (x, y, many, color) => { for (const _ of range(many)) { const a = Math.random() * 6.28; const v = 30 + Math.random() * 110; dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, left: 0.5, color }) } }
    const send = () => { wave++; rocks = range(Math.min(8, 2 + wave)).map(i => { const side = i % 2; return rock(side ? Math.random() * W : 0, side ? 0 : Math.random() * H, 3) }); stage.say(`Wave ${wave}, ${ships} ${ships === 1 ? 'ship' : 'ships'}`) }
    send()
    const shoot = () => { if (wait > 0) return; wait = 0.2; shots.push({ x: ship.x + Math.cos(ship.turn) * 16, y: ship.y + Math.sin(ship.turn) * 16, vx: Math.cos(ship.turn) * 430 + ship.vx * 0.4, vy: Math.sin(ship.turn) * 430 + ship.vy * 0.4, left: 0.95 }); sound('move') }
    return {
      update(dt) {
        const { held } = stage
        ship.turn += ((held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)) * 4 * dt
        ship.push = held.has('up')
        if (ship.push) { ship.vx += Math.cos(ship.turn) * 260 * dt; ship.vy += Math.sin(ship.turn) * 260 * dt }
        ship.vx *= 1 - 0.35 * dt; ship.vy *= 1 - 0.35 * dt
        wait -= dt; safe -= dt
        if (held.has('fire')) shoot()
        for (const thing of [ship, ...rocks, ...shots]) { thing.x += thing.vx * dt; thing.y += thing.vy * dt; wrap(thing) }
        for (const bit of dust) { bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.left -= dt }
        dust = dust.filter(bit => bit.left > 0)
        for (const shot of shots) {
          shot.left -= dt
          const hit = rocks.find(({ x, y, r }) => Math.hypot(x - shot.x, y - shot.y) < r + 3)
          if (!hit) continue
          shot.left = 0
          rocks.splice(rocks.indexOf(hit), 1)
          points += { 3: 20, 2: 50, 1: 100 }[hit.size]
          stage.score(points)
          burst(hit.x, hit.y, 9, C.mist)
          sound('hit')
          if (hit.size > 1) rocks.push(rock(hit.x, hit.y, hit.size - 1), rock(hit.x, hit.y, hit.size - 1))
        }
        shots = shots.filter(shot => shot.left > 0)
        if (safe <= 0 && rocks.some(({ x, y, r }) => Math.hypot(x - ship.x, y - ship.y) < r + 8)) {
          ships--; burst(ship.x, ship.y, 26, C.red); sound('bad')
          ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, turn: -Math.PI / 2 }; safe = 2.5
          stage.say(`Wave ${wave}, ${ships} ${ships === 1 ? 'ship' : 'ships'}`)
          if (!ships) stage.end({ score: points, text: `You held out until wave ${wave}.` })
        }
        if (!rocks.length) { points += 250; stage.score(points); sound('win'); safe = Math.max(safe, 1.5); send() }
      },
      draw(p) {
        p.box(0, 0, W, H, '#0d0f1c')
        for (const i of range(50)) p.dot((i * 197) % W, (i * 113) % H, i % 5 ? 1 : 1.8, 'rgb(255 255 255 / 0.35)')
        for (const { x, y, r, form, spin } of rocks) { const t = (performance.now() / 1000) * spin; p.shape(form.map((far, i) => { const a = t + (i / form.length) * 6.283; return [x + Math.cos(a) * r * far, y + Math.sin(a) * r * far] }), '#6d7694'); p.dot(x - r * 0.2, y - r * 0.2, r * 0.32, '#858fae') }
        for (const { x, y } of shots) p.dot(x, y, 3, C.yellow)
        for (const { x, y, left, color } of dust) p.dot(x, y, 3.5 * left * 2, color)
        if (safe <= 0 || Math.floor(safe * 8) % 2) {
          const at = (a, far) => [ship.x + Math.cos(ship.turn + a) * far, ship.y + Math.sin(ship.turn + a) * far]
          if (ship.push) p.shape([at(2.7, 11), at(-2.7, 11), at(Math.PI, 17 + Math.random() * 9)], C.yellow)
          p.shape([at(0, 17), at(2.45, 14), at(Math.PI, 7), at(-2.45, 14)], C.paper)
          p.dot(ship.x, ship.y, 3.5, C.red)
        }
      },
    }
  },
}
