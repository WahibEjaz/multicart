import { C, pick, range, sound } from '../js/kit.js'

const W = 540
const H = 520
const HOLES = range(9).map(i => ({ x: 100 + (i % 3) * 170, y: 165 + Math.floor(i / 3) * 145 }))

export default {
  size: [W, H],
  start(stage) {
    let left = 45
    let points = 0
    let next = 0.5
    let row = 0
    const up = HOLES.map(() => null)
    const signs = []
    const sign = (i, text, color) => signs.push({ ...HOLES[i], text, color, left: 0.6 })
    function hit(i) {
      const found = up[i]
      if (!found || found.hit) { row = 0; return }
      found.hit = true
      found.left = 0.22
      if (found.kind === 'rabbit') { points = Math.max(0, points - 5); row = 0; sign(i, '-5', C.red); sound('bad') } else {
        row++
        const gain = found.kind === 'gold' ? 5 : row > 9 ? 3 : row > 4 ? 2 : 1
        points += gain
        sign(i, `+${gain}`, C.yellow)
        sound(found.kind === 'gold' ? 'good' : 'hit')
      }
      stage.score(points)
    }
    return {
      key(name) { if (/^[1-9]$/.test(name)) hit(Number(name) - 1) },
      tap(x, y) { const i = HOLES.findIndex(hole => Math.abs(hole.x - x) < 66 && y > hole.y - 95 && y < hole.y + 32); if (i >= 0) hit(i) },
      update(dt) {
        left -= dt
        next -= dt
        const heat = 1 - left / 45
        if (next <= 0) {
          const free = range(9).filter(i => !up[i])
          if (free.length) { const chance = Math.random(); up[pick(free)] = { kind: chance < 0.18 ? 'rabbit' : chance < 0.25 ? 'gold' : 'mole', left: 1.25 - heat * 0.55, high: 0 } }
          next = 0.72 - heat * 0.36
        }
        up.forEach((found, i) => {
          if (!found) return
          found.left -= dt
          found.high = Math.min(1, Math.max(0, found.high + (found.left > 0.14 ? dt * 9 : -dt * 9)))
          if (found.left <= 0) { if (found.kind !== 'rabbit' && !found.hit) row = 0; up[i] = null }
        })
        for (const found of signs) { found.left -= dt; found.y -= dt * 60 }
        while (signs[0]?.left <= 0) signs.shift()
        stage.say(`${Math.max(0, Math.ceil(left))} seconds${row > 4 ? `, ${row} in a row` : ''}`)
        if (left <= 0) stage.end({ score: points, won: points >= 40, text: points >= 40 ? 'The garden is safe.' : 'Time is up.' })
      },
      draw(p) {
        p.box(0, 0, W, H, '#58b368')
        for (const i of range(40)) p.line([[(i * 149) % W, (i * 83) % H], [((i * 149) % W) + 4, ((i * 83) % H) - 10]], '#4a9f59', 4)
        HOLES.forEach(({ x, y }, i) => {
          const g = p.g
          g.fillStyle = '#6b4327'; g.beginPath(); g.ellipse(x, y + 4, 66, 24, 0, 0, 7); g.fill()
          g.fillStyle = '#2d1b10'; g.beginPath(); g.ellipse(x, y, 54, 17, 0, 0, 7); g.fill()
          const found = up[i]
          if (found) {
            g.save(); g.beginPath(); g.rect(x - 70, y - 160, 140, 160); g.ellipse(x, y, 54, 17, 0, 0, Math.PI); g.clip()
            const top = y + 70 - found.high * 105
            const body = { mole: '#7c5a48', gold: '#f0b21c', rabbit: '#f3f3f8' }[found.kind]
            if (found.kind === 'rabbit') for (const side of [-1, 1]) { p.box(x + side * 17 - 9, top - 62, 18, 52, body, 9); p.box(x + side * 17 - 4, top - 54, 8, 36, '#ffb3b8', 4) }
            p.box(x - 37, top - 26, 74, 130, body, 36)
            for (const side of [-1, 1]) { if (found.hit) p.line([[x + side * 14 - 5, top - 5], [x + side * 14 + 5, top + 5]], C.ink, 3.5), p.line([[x + side * 14 + 5, top - 5], [x + side * 14 - 5, top + 5]], C.ink, 3.5); else p.dot(x + side * 14, top, 4.5, C.ink) }
            p.dot(x, top + 13, 7.5, '#ff8f9c')
            g.restore()
          }
          p.text(String(i + 1), x + 58, y + 27, 14, '#2f6e3c')
        })
        for (const { x, y, text, color } of signs) { p.text(text, x + 2, y - 98, 30, C.ink); p.text(text, x, y - 100, 30, color) }
        p.box(14, 14, W - 28, 12, '#2f6e3c', 6); p.box(14, 14, (W - 28) * Math.max(0, left / 45), 12, C.yellow, 6)
      },
    }
  },
}
