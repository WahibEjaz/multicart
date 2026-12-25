import { C, DIRS, pick, rand, range, shuffle, sound } from '../js/kit.js'

const W = 15
const H = 11
const S = 40

// A maze with some walls taken out, so there is more than one way
function dig(depth) {
  const open = Array.from({ length: H }, () => Array(W).fill(false))
  const walk = (x, y) => {
    open[y][x] = true
    for (const [dx, dy] of shuffle(Object.values(DIRS))) {
      const a = x + dx * 2
      const b = y + dy * 2
      if (a > 0 && b > 0 && a < W - 1 && b < H - 1 && !open[b][a]) { open[y + dy][x + dx] = true; walk(a, b) }
    }
  }
  walk(1, 1)
  for (const _ of range(14)) { const x = 1 + rand(W - 2); const y = 1 + rand(H - 2); if ((x + y) % 2) open[y][x] = true }
  const far = (from) => {
    const seen = new Map([[from.join(), 0]])
    const line = [from]
    for (const [x, y] of line) for (const [dx, dy] of Object.values(DIRS)) { const next = [x + dx, y + dy]; if (open[next[1]]?.[next[0]] && !seen.has(next.join())) { seen.set(next.join(), seen.get([x, y].join()) + 1); line.push(next) } }
    return line.map(spot => [spot, seen.get(spot.join())])
  }
  const start = [1, 1]
  const spots = far(start)
  const key = spots.at(-1)[0]
  const door = far(key).at(-1)[0]
  const free = shuffle(spots.filter(([spot, steps]) => steps > 4 && spot.join() !== key.join() && spot.join() !== door.join()).map(([spot]) => spot))
  return { open, key, door, coins: free.splice(0, 5 + depth), hearts: free.splice(0, 1), bats: free.splice(0, 2 + Math.floor(depth * 0.9)).map(at => ({ at })) }
}

export default {
  size: [W * S, H * S],
  swipe: true,
  repeat: true,
  pad: ['left', 'up', 'down', 'right'],
  start(stage) {
    let depth = 1
    let coins = 0
    let life = 3
    let safe = 0
    let me = [1, 1]
    let has = false
    let cave = dig(depth)
    let seen = new Set()
    let flash = 0
    const same = (a, b) => a[0] === b[0] && a[1] === b[1]
    const reach = () => 3.2
    const near = ([x, y]) => Math.hypot(x - me[0], y - me[1])
    const look = () => { for (const y of range(H)) for (const x of range(W)) if (near([x, y]) <= reach()) seen.add(`${x},${y}`) }
    const tell = text => stage.say(`${text} Cave ${depth}, ${life} ${life === 1 ? 'heart' : 'hearts'}${has ? ', you have the key' : ''}.`)
    look()
    tell('Find the key.')

    function hurt() {
      if (safe) return
      life--
      safe = 3
      flash = 0.3
      sound('bad')
      if (life) tell('A bat bit you.')
      else stage.end({ score: coins, text: `The bats got you in cave ${depth}.` })
    }
    return {
      key(name) {
        const step = DIRS[name]
        if (!step) return
        const next = [me[0] + step[0], me[1] + step[1]]
        if (!cave.open[next[1]][next[0]]) return
        me = next
        safe = Math.max(0, safe - 1)
        look()
        const coin = cave.coins.findIndex(at => same(at, me))
        if (coin >= 0) { cave.coins.splice(coin, 1); coins++; stage.score(coins); sound('good'); tell('A coin.') }
        const heart = cave.hearts.findIndex(at => same(at, me))
        if (heart >= 0) { cave.hearts.splice(heart, 1); life = Math.min(5, life + 1); sound('good'); tell('A heart.') }
        if (!has && same(me, cave.key)) { has = true; sound('win'); tell('Now find the door.') }
        if (has && same(me, cave.door)) {
          depth++
          coins += 3
          stage.score(coins)
          sound('win')
          cave = dig(depth); me = [1, 1]; has = false; seen = new Set(); look()
          tell('Three coins for the door.')
          return
        }
        if (cave.bats.some(({ at }) => same(at, me))) { hurt(); return }
        for (const bat of cave.bats) {
          const ways = Object.values(DIRS).map(([dx, dy]) => [bat.at[0] + dx, bat.at[1] + dy]).filter(([x, y]) => cave.open[y]?.[x])
          // A bat that is close flies at you two times out of three
          const best = [...ways].sort((a, b) => near(a) - near(b))[0]
          const to = near(bat.at) < 5 && Math.random() < 0.66 ? best : Math.random() < 0.8 ? pick(ways) : bat.at
          if (!cave.bats.some(other => other !== bat && same(other.at, to))) bat.at = to
        }
        if (cave.bats.some(({ at }) => same(at, me))) hurt()
      },
      update(dt) { flash = Math.max(0, flash - dt) },
      draw(p) {
        p.box(0, 0, W * S, H * S, '#0d0f1a')
        for (const y of range(H)) for (const x of range(W)) {
          if (!seen.has(`${x},${y}`)) continue
          const lit = near([x, y]) <= reach()
          p.box(x * S, y * S, S, S, cave.open[y][x] ? (lit ? '#6b5a4a' : '#2f2a2b') : lit ? '#3b3f5e' : '#1b1d2d')
          if (!cave.open[y][x] && lit) p.box(x * S, y * S + S - 7, S, 7, '#2b2e47')
        }
        const show = at => near(at) <= reach()
        const center = ([x, y]) => [x * S + S / 2, y * S + S / 2]
        for (const at of cave.coins) if (show(at)) { p.dot(...center(at), 8, C.yellow); p.dot(...center(at), 4, '#d99b10') }
        for (const at of cave.hearts) if (show(at)) { const [x, y] = center(at); p.dot(x - 5, y - 3, 6.5, C.red); p.dot(x + 5, y - 3, 6.5, C.red); p.shape([[x - 11, y], [x + 11, y], [x, y + 12]], C.red) }
        if (seen.has(cave.door.join())) { const [x, y] = center(cave.door); p.box(x - 13, y - 17, 26, 34, has ? C.green : C.brown, 5); p.dot(x + 6, y + 1, 3, C.ink) }
        if (!has && show(cave.key)) { const [x, y] = center(cave.key); p.ring(x - 6, y, 6, C.yellow, 4); p.line([[x, y], [x + 13, y], [x + 13, y + 6]], C.yellow, 4) }
        for (const { at } of cave.bats) if (show(at)) { const [x, y] = center(at); p.shape([[x - 17, y - 9], [x, y - 2], [x + 17, y - 9], [x + 9, y + 7], [x, y + 3], [x - 9, y + 7]], '#c08bff'); p.dot(x, y, 6, '#c08bff'); p.dot(x - 2.5, y - 1, 1.6, C.ink); p.dot(x + 2.5, y - 1, 1.6, C.ink) }
        const [x, y] = center(me)
        const g = p.g
        const glow = g.createRadialGradient(x, y, 8, x, y, S * 3.4)
        glow.addColorStop(0, 'rgb(255 210 120 / 0.32)'); glow.addColorStop(1, 'rgb(255 210 120 / 0)')
        g.fillStyle = glow; g.fillRect(0, 0, W * S, H * S)
        p.dot(x, y, 13, safe && Math.floor(performance.now() / 120) % 2 ? C.mist : C.sky)
        p.dot(x - 4, y - 2, 2, C.ink); p.dot(x + 4, y - 2, 2, C.ink); p.dot(x + 13, y + 5, 4.5, C.yellow)
        if (flash) p.box(0, 0, W * S, H * S, 'rgb(255 91 69 / 0.28)')
      },
    }
  },
}
