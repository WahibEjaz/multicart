import { C, clamp, range, sound } from '../js/kit.js'

const W = 520
const H = 560
const COLORS = [C.red, C.yellow, C.green, C.sky, C.blue, '#c08bff']

export default {
  size: [W, H],
  pad: ['left', 'right'],
  start(stage) {
    let bat = W / 2
    let wide = 88
    let balls = 3
    let level = 0
    let points = 0
    let bricks = []
    let ball
    let gifts = []
    const last = { x: null }
    build()
    serve()

    function build() {
      level++
      const rows = Math.min(8, 4 + level)
      bricks = range(rows * 10).map(i => ({ x: 15 + (i % 10) * 49, y: 60 + Math.floor(i / 10) * 24, hits: Math.floor(i / 10) < level - 1 ? 2 : 1, color: COLORS[Math.floor(i / 10) % 6] }))
        .filter((_, i) => level === 1 || (level % 3 === 2 ? (i + Math.floor(i / 10)) % 2 === 0 : level % 3 === 0 ? i % 10 !== 4 && i % 10 !== 5 : true))
    }
    function serve() { ball = { x: bat, y: H - 50, vx: 0, vy: 0, held: true }; stage.say(`${balls} ${balls === 1 ? 'ball' : 'balls'}. Press space or click to start.`) }
    function go() { if (!ball.held) return; ball.held = false; const speed = 300 + level * 25; ball.vx = speed * 0.45 * (Math.random() < 0.5 ? -1 : 1); ball.vy = -speed * 0.89; stage.say(`${balls} ${balls === 1 ? 'ball' : 'balls'}, wall ${level}`) }

    return {
      key(name) { if (name === 'fire') go() },
      tap: go,
      update(dt) {
        const steer = (stage.held.has('right') ? 1 : 0) - (stage.held.has('left') ? 1 : 0)
        if (steer) bat += steer * 430 * dt
        else if (stage.pointer && stage.pointer.x !== last.x) { bat = stage.pointer.x; last.x = stage.pointer.x }
        bat = clamp(bat, wide / 2, W - wide / 2)
        if (ball.held) { ball.x = bat; return }
        // Small steps, so a fast ball cannot jump over a brick
        for (const _ of range(3)) {
          ball.x += (ball.vx * dt) / 3
          ball.y += (ball.vy * dt) / 3
          if (ball.x < 8 || ball.x > W - 8) { ball.vx = Math.abs(ball.vx) * (ball.x < 8 ? 1 : -1); ball.x = clamp(ball.x, 8, W - 8); sound('move') }
          if (ball.y < 8) { ball.vy = Math.abs(ball.vy); sound('move') }
          if (ball.vy > 0 && ball.y > H - 42 && ball.y < H - 24 && Math.abs(ball.x - bat) < wide / 2 + 7) {
            const speed = Math.min(620, Math.hypot(ball.vx, ball.vy) * 1.02)
            const angle = ((ball.x - bat) / (wide / 2 + 7)) * 1.05
            ball.vx = speed * Math.sin(angle); ball.vy = -speed * Math.cos(angle); sound('move')
          }
          const brick = bricks.find(({ x, y }) => ball.x > x - 7 && ball.x < x + 52 && ball.y > y - 7 && ball.y < y + 26)
          if (brick) {
            const fromSide = Math.min(Math.abs(ball.x - brick.x), Math.abs(ball.x - brick.x - 45)) < Math.min(Math.abs(ball.y - brick.y), Math.abs(ball.y - brick.y - 20))
            if (fromSide) ball.vx = Math.abs(ball.vx) * (ball.x < brick.x + 22 ? -1 : 1); else ball.vy = Math.abs(ball.vy) * (ball.y < brick.y + 10 ? -1 : 1)
            brick.hits--
            points += 10
            sound('hit')
            if (!brick.hits) { bricks.splice(bricks.indexOf(brick), 1); if (Math.random() < 0.09) gifts.push({ x: brick.x + 22, y: brick.y, kind: Math.random() < 0.3 ? 'ball' : 'wide' }) }
            stage.score(points)
          }
        }
        for (const gift of gifts) {
          gift.y += 130 * dt
          if (gift.y > H - 44 && gift.y < H - 20 && Math.abs(gift.x - bat) < wide / 2 + 12) { gift.y = H + 99; sound('good'); if (gift.kind === 'ball') balls++; else { wide = Math.min(150, wide + 28); stage.later(12, () => { wide = Math.max(88, wide - 28) }) } stage.say(gift.kind === 'ball' ? 'One more ball.' : 'A wider bat for a while.') }
        }
        gifts = gifts.filter(({ y }) => y < H)
        if (!bricks.length) { points += 100; stage.score(points); sound('win'); build(); serve() }
        if (ball.y > H + 10) { balls--; gifts = []; sound('bad'); if (balls) serve(); else stage.end({ score: points, text: `You got to wall ${level}.` }) }
      },
      draw(p) {
        p.box(0, 0, W, H, C.ink)
        for (const { x, y, hits, color } of bricks) { p.box(x, y, 45, 20, color, 4); if (hits > 1) p.box(x + 5, y + 5, 35, 10, 'rgb(18 20 31 / 0.45)', 3) }
        for (const { x, y, kind } of gifts) { p.box(x - 15, y - 9, 30, 18, kind === 'ball' ? C.red : C.green, 9); p.text(kind === 'ball' ? '+1' : 'W', x, y + 1, 12, C.ink) }
        p.box(bat - wide / 2, H - 34, wide, 13, C.paper, 6)
        p.dot(ball.x, ball.y, 8, C.yellow)
        for (const i of range(Math.max(0, balls - 1))) p.dot(18 + i * 18, 24, 6, C.yellow)
        p.text(`Wall ${level}`, W - 16, 25, 15, C.mist, 'right')
      },
    }
  },
}
