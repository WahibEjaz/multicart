import { C, DIRS, rand, sound } from '../js/kit.js'

const N = 18
const S = 28

export default {
  size: [N * S, N * S],
  swipe: true,
  pad: ['left', 'up', 'down', 'right'],
  start(stage) {
    let noodle = [[6, 9], [5, 9], [4, 9]]
    let way = [1, 0]
    let turns = []
    let bites = 0
    let clock = 0
    let extra = null
    const free = () => { for (;;) { const at = [rand(N), rand(N)]; if (!noodle.some(part => part.join() === at.join())) return at } }
    let food = free()
    stage.say('Swipe or press an arrow key.')
    return {
      key(name) {
        const next = DIRS[name]
        const from = turns.at(-1) ?? way
        if (next && turns.length < 3 && next.join() !== from.join() && !(next[0] === -from[0] && next[1] === -from[1])) turns.push(next)
      },
      update(dt) {
        clock += dt
        if (extra && (extra.left -= dt) < 0) extra = null
        const pace = Math.max(0.065, 0.15 - bites * 0.0024)
        if (clock < pace) return
        clock = 0
        way = turns.shift() ?? way
        const head = [noodle[0][0] + way[0], noodle[0][1] + way[1]]
        const out = head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N
        if (out || noodle.slice(0, -1).some(part => part.join() === head.join())) { stage.end({ score: bites, text: out ? 'You ran into the edge.' : 'You bit yourself.' }); return }
        noodle.unshift(head)
        const bonus = extra && head.join() === extra.at.join()
        if (bonus) { bites += 3; extra = null; sound('win') }
        if (head.join() === food.join()) { bites++; food = free(); sound('good'); if (bites % 6 === 0) extra = { at: free(), left: 6 } } else if (!bonus) noodle.pop()
        stage.score(bites)
        stage.say(extra ? 'The green one counts for three, but not for long.' : `Length ${noodle.length}`)
      },
      draw(p) {
        p.box(0, 0, N * S, N * S, '#1a2140')
        for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if ((x + y) % 2) p.box(x * S, y * S, S, S, '#1e2649')
        const mid = ([x, y]) => [x * S + S / 2, y * S + S / 2]
        p.dot(...mid(food), 10, C.red); p.dot(mid(food)[0] - 3, mid(food)[1] - 3, 3, '#ff9d8e')
        if (extra) { p.dot(...mid(extra.at), 11, C.green); p.ring(...mid(extra.at), 13, C.paper, 2 * (extra.left / 6)) }
        p.line(noodle.map(mid), '#d99b10', 23); p.line(noodle.map(mid), C.yellow, 17)
        const [x, y] = mid(noodle[0])
        const side = [-way[1], way[0]]
        for (const s of [-1, 1]) { p.dot(x + way[0] * 4 + side[0] * 5 * s, y + way[1] * 4 + side[1] * 5 * s, 3.4, C.paper); p.dot(x + way[0] * 5 + side[0] * 5 * s, y + way[1] * 5 + side[1] * 5 * s, 1.7, C.ink) }
      },
    }
  },
}
