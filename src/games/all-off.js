import { board, range, shuffle, sound } from '../js/kit.js'

const N = 5
const cross = (x, y) => [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => b * N + a)

export default {
  start(stage) {
    let house = 0
    let left = 0
    let lit
    let busy = false
    const name = (x, y) => `Row ${y + 1}, column ${x + 1}`
    const field = board(stage.box, N, N, { label: name, className: 'house', onPick: press })
    next()
    function next() {
      // Dark house, then a few switches pressed at random. Press the same ones to solve it.
      const many = Math.min(12, 2 + house)
      lit = new Set()
      for (const i of shuffle(range(N * N)).slice(0, many)) for (const at of cross(i % N, Math.floor(i / N))) if (!lit.delete(at)) lit.add(at)
      left = many + 3 + Math.floor(many / 2)
      busy = false
      draw()
    }
    function draw() {
      field.cells.forEach((cell, i) => { cell.className = lit.has(i) ? 'lit' : ''; cell.setAttribute('aria-label', `${name(i % N, Math.floor(i / N))}, ${lit.has(i) ? 'light on' : 'dark'}`) })
      stage.say(`House ${house + 1}. ${left} ${left === 1 ? 'switch' : 'switches'} left.`)
    }
    function press(x, y) {
      if (busy) return
      for (const at of cross(x, y)) if (!lit.delete(at)) lit.add(at)
      left--
      sound('move')
      draw()
      if (!lit.size) { house++; stage.score(house); busy = true; sound('win'); stage.say('All dark. The next house has more lights.'); stage.later(1.2, next) } else if (!left) { busy = true; stage.end({ score: house, text: 'The fuse blew after too many switches.' }) }
    }
  },
}
