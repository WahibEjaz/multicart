import { C, sound } from '../js/kit.js'

const W = 420
const H = 600

export default {
  size: [W, H],
  start(stage) {
    const x = 120
    let y = 260
    let vy = 0
    let going = false
    let passed = 0
    let far = 0
    let walls = []
    let next = 0
    const push = () => { going = true; vy = -335; sound('move') }
    const gap = () => Math.max(132, 186 - passed * 1.8)
    stage.say('Tap, click or press space to climb.')
    return {
      key(name) { if (name === 'fire' || name === 'up') push() },
      tap: push,
      update(dt) {
        if (!going) { y = 260 + Math.sin(performance.now() / 300) * 8; return }
        vy = Math.min(480, vy + 960 * dt)
        y += vy * dt
        const run = (165 + Math.min(80, passed * 2.4)) * dt
        far += run
        if ((next -= run) < 0) { const open = gap(); walls.push({ x: W + 40, top: 70 + Math.random() * (H - open - 190), open }); next = 232 }
        for (const wall of walls) {
          wall.x -= run
          if (!wall.done && wall.x + 30 < x) { wall.done = true; passed++; stage.score(passed); sound('good') }
          if (x + 15 > wall.x - 32 && x - 15 < wall.x + 32 && (y - 9 < wall.top || y + 9 > wall.top + wall.open)) { sound('bad'); stage.end({ score: passed, text: 'That window was closed.' }) }
        }
        walls = walls.filter(wall => wall.x > -60)
        if (y > H - 48) { sound('bad'); stage.end({ score: passed, text: 'The plane landed on the street.' }) }
        if (y < 0) { y = 0; vy = 0 }
      },
      draw(p) {
        p.box(0, 0, W, H, '#9fd6f7')
        for (let i = 0; i < 4; i++) { const a = ((i * 150 - far * 0.25) % 600 + 600) % 600 - 90; p.dot(a, 90 + i * 47, 24, C.paper); p.dot(a + 27, 97 + i * 47, 19, C.paper); p.dot(a - 25, 99 + i * 47, 16, C.paper) }
        for (let i = 0; i < 9; i++) { const a = ((i * 64 - far * 0.45) % 576 + 576) % 576 - 70; p.box(a, H - 130 - ((i * 53) % 90), 58, 260, '#7fb8dc') }
        for (const { x: a, top, open } of walls) {
          for (const [from, tall, edge] of [[-10, top + 10, top - 16], [top + open, H - top - open, top + open]]) {
            p.box(a - 32, from, 64, tall, '#d9694f')
            for (let row = 0; row * 18 < tall; row++) p.box(a - 32, from + row * 18, 64, 2, '#c2573f')
            p.box(a - 38, edge, 76, 16, C.paper, 4)
          }
        }
        p.box(0, H - 40, W, 40, '#4b516b'); for (let i = 0; i < 8; i++) p.box((((i * 64 - far) % 512) + 512) % 512 - 50, H - 22, 34, 5, C.paper, 2)
        p.g.save(); p.g.translate(x, y); p.g.rotate(Math.max(-0.45, Math.min(0.9, vy / 520)))
        p.shape([[24, 0], [-20, -15], [-11, 1]], C.paper); p.shape([[24, 0], [-11, 1], [-15, 14]], '#c9d2ea'); p.shape([[24, 0], [-11, 1], [-20, 5]], '#e4e9f6')
        p.g.restore()
        if (!going) p.text('Tap to fly', W / 2, 390, 24, C.ink)
      },
    }
  },
}
