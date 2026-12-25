import { el, rand, range, shuffle, sound } from '../js/kit.js'

const W = 120
const H = 150

// A fingerprint is a set of rings, pushed out of shape by a few dents
const print = () => ({ cx: 48 + rand(24), cy: 62 + rand(24), wide: 0.75 + Math.random() * 0.3, turn: Math.random() * 0.7 - 0.35, dents: range(7).map(() => ({ x: 14 + rand(W - 28), y: 14 + rand(H - 28), deep: (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 9), size: 13 + Math.random() * 16 })) })

function draw(canvas, { cx, cy, wide, turn, dents }) {
  canvas.width = W * 2
  canvas.height = H * 2
  const g = canvas.getContext('2d')
  const image = g.createImageData(W * 2, H * 2)
  for (let py = 0; py < H * 2; py++) for (let px = 0; px < W * 2; px++) {
    const x = px / 2
    const y = py / 2
    const a = (x - cx) * Math.cos(turn) - (y - cy) * Math.sin(turn)
    const b = (x - cx) * Math.sin(turn) + (y - cy) * Math.cos(turn)
    let far = Math.hypot(a / wide, b)
    for (const dent of dents) far += dent.deep * Math.exp(-((x - dent.x) ** 2 + (y - dent.y) ** 2) / (2 * dent.size ** 2))
    const edge = Math.hypot((x - W / 2) / (W / 2 - 5), (y - H / 2) / (H / 2 - 5))
    const ink = Math.min(1, Math.max(0, Math.sin(far * 0.95) * 2 + 0.55)) * Math.min(1, Math.max(0, (1 - edge) * 9))
    image.data.set([34, 22, 58, ink * 255], (py * W * 2 + px) * 4)
  }
  g.putImageData(image, 0, 0)
}

export default {
  start(stage) {
    let found = 0
    let wrong = 0
    const glass = el('div', { class: 'glass' })
    const row = el('div', { class: 'prints' })
    stage.box.append(glass, row)
    next()
    function next() {
      const real = print()
      const change = Math.max(3.4, 9.5 - found * 0.55)
      const near = range(5).map(i => {
        const dents = real.dents.map(dent => ({ ...dent }))
        const dent = dents[i % dents.length]
        dent.deep += (dent.deep > 0 ? -1 : 1) * change * (1 + Math.random() * 0.3)
        return { ...real, dents }
      })
      const canvas = el('canvas')
      draw(canvas, real)
      glass.replaceChildren(el('p', {}, 'From the glass'), canvas)
      row.replaceChildren(...shuffle([real, ...near]).map((one, i) => {
        const picture = el('canvas')
        draw(picture, one)
        const button = el('button', { type: 'button', onclick: () => choose(button, one === real) }, picture)
        button.setAttribute('aria-label', `Print ${i + 1}`)
        return button
      }))
      stage.say(`${3 - wrong} ${wrong === 2 ? 'mistake' : 'mistakes'} left`)
      let done = false
      function choose(button, right) {
        if (done || button.disabled) return
        if (right) { done = true; found++; stage.score(found); button.classList.add('right'); sound('good'); stage.later(0.9, () => { next(); row.firstChild.focus({ preventScroll: true }) }); return }
        wrong++
        button.disabled = true
        button.classList.add('wrong')
        sound('bad')
        if (wrong === 3) { done = true; stage.end({ score: found, text: 'The case is closed without a name.' }) } else stage.say(`Not that one. ${3 - wrong} ${wrong === 2 ? 'mistake' : 'mistakes'} left`)
      }
    }
  },
}
