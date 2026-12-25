import { C, DIRS, sound } from '../js/kit.js'

// # wall, @ you, + you on a mark, $ box, * box on a mark, . mark
// A search went through every room, so each one can be solved.
const ROOMS = [
  ['#######', '##   ##', '# ##  #', '#    .#', '# $  ##', '#   @ #', '#######'],
  ['########', '#.     #', '#   # ##', '#     @#', '## $ # #', '#      #', '########'],
  ['########', '## #.  #', '#  #  ##', '# #  # #', '#    $ #', '##   $ #', '##+    #', '########'],
  ['########', '# #    #', '# .# $ #', '#      #', '#    # #', '# # ####', '#.   $@#', '########'],
  ['#########', '#    #  #', '#     $ #', '# #  #  #', '#.  # $ #', '#  .@   #', '#      ##', '#########'],
  ['#########', '##     ##', '# $ .   #', '#..    ##', '# # #   #', '# #$ $  #', '##      #', '##    @ #', '#########'],
  ['#########', '## ..   #', '#   $   #', '#  #    #', '#   #   #', '#     ###', '# #   $ #', '# . $ #@#', '#########'],
  ['##########', '# .  #   #', '###   $  #', '#.      .#', '#  #     #', '##    #  #', '# #$$    #', '#@  ##  ##', '##########'],
]
const S = 52
const FILE = 'multicart-box-room'

export default {
  size: [520, 468],
  swipe: true,
  repeat: true,
  pad: ['left', 'up', 'down', 'right'],
  start(stage) {
    let done = 0
    try { done = Math.min(ROOMS.length - 1, Number(localStorage.getItem(FILE)) || 0) } catch { /* private window */ }
    let room, me, boxes, steps, back

    function enter() {
      room = ROOMS[done].map(row => [...row])
      boxes = []
      steps = 0
      back = []
      room.forEach((row, y) => row.forEach((sign, x) => { if ('@+'.includes(sign)) me = [x, y]; if ('$*'.includes(sign)) boxes.push([x, y]) }))
      stage.score(done)
      tell()
    }
    const tell = () => stage.say(`Room ${done + 1} of ${ROOMS.length}, ${steps} steps. Z takes one back, R starts again.`)
    const mark = ([x, y]) => '.+*'.includes(room[y][x])
    const boxAt = ([x, y]) => boxes.find(([a, b]) => a === x && b === y)
    const free = at => room[at[1]][at[0]] !== '#' && !boxAt(at)
    const undo = () => { const last = back.pop(); if (last) { [me, boxes] = last; steps--; sound('move'); tell() } }
    enter()
    return {
      key(name) {
        if (name === 'z' || name === 'Backspace') { undo(); return }
        if (name === 'r') { enter(); return }
        const way = DIRS[name]
        if (!way) return
        const to = [me[0] + way[0], me[1] + way[1]]
        const box = boxAt(to)
        const behind = [to[0] + way[0], to[1] + way[1]]
        if (room[to[1]][to[0]] === '#' || (box && !free(behind))) return
        back.push([me, boxes.map(one => [...one])])
        if (box) { [box[0], box[1]] = behind; sound(mark(behind) ? 'good' : 'hit') }
        me = to
        steps++
        tell()
        if (!boxes.every(mark)) return
        done++
        stage.score(done)
        sound('win')
        try { localStorage.setItem(FILE, done % ROOMS.length) } catch { /* private window */ }
        if (done === ROOMS.length) { stage.end({ score: done, won: true, text: 'Every box is where it belongs.' }); return }
        stage.keep(done)
        stage.later(0.6, enter)
      },
      tap(x, y) { if (y < 40 && x > 400) { if (x < 460) undo(); else enter() } },
      draw(p) {
        p.box(0, 0, 520, 468, '#23304f')
        const dx = (520 - room[0].length * S) / 2
        const dy = Math.max(0, (468 - room.length * S) / 2)
        room.forEach((row, y) => row.forEach((sign, x) => {
          const a = dx + x * S
          const b = dy + y * S
          if (sign === '#') { p.box(a, b, S, S, '#4d5f8f'); p.box(a, b + S - 9, S, 9, '#3c4c78') } else { p.box(a, b, S, S, (x + y) % 2 ? '#e9ddc4' : '#e2d4b8'); if (mark([x, y])) p.ring(a + S / 2, b + S / 2, 12, C.red, 4) }
        }))
        for (const box of boxes) { const a = dx + box[0] * S; const b = dy + box[1] * S; const home = mark(box); p.box(a + 5, b + 5, S - 10, S - 10, home ? '#2c9c62' : '#8c5834', 6); p.box(a + 10, b + 10, S - 20, S - 20, home ? C.green : C.brown, 3); p.line([[a + 14, b + 14], [a + S - 14, b + S - 14]], home ? '#2c9c62' : '#8c5834', 4) }
        const a = dx + me[0] * S + S / 2
        const b = dy + me[1] * S + S / 2
        p.dot(a, b, 18, C.blue); p.dot(a - 6, b - 3, 3, C.paper); p.dot(a + 6, b - 3, 3, C.paper); p.line([[a - 6, b + 7], [a, b + 9], [a + 6, b + 7]], C.paper, 2.5)
        p.box(404, 8, 50, 28, C.ink, 7); p.text('Back', 429, 23, 14); p.box(460, 8, 54, 28, C.ink, 7); p.text('Again', 487, 23, 14)
      },
    }
  },
}
