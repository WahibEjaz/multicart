import { C, clamp, rand, sound } from '../js/kit.js'

const W = 400
const H = 600

export default {
  size: [W, H],
  pad: ['left', 'right'],
  start(stage) {
    let x = W / 2
    let y = 40 // height above the ground
    let vx = 0
    let vy = 620
    let view = 0
    let top = 0
    let ledges = [{ x: 0, y: 0, w: W, kind: 'ground' }]
    let made = 0
    let face = 1
    const grow = () => {
      while (made < view + H + 200) {
        const hard = Math.min(1, made / 9000)
        made += 52 + Math.random() * (38 + hard * 42)
        const w = 82 - hard * 30
        const chance = Math.random()
        ledges.push({ x: Math.random() * (W - w), y: made, w, kind: chance < 0.09 ? 'spring' : chance < 0.09 + hard * 0.34 ? 'moving' : 'rock', going: rand(2) ? 1 : -1 })
        // Cracked ledges are extra. The way up never depends on one.
        if (Math.random() < 0.16 + hard * 0.2) ledges.push({ x: Math.random() * (W - w), y: made + 26, w, kind: 'cracked' })
      }
    }
    grow()
    stage.say('Up you go.')
    return {
      update(dt) {
        const finger = stage.pointer?.down ? clamp((stage.pointer.x - x) / 40, -1, 1) : 0
        const steer = (stage.held.has('right') ? 1 : 0) - (stage.held.has('left') ? 1 : 0) || finger
        vx += (steer * 330 - vx) * Math.min(1, dt * 9)
        if (steer) face = Math.sign(steer)
        x = (x + vx * dt + W) % W
        vy -= 1250 * dt
        const before = y
        y += vy * dt
        for (const ledge of ledges) {
          if (ledge.kind === 'moving') { ledge.x += ledge.going * 75 * dt; if (ledge.x < 0 || ledge.x + ledge.w > W) { ledge.going *= -1; ledge.x = clamp(ledge.x, 0, W - ledge.w) } }
          if (vy < 0 && before >= ledge.y && y <= ledge.y && x > ledge.x - 12 && x < ledge.x + ledge.w + 12) {
            y = ledge.y
            if (ledge.kind === 'cracked') { ledge.gone = true; vy = 420; sound('bad') } else { vy = ledge.kind === 'spring' ? 1020 : 640; sound(ledge.kind === 'spring' ? 'good' : 'move') }
          }
        }
        view = Math.max(view, y - 260)
        ledges = ledges.filter(ledge => !ledge.gone && ledge.y > view - 40)
        grow()
        if (y > top) { top = y; stage.score(Math.floor(top / 20)) }
        if (y < view - 60) stage.end({ score: Math.floor(top / 20), text: 'You missed the ledge.' })
      },
      draw(p) {
        const up = clamp(view / 14000, 0, 1)
        const mix = (a, b) => a.map((c, i) => Math.round(c + (b[i] - c) * up))
        p.box(0, 0, W, H, `rgb(${mix([126, 200, 245], [24, 30, 74])})`)
        const at = high => H - (high - view)
        for (let i = 0; i < 5; i++) { const base = H + 40 - ((view * (0.12 + i * 0.03)) % 1); p.shape([[i * 95 - 70, base], [i * 95 + 30, base - 190 + i * 22 + view * 0.05], [i * 95 + 140, base]], `rgb(${mix([88, 160, 205], [36, 44, 98])})`) }
        if (up > 0.35) for (let i = 0; i < 26; i++) p.dot((i * 97) % W, (i * 151 + view * 0.06) % H, 1.6, `rgb(255 255 255 / ${up})`)
        for (const { x: a, y: b, w, kind } of ledges) {
          const color = { ground: '#3aa35f', rock: '#f7f8fc', moving: C.yellow, cracked: C.brown, spring: C.green }[kind]
          p.box(a, at(b), w, kind === 'ground' ? 60 : 14, color, kind === 'ground' ? 0 : 7)
          if (kind === 'cracked') p.line([[a + w * 0.4, at(b)], [a + w * 0.52, at(b) + 7], [a + w * 0.46, at(b) + 14]], C.ink, 2.5)
          if (kind === 'spring') p.box(a + w / 2 - 12, at(b) - 7, 24, 8, C.red, 3)
        }
        const feet = at(y)
        for (const shift of [0, W, -W]) {
          const a = x + shift
          p.box(a - 13, feet - 34, 26, 27, C.red, 9)
          p.box(a - 11 - face * 7, feet - 31, 9, 18, C.ink, 4)
          p.box(a - 9, feet - 9, 7, 9, C.ink, 3); p.box(a + 2, feet - 9, 7, 9, C.ink, 3)
          p.dot(a, feet - 41, 10, '#ffd7a8'); p.box(a - 11, feet - 53, 22, 9, C.blue, 5)
          p.dot(a + face * 4, feet - 41, 1.8, C.ink)
        }
      },
    }
  },
}
