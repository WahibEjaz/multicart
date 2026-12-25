import { board, range, shuffle, sound } from '../js/kit.js'

const N = 8
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
// A corner is safe for good, the squares next to it give it away
const WORTH = [[120, -20, 20, 5], [-20, -40, -5, -5], [20, -5, 15, 3], [5, -5, 3, 3]]
const worth = (x, y) => WORTH[Math.min(y, 7 - y)][Math.min(x, 7 - x)]

function turned(cells, x, y, who) {
  if (cells[y * N + x]) return []
  return AROUND.flatMap(([dx, dy]) => {
    const line = []
    for (let a = x + dx, b = y + dy; a >= 0 && b >= 0 && a < N && b < N; a += dx, b += dy) {
      const found = cells[b * N + a]
      if (!found) return []
      if (found === who) return line
      line.push(b * N + a)
    }
    return []
  })
}
const moves = (cells, who) => range(N * N).map(i => [i, turned(cells, i % N, Math.floor(i / N), who)]).filter(([, line]) => line.length)

export default {
  start(stage) {
    const cells = Array(N * N).fill(0)
    ;[[27, 2], [36, 2], [28, 1], [35, 1]].forEach(([i, who]) => { cells[i] = who })
    let busy = false
    const field = board(stage.box, N, N, { label: () => '', className: 'discs flips', onPick: play })
    draw('You are blue. Choose one of the marked squares.')

    function draw(text) {
      const open = new Set(busy ? [] : moves(cells, 1).map(([i]) => i))
      field.cells.forEach((cell, i) => {
        cell.className = ['', 'you', 'they'][cells[i]] + (open.has(i) ? ' open' : '')
        cell.setAttribute('aria-label', `Row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}, ${['empty', 'yours', 'computer'][cells[i]]}${open.has(i) ? ', you can play here' : ''}`)
      })
      const [mine, theirs] = [1, 2].map(who => cells.filter(found => found === who).length)
      stage.score(mine)
      stage.say(`${text} You ${mine}, computer ${theirs}.`)
    }
    function put(i, line, who) { [i, ...line].forEach(at => { cells[at] = who }); sound('hit') }
    function play(x, y) {
      const line = turned(cells, x, y, 1)
      if (busy || !line.length) return
      put(y * N + x, line, 1)
      busy = true
      draw('The computer thinks.')
      stage.later(0.6, answer)
    }
    function answer() {
      const open = moves(cells, 2)
      if (open.length) {
        // Its own square, the discs it turns, and how few choices it leaves you
        const [best] = shuffle(open).map(([i, line]) => {
          const next = [...cells]
          ;[i, ...line].forEach(at => { next[at] = 2 })
          const left = moves(next, 1)
          return [[i, line], worth(i % N, Math.floor(i / N)) + line.length - left.length * 4 - Math.max(0, ...left.map(([at]) => worth(at % N, Math.floor(at / N))))]
        }).sort((a, b) => b[1] - a[1])
        put(...best[0], 2)
      }
      if (moves(cells, 1).length) { busy = false; draw(open.length ? 'Your turn.' : 'The computer has no move. Your turn.'); return }
      if (moves(cells, 2).length) { draw('You have no move.'); stage.later(1, answer); return }
      draw('Nobody can move.')
      const [mine, theirs] = [1, 2].map(who => cells.filter(found => found === who).length)
      stage.end({ score: mine, won: mine > theirs, text: mine > theirs ? `You win with ${mine} to ${theirs}.` : mine === theirs ? 'A draw.' : `The computer wins with ${theirs} to ${mine}.` })
    }
  },
}
