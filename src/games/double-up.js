import { DIRS, el, pick, range, sound } from '../js/kit.js'

const N = 4

export default {
  swipe: true,
  start(stage) {
    let points = 0
    let tiles = [] // { id, x, y, value, node }
    let made = false
    const field = el('div', { class: 'double' }, ...range(N * N).map(() => el('i')))
    field.setAttribute('role', 'img')
    stage.box.append(field)
    const at = (x, y) => tiles.find(tile => tile.x === x && tile.y === y)
    const place = tile => { tile.node.style.transform = `translate(${tile.x * 100}%, ${tile.y * 100}%)` }
    function put(tile) {
      tile.node = el('div', { class: `tile v${Math.min(4096, tile.value)}` }, el('b', {}, String(tile.value)))
      tiles.push(tile)
      place(tile)
      field.append(tile.node)
    }
    function add() {
      const free = range(N * N).map(i => [i % N, Math.floor(i / N)]).filter(([x, y]) => !at(x, y))
      if (free.length) { const [x, y] = pick(free); put({ x, y, value: Math.random() < 0.9 ? 2 : 4 }) }
    }
    const read = () => field.setAttribute('aria-label', range(N).map(y => `Row ${y + 1}: ${range(N).map(x => at(x, y)?.value ?? 'empty').join(', ')}`).join('. '))
    add(); add(); read()
    stage.say('Arrow keys, or swipe.')

    function push([dx, dy]) {
      let moved = false
      let gained = 0
      const merged = new Set()
      const order = [...tiles].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy)
      for (const tile of order) {
        for (;;) {
          const x = tile.x + dx
          const y = tile.y + dy
          if (x < 0 || y < 0 || x >= N || y >= N) break
          const other = at(x, y)
          if (!other) { tile.x = x; tile.y = y; moved = true; continue }
          if (other.value !== tile.value || merged.has(other)) break
          // The two slide together, and one tile with double the number takes their place
          tiles.splice(tiles.indexOf(tile), 1)
          tiles.splice(tiles.indexOf(other), 1)
          tile.x = x; tile.y = y
          place(tile)
          const pair = [tile.node, other.node]
          setTimeout(() => pair.forEach(node => node.remove()), 130)
          const joined = { x, y, value: tile.value * 2 }
          put(joined)
          joined.node.classList.add('pop')
          merged.add(joined)
          gained += joined.value
          moved = true
          if (joined.value === 2048 && !made) { made = true; stage.say('2048. You can keep going.'); sound('win') }
          break
        }
      }
      if (!moved) return
      tiles.forEach(place)
      if (gained) { points += gained; stage.score(points); sound('hit') } else sound('move')
      add()
      read()
      const stuck = tiles.length === N * N && !tiles.some(({ x, y, value }) => at(x + 1, y)?.value === value || at(x, y + 1)?.value === value)
      if (stuck) stage.end({ score: points, won: made, text: `Your highest tile was ${Math.max(...tiles.map(({ value }) => value))}.` })
    }
    return { key(name) { if (DIRS[name]) push(DIRS[name]) } }
  },
}
