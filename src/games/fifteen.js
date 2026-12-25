import { DIRS, el, pick, range, sound } from '../js/kit.js'

const N = 4

export default {
  swipe: true,
  start(stage) {
    let tiles = [...range(15).map(i => i + 1), 0]
    let moves = 0
    const near = gap => Object.values(DIRS).map(([dx, dy]) => [gap % N + dx, Math.floor(gap / N) + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N).map(([x, y]) => y * N + x)
    // Mixed with real moves, so it can always be solved
    let from = -1
    for (const _ of range(220)) { const gap = tiles.indexOf(0); const next = pick(near(gap).filter(i => i !== from)); [tiles[gap], tiles[next]] = [tiles[next], 0]; from = gap }

    const field = el('div', { class: 'slide' })
    const nodes = range(15).map(i => el('button', { type: 'button', onclick: () => push(tiles.indexOf(i + 1)) }, String(i + 1)))
    field.append(...nodes)
    stage.box.append(field)
    stage.say('Put 1 to 15 in order, with the gap at the end.')
    draw()
    function draw() {
      tiles.forEach((tile, i) => {
        if (!tile) return
        const node = nodes[tile - 1]
        node.style.transform = `translate(${(i % N) * 100}%, ${Math.floor(i / N) * 100}%)`
        node.classList.toggle('home', tile === i + 1)
        node.setAttribute('aria-label', `${tile}, row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}`)
      })
    }
    function push(i) {
      const gap = tiles.indexOf(0)
      const same = Math.floor(i / N) === Math.floor(gap / N) ? 1 : i % N === gap % N ? N : 0
      if (!same || i === gap) return
      // A whole row can move at once
      const step = Math.sign(i - gap) * same
      for (let at = gap; at !== i; at += step) { [tiles[at], tiles[at + step]] = [tiles[at + step], 0]; moves++ }
      sound('move')
      stage.score(moves)
      draw()
      if (tiles.every((tile, at) => tile === (at + 1) % 16)) stage.end({ score: moves, won: true, text: 'Everything is in order.' })
    }
    return {
      key(name) {
        if (!DIRS[name]) return
        const gap = tiles.indexOf(0)
        const x = (gap % N) - DIRS[name][0]
        const y = Math.floor(gap / N) - DIRS[name][1]
        if (x >= 0 && y >= 0 && x < N && y < N) push(y * N + x)
      },
    }
  },
}
