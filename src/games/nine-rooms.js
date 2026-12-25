import { board, el, range, shuffle, sound } from '../js/kit.js'

const ALL = range(9).map(i => i + 1)
const room = i => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3)
const NEAR = range(81).map(i => range(81).filter(k => k !== i && (k % 9 === i % 9 || Math.floor(k / 9) === Math.floor(i / 9) || room(k) === room(i))))
const can = (cells, i) => { const used = new Set(NEAR[i].map(k => cells[k])); return ALL.filter(number => !used.has(number)) }

// Fills the empty squares and counts the ways to do it. Stops at two.
function solve(cells, mix, found = { count: 0 }) {
  let best = -1
  let options = null
  for (const i of range(81)) if (!cells[i]) { const list = can(cells, i); if (!options || list.length < options.length) { best = i; options = list } if (!list.length) return found }
  if (best < 0) { found.count++; found.cells ??= [...cells]; return found }
  for (const number of mix ? shuffle(options) : options) { cells[best] = number; solve(cells, mix, found); cells[best] = 0; if (found.count > (mix ? 0 : 1)) break }
  return found
}

export function make(givens = 38) {
  const full = solve(Array(81).fill(0), true).cells
  const cells = [...full]
  let left = 81
  for (const i of shuffle(range(81))) {
    if (left <= givens) break
    const old = cells[i]
    cells[i] = 0
    if (solve([...cells]).count === 1) left--; else cells[i] = old
  }
  return { full, cells }
}

export default {
  start(stage) {
    const { full, cells } = make()
    const given = cells.map(Boolean)
    let time = 0
    let wrong = 0
    let chosen = null
    const name = (x, y) => `Row ${y + 1}, column ${x + 1}`
    const field = board(stage.box, 9, 9, { label: name, className: 'nine', onPick: (x, y) => { chosen = y * 9 + x; draw() } })
    field.node.addEventListener('focusin', event => { const i = field.cells.indexOf(event.target); if (i >= 0 && i !== chosen) { chosen = i; draw() } })
    const keys = el('div', { class: 'keys nine-keys' }, ...ALL.map(number => el('button', { type: 'button', onclick: () => put(number) }, String(number))))
    stage.box.append(keys)
    draw()
    stage.say('Choose a square, then a number.')

    function draw() {
      field.cells.forEach((cell, i) => {
        const same = chosen !== null && cells[i] && cells[i] === cells[chosen]
        cell.textContent = cells[i] || ''
        cell.className = `${given[i] ? 'given' : ''} ${i === chosen ? 'on' : same ? 'same' : chosen !== null && NEAR[chosen].includes(i) ? 'near' : ''} ${i % 3 === 2 && i % 9 !== 8 ? 'edge-r' : ''} ${Math.floor(i / 9) % 3 === 2 && i < 72 ? 'edge-b' : ''}`
        cell.setAttribute('aria-label', `${name(i % 9, Math.floor(i / 9))}, ${cells[i] || 'empty'}`)
      })
      ;[...keys.children].forEach((key, i) => { key.disabled = cells.filter(number => number === i + 1).length === 9 })
    }
    function put(number) {
      if (chosen === null || cells[chosen]) return
      if (full[chosen] !== number) {
        wrong++
        sound('bad')
        const cell = field.cells[chosen]
        cell.textContent = number
        cell.classList.add('wrong')
        stage.later(0.7, draw)
        if (wrong === 3) stage.end({ text: 'That was the third mistake.' })
        else stage.say(`${number} does not go there. ${3 - wrong} ${wrong === 2 ? 'mistake' : 'mistakes'} left.`)
        return
      }
      cells[chosen] = number
      sound('move')
      draw()
      const left = cells.filter(found => !found).length
      stage.say(left ? `${left} to go.` : 'Done.')
      if (!left) stage.end({ score: Math.round(time), won: true, text: 'All nine rooms are full.' })
    }
    return { update(dt) { time += dt; stage.score(Math.round(time)) }, key(name) { if (/^[1-9]$/.test(name)) put(Number(name)) } }
  },
}
