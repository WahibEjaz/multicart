import { board, range, shuffle, sound } from '../js/kit.js'

const W = 7
const H = 6
const LINES = []
for (const x of range(W)) for (const y of range(H)) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
  const line = range(4).map(i => [x + dx * i, y + dy * i])
  if (line.every(([a, b]) => a < W && b >= 0 && b < H)) LINES.push(line.map(([a, b]) => b * W + a))
}
const drop = (cells, x) => { for (let y = H - 1; y >= 0; y--) if (!cells[y * W + x]) return y * W + x; return -1 }
const winner = cells => LINES.find(line => cells[line[0]] && line.every(i => cells[i] === cells[line[0]]))

// How good the position is for the computer (2)
function value(cells) {
  let sum = 0
  for (const line of LINES) {
    let mine = 0
    let yours = 0
    for (const i of line) { if (cells[i] === 2) mine++; else if (cells[i] === 1) yours++ }
    if (!yours) sum += [0, 1, 5, 25][mine] ?? 0
    if (!mine) sum -= [0, 1, 5, 30][yours] ?? 0
  }
  return sum
}

function look(cells, depth, low, high, turn) {
  if (winner(cells)) return turn === 2 ? -10000 - depth : 10000 + depth
  if (!depth) return value(cells)
  let best = turn === 2 ? -Infinity : Infinity
  let moved = false
  for (const x of [3, 2, 4, 1, 5, 0, 6]) {
    const at = drop(cells, x)
    if (at < 0) continue
    moved = true
    cells[at] = turn
    const found = look(cells, depth - 1, low, high, 3 - turn)
    cells[at] = 0
    if (turn === 2) { best = Math.max(best, found); low = Math.max(low, best) } else { best = Math.min(best, found); high = Math.min(high, best) }
    if (low >= high) break
  }
  return moved ? best : 0
}

export default {
  start(stage) {
    let cells = Array(W * H).fill(0)
    let wins = 0
    let busy = false
    const place = (x, y) => `Column ${x + 1}, row ${y + 1}`
    const field = board(stage.box, W, H, { label: place, className: 'discs', onPick: play })
    stage.say('Your turn. Choose a column.')

    function put(at, who) {
      cells[at] = who
      field.cells[at].className = who === 1 ? 'you fall' : 'they fall'
      field.cells[at].style.setProperty('--from', Math.floor(at / W) + 1)
      field.cells[at].setAttribute('aria-label', `${place(at % W, Math.floor(at / W))}, ${who === 1 ? 'your disc' : 'computer'}`)
      sound('hit')
    }
    function check() {
      const line = winner(cells)
      if (line) {
        line.forEach(i => field.cells[i].classList.add('line'))
        busy = true
        if (cells[line[0]] === 1) {
          wins++
          stage.score(wins)
          stage.say('Four in a row. Next round, and the computer looks further ahead.')
          sound('win')
          stage.later(2, clear)
        } else stage.end({ score: wins, text: 'The computer has four in a row.' })
        return true
      }
      if (cells.every(Boolean)) { busy = true; stage.say('The board is full. Nobody wins, so you play it again.'); stage.later(2, clear); return true }
      return false
    }
    function clear() {
      cells = Array(W * H).fill(0)
      field.cells.forEach((cell, i) => { cell.className = ''; cell.setAttribute('aria-label', place(i % W, Math.floor(i / W))) })
      busy = false
      stage.say('Your turn. Choose a column.')
    }
    function play(x) {
      const at = drop(cells, x)
      if (busy || at < 0) return
      put(at, 1)
      if (check()) return
      busy = true
      stage.say('The computer thinks.')
      stage.later(0.45, () => {
        const depth = Math.min(2 + wins, 6)
        const moves = shuffle(range(W)).map(column => [column, drop(cells, column)]).filter(([, spot]) => spot >= 0).map(([, spot]) => {
          cells[spot] = 2
          const found = look(cells, depth - 1, -Infinity, Infinity, 1)
          cells[spot] = 0
          return [spot, found]
        })
        put(moves.reduce((a, b) => (b[1] > a[1] ? b : a))[0], 2)
        busy = false
        if (!check()) stage.say('Your turn.')
      })
    }
  },
}
