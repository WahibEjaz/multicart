import { el, pick, range, sound } from '../js/kit.js'

const N = 5

export default {
  start(stage) {
    // Fences: a = lying (row 0 to N), b = standing (column 0 to N)
    const built = new Map()
    const owner = Array(N * N).fill(0)
    const sides = i => { const x = i % N; const y = Math.floor(i / N); return [`a${x},${y}`, `a${x},${y + 1}`, `b${x},${y}`, `b${x + 1},${y}`] }
    const all = [...new Set(range(N * N).flatMap(sides))]
    const fields = Object.fromEntries(all.map(id => [id, range(N * N).filter(i => sides(i).includes(id))]))
    const count = i => sides(i).filter(id => built.has(id)).length
    let busy = false

    const grid = el('div', { class: 'fences', style: `--n:${N}` })
    const cells = range(N * N).map(i => el('div', { class: 'field', style: `grid-area:${Math.floor(i / N) * 2 + 2}/${(i % N) * 2 + 2}` }))
    const buttons = Object.fromEntries(all.map(id => {
      const [x, y] = id.slice(1).split(',').map(Number)
      const lying = id[0] === 'a'
      const button = el('button', { type: 'button', class: lying ? 'lying' : 'standing', style: lying ? `grid-area:${y * 2 + 1}/${x * 2 + 2}` : `grid-area:${y * 2 + 2}/${x * 2 + 1}`, onclick: () => play(id) })
      button.setAttribute('aria-label', lying ? `Fence above row ${y + 1}, column ${x + 1}` : `Fence left of column ${x + 1}, row ${y + 1}`)
      return [id, button]
    }))
    grid.append(...cells, ...Object.values(buttons))
    for (const x of range(N + 1)) for (const y of range(N + 1)) grid.append(el('i', { style: `grid-area:${y * 2 + 1}/${x * 2 + 1}` }))
    stage.box.append(grid)
    stage.say('You start. Build a fence.')

    function build(id, who) {
      built.set(id, who)
      buttons[id].disabled = true
      buttons[id].classList.add(who === 1 ? 'you' : 'they')
      const closed = fields[id].filter(i => count(i) === 4)
      closed.forEach(i => { owner[i] = who; cells[i].classList.add(who === 1 ? 'you' : 'they') })
      sound(closed.length ? 'good' : 'hit')
      stage.score(owner.filter(found => found === 1).length)
      return closed.length
    }
    const done = () => {
      if (built.size < all.length) return false
      const [mine, theirs] = [1, 2].map(who => owner.filter(found => found === who).length)
      stage.end({ score: mine, won: mine > theirs, text: `You have ${mine} fields, the computer has ${theirs}.` })
      return true
    }
    function play(id) {
      if (busy || built.has(id)) return
      const again = build(id, 1)
      if (done()) return
      if (again) { stage.say('You got it. Go again.'); return }
      busy = true
      stage.say('The computer builds.')
      stage.later(0.55, answer)
    }
    // How many fields the other side can close, one after another, once this fence stands
    function gives(id) {
      const extra = new Set([id])
      let total = 0
      for (;;) {
        const open = range(N * N).find(i => !owner[i] && sides(i).filter(side => built.has(side) || extra.has(side)).length === 3)
        if (open === undefined) return total
        const last = sides(open).find(side => !built.has(side) && !extra.has(side))
        extra.add(last)
        total += fields[last].filter(i => sides(i).every(side => built.has(side) || extra.has(side))).length
      }
    }
    function answer() {
      const free = all.filter(id => !built.has(id))
      const closes = free.filter(id => fields[id].some(i => count(i) === 3))
      const safe = free.filter(id => fields[id].every(i => count(i) < 2))
      const least = free.map(id => [id, gives(id)]).sort((a, b) => a[1] - b[1])
      const id = closes.length ? closes[0] : safe.length ? pick(safe) : least[0][0]
      const again = build(id, 2)
      if (done()) return
      if (again) { stage.later(0.4, answer); return }
      busy = false
      stage.say('Your turn.')
    }
  },
}
