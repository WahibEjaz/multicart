import { C, pick, rand, range, sound } from '../js/kit.js'

const W = 400
const H = 600
const LANE = 80
const at = lane => 40 + LANE * lane + LANE / 2

export default {
  size: [W, H],
  swipe: true,
  pad: ['left', 'right'],
  start(stage) {
    let lane = 1
    let x = at(1)
    let far = 0
    let fuel = 100
    let points = 0
    let next = 260
    let cars = []
    let sign = null
    const me = 470
    const speed = () => 250 + Math.min(330, far / 60)
    stage.say('Full tank.')
    const car = (p, a, b, body, glass) => { p.box(a - 21, b - 38, 42, 76, C.ink, 10); p.box(a - 19, b - 38, 38, 76, body, 11); p.box(a - 14, b - 19, 28, 15, glass, 4); p.box(a - 14, b + 14, 28, 11, glass, 4) }
    return {
      key(name) { if (name === 'left' && lane > 0) { lane--; sound('move') } if (name === 'right' && lane < 3) { lane++; sound('move') } },
      tap(a) { if (a < W / 2) this.key('left'); else this.key('right') },
      update(dt) {
        const run = speed() * dt
        far += run
        fuel -= dt * 4.6
        x += (at(lane) - x) * Math.min(1, dt * 15)
        if (far > next) {
          // One lane always stays free
          const free = rand(4)
          const full = range(4).filter(i => i !== free)
          const many = Math.random() < Math.min(0.7, far / 14000) ? 2 : 1
          for (const _ of range(many)) { const spot = pick(full); full.splice(full.indexOf(spot), 1); cars.push({ lane: spot, y: -60 - rand(40), color: pick([C.blue, C.green, C.paper, '#c08bff']), pace: 0.42 + Math.random() * 0.16 }) }
          if (Math.random() < 0.34) cars.push({ lane: free, y: -60, fuel: true, pace: 0 })
          next = far + Math.max(225, 330 - far / 130)
        }
        for (const other of cars) {
          other.y += run * (1 - other.pace)
          const dx = Math.abs(at(other.lane) - x)
          const dy = Math.abs(other.y - me)
          if (other.fuel) { if (dx < 40 && dy < 55) { other.gone = true; fuel = Math.min(100, fuel + 34); points += 15; sound('good') } continue }
          if (dx < 38 && dy < 70) { sound('bad'); stage.end({ score: points + Math.floor(far / 50), text: `A crash after ${(far / 1000).toFixed(1)} kilometres.` }); return }
          if (!other.passed && other.y > me + 40) { other.passed = true; if (dx < LANE * 1.2) { points += 5; sign = { left: 0.7, x: (at(other.lane) + x) / 2 } } }
        }
        cars = cars.filter(other => !other.gone && other.y < H + 80)
        if (sign && (sign.left -= dt) < 0) sign = null
        stage.score(points + Math.floor(far / 50))
        stage.say(fuel < 25 ? 'Almost empty. Find fuel.' : `Tank ${Math.ceil(fuel)}%`)
        if (fuel <= 0) stage.end({ score: points + Math.floor(far / 50), text: `The tank was empty after ${(far / 1000).toFixed(1)} kilometres.` })
      },
      draw(p) {
        p.box(0, 0, W, H, '#2c8a58'); p.box(34, 0, W - 68, H, '#e9ecf5'); p.box(40, 0, W - 80, H, '#363c55')
        for (const i of [1, 2, 3]) for (let y = -60 + (far % 70); y < H; y += 70) p.box(38 + LANE * i, y, 4, 36, '#8b93b0', 2)
        for (let y = -90 + ((far * 1) % 150); y < H; y += 150) { p.dot(17, y, 13, '#1f6b43'); p.dot(W - 16, y + 70, 13, '#1f6b43') }
        for (const { lane: spot, y, color, fuel: can } of cars) { if (can) { p.box(at(spot) - 15, y - 17, 30, 34, C.red, 6); p.box(at(spot) + 2, y - 25, 9, 9, C.red, 2); p.box(at(spot) - 8, y - 6, 16, 12, C.paper, 3) } else car(p, at(spot), y, color, '#24304f') }
        car(p, x, me, C.yellow, '#24304f')
        p.box(x - 4, me - 38, 8, 19, C.red); p.box(x - 4, me - 4, 8, 18, C.red); p.box(x - 4, me + 25, 8, 13, C.red)
        if (sign) p.text('Close! +5', sign.x, me - 60, 19, C.paper)
        p.box(12, 14, W - 24, 12, C.ink, 6); p.box(12, 14, (W - 24) * Math.max(0, fuel / 100), 12, fuel < 25 ? C.red : C.yellow, 6)
      },
    }
  },
}
