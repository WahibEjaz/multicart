import { board, el, pick, range, sound } from '../js/kit.js'

const N = 10
const BOATS = [5, 4, 3, 3, 2]

function hide() {
  for (;;) {
    const taken = new Set()
    const boats = []
    for (const long of BOATS) {
      const spots = range(N * N * 2).map(i => {
        const flat = i % 2
        const x = Math.floor(i / 2) % N
        const y = Math.floor(i / 2 / N)
        return range(long).map(step => [x + (flat ? step : 0), y + (flat ? 0 : step)])
      }).filter(boat => boat.every(([x, y]) => x < N && y < N && !taken.has(y * N + x)))
      if (!spots.length) break
      const boat = pick(spots)
      boats.push(boat.map(([x, y]) => y * N + x))
      // Boats never touch, not even at the corners
      for (const [x, y] of boat) for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) if (x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N) taken.add((y + dy) * N + x + dx)
    }
    if (boats.length === BOATS.length) return boats
  }
}

export default {
  start(stage) {
    const boats = hide()
    const shot = new Set()
    const row = 'ABCDEFGHIJ'
    const name = (x, y) => `${row[y]}${x + 1}`
    const field = board(stage.box, N, N, { label: name, className: 'sea', onPick: shoot })
    const list = el('ul', { class: 'boats' })
    stage.box.append(list)
    const show = () => list.replaceChildren(...boats.map(boat => el('li', { class: boat.every(i => shot.has(i)) ? 'gone' : '' }, ...boat.map(() => el('i')), el('span', { class: 'hide' }, `Boat of ${boat.length}${boat.every(i => shot.has(i)) ? ', sunk' : ''}`))))
    show()
    stage.say('Shoot at the water.')

    function shoot(x, y) {
      const at = y * N + x
      if (shot.has(at)) return
      shot.add(at)
      stage.score(shot.size)
      const boat = boats.find(found => found.includes(at))
      field.cells[at].className = boat ? 'hit' : 'miss'
      field.name(x, y, `${name(x, y)}, ${boat ? 'hit' : 'water'}`)
      sound(boat ? 'hit' : 'move')
      if (!boat) { stage.say(`${name(x, y)}: water.`); return }
      if (!boat.every(i => shot.has(i))) { stage.say(`${name(x, y)}: hit.`); return }
      boat.forEach(i => field.cells[i].classList.add('sunk'))
      show()
      sound('good')
      const left = boats.filter(found => !found.every(i => shot.has(i))).length
      stage.say(left ? `A boat of ${boat.length} is sunk. ${left} left.` : 'All boats are sunk.')
      if (!left) stage.end({ score: shot.size, won: true, text: `All five boats with ${shot.size} shots.` })
    }
  },
}
