import { C, clamp, rand, sound } from '../js/kit.js'

const W = 420
const H = 600

export default {
  size: [W, H],
  pad: ['left', 'right'],
  start(stage) {
    let x = W / 2
    let speed = 0
    let far = 0
    let points = 0
    let planks = 3
    let safe = 0
    let next = 200
    let things = []
    const flow = () => 150 + Math.min(210, far / 55)
    // The river bends slowly. This is its left edge at a distance.
    const bank = at => 48 + 34 * Math.sin(at / 420) + 22 * Math.sin(at / 170)
    const right = at => W - 48 + 30 * Math.sin(at / 380 + 2) + 16 * Math.sin(at / 150)
    const sit = 480
    stage.say('Three planks left.')
    return {
      update(dt) {
        far += flow() * dt
        const here = far + H - sit
        const finger = stage.pointer?.down ? clamp((stage.pointer.x - x) / 30, -1, 1) : 0
        const steer = (stage.held.has('right') ? 1 : 0) - (stage.held.has('left') ? 1 : 0) || finger
        speed += (steer * 270 - speed) * Math.min(1, dt * 5)
        x += speed * dt
        const low = bank(here) + 24
        const high = right(here) - 24
        if (x < low || x > high) { x = clamp(x, low, high); speed *= -0.3 }
        safe = Math.max(0, safe - dt)
        if (far > next) {
          const at = far + H + 40
          const left = bank(at) + 28
          const wide = right(at) - 28 - left
          const spot = left + Math.random() * wide
          things.push({ kind: Math.random() < 0.3 ? 'bag' : 'rock', x: spot, at, r: 15 + rand(12) })
          // A second rock, but never so close that nothing fits between them
          if (far > 1500 && Math.random() < 0.45) { const other = left + ((spot - left + wide / 2) % wide); if (Math.abs(other - spot) > 105) things.push({ kind: 'rock', x: other, at: at + rand(30), r: 14 + rand(10) }) }
          next = far + Math.max(95, 175 - far / 160)
        }
        for (const thing of things) {
          if (Math.hypot(thing.x - x, thing.at - here) > (thing.kind === 'bag' ? 30 : thing.r + 17)) continue
          if (thing.kind === 'bag') { thing.gone = true; points += 10; sound('good') } else if (!safe) {
            planks--; safe = 1.6; speed = (x < thing.x ? -1 : 1) * 200; sound('bad')
            stage.say(planks ? `${planks} ${planks === 1 ? 'plank' : 'planks'} left.` : 'The raft is gone.')
          }
        }
        things = things.filter(thing => !thing.gone && thing.at > far - 60)
        stage.score(points + Math.floor(far / 100))
        if (planks <= 0) stage.end({ score: points + Math.floor(far / 100), text: `You travelled ${Math.floor(far / 10)} metres.` })
      },
      draw(p) {
        const y = at => H - (at - far)
        p.box(0, 0, W, H, '#2a8fd0')
        for (let i = 0; i < 16; i++) { const at = Math.floor(far / 60) * 60 + i * 60; p.line([[bank(at) + 30 + ((i * 71 + Math.floor(at / 60) * 53) % 210), y(at)], [bank(at) + 58 + ((i * 71 + Math.floor(at / 60) * 53) % 210), y(at)]], '#6bbdf0', 4) }
        const side = edge => { const line = []; for (let at = far - 20; at <= far + H + 40; at += 20) line.push([edge(at), y(at)]); return line }
        p.shape([[-20, H + 30], ...side(bank), [-20, -60]], '#3aa35f')
        p.shape([[W + 20, H + 30], ...side(right), [W + 20, -60]], '#3aa35f')
        p.line(side(bank), '#e8cf94', 9)
        p.line(side(right), '#e8cf94', 9)
        for (const { kind, x: a, at, r } of things) {
          if (kind === 'rock') { p.dot(a, y(at), r + 4, '#8fd0f5'); p.dot(a, y(at), r, '#5b6276'); p.dot(a - r * 0.25, y(at) - r * 0.3, r * 0.55, '#7b8398') } else { p.box(a - 13, y(at) - 11, 26, 22, C.red, 6); p.line([[a - 6, y(at) - 11], [a - 6, y(at) - 17], [a + 6, y(at) - 17], [a + 6, y(at) - 11]], C.red, 4); p.box(a - 13, y(at) - 2, 26, 4, C.yellow) }
        }
        if (!safe || Math.floor(safe * 9) % 2) {
          const tilt = speed / 900
          p.g.save(); p.g.translate(x, sit); p.g.rotate(tilt)
          for (let i = 0; i < planks; i++) p.box(-19 + ((3 - planks) * 13) / 2 + i * 13, -27, 11, 54, C.brown, 4)
          p.box(-20, -17, 40, 5, '#7b4f33'); p.box(-20, 12, 40, 5, '#7b4f33')
          p.dot(0, -2, 9, C.yellow); p.dot(0, -2, 5, '#d99b10')
          p.g.restore()
        }
      },
    }
  },
}
