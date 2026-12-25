import { board, el, range, shuffle, sound } from '../js/kit.js'

const N = 10
const MINES = 14

export default {
  start(stage) {
    let mines = null
    let time = 0
    let flagging = false
    const open = new Set()
    const flags = new Set()
    const near = i => { const x = i % N; const y = Math.floor(i / N); return range(9).map(k => [x + (k % 3) - 1, y + Math.floor(k / 3) - 1]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => b * N + a).filter(at => at !== i) }
    const around = i => near(i).filter(at => mines.has(at)).length
    const name = (x, y) => `Row ${y + 1}, column ${x + 1}`
    const field = board(stage.box, N, N, { label: name, className: 'mines', onPick: (x, y) => (flagging ? flag(x, y) : dig(y * N + x)), onMark: flag })
    const mode = el('button', { type: 'button', class: 'btn plain', onclick: () => { flagging = !flagging; mode.setAttribute('aria-pressed', flagging); mode.textContent = flagging ? 'Clicks put flags' : 'Clicks open' } }, 'Clicks open')
    mode.setAttribute('aria-pressed', 'false')
    stage.box.append(mode)
    const tell = () => stage.say(`${MINES - flags.size} mines without a flag`)
    tell()

    function draw(i) {
      const cell = field.cells[i]
      const many = open.has(i) ? around(i) : 0
      cell.className = open.has(i) ? `open n${many}` : flags.has(i) ? 'flag' : ''
      cell.textContent = open.has(i) && many ? many : ''
      cell.setAttribute('aria-label', `${name(i % N, Math.floor(i / N))}, ${open.has(i) ? (many ? `${many} mines around` : 'empty') : flags.has(i) ? 'flag' : 'closed'}`)
    }
    function flag(x, y) {
      const i = y * N + x
      if (open.has(i)) return
      if (flags.has(i)) flags.delete(i); else flags.add(i)
      sound('move')
      draw(i)
      tell()
    }
    function dig(i) {
      if (flags.has(i)) return
      if (!mines) { const safe = new Set([i, ...near(i)]); mines = new Set(shuffle(range(N * N).filter(at => !safe.has(at))).slice(0, MINES)) }
      // A click on a number with all its flags opens the rest around it
      if (open.has(i)) { if (near(i).filter(at => flags.has(at)).length === around(i)) near(i).filter(at => !flags.has(at) && !open.has(at)).forEach(dig); return }
      if (mines.has(i)) { mines.forEach(at => { field.cells[at].className = 'mine' }); sound('bad'); stage.end({ text: 'There was a mine under that one.' }); return }
      const line = [i]
      open.add(i)
      for (const at of line) if (!around(at)) for (const next of near(at)) if (!open.has(next) && !flags.has(next)) { open.add(next); line.push(next) }
      line.forEach(draw)
      sound(line.length > 5 ? 'good' : 'move')
      if (open.size === N * N - MINES) stage.end({ score: Math.round(time), won: true, text: 'The field is clear.' })
    }
    return { update(dt) { if (mines) { time += dt; stage.score(Math.round(time)) } } }
  },
}
