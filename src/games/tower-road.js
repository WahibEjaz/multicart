import { C, el, range, sound } from '../js/kit.js'

const S = 40
const ROAD = [[-1, 2], [3, 2], [3, 6], [7, 6], [7, 1], [11, 1], [11, 8], [14, 8], [14, 4], [16, 4]]
const TOWERS = {
  arrow: { name: 'Arrows', price: 50, reach: 105, every: 0.55, hurt: 9, color: C.yellow },
  cannon: { name: 'Cannon', price: 100, reach: 90, every: 1.5, hurt: 26, splash: 48, color: C.red },
  frost: { name: 'Frost', price: 80, reach: 88, every: 0.9, hurt: 4, slow: 1.6, color: C.sky },
}
const onRoad = new Set()
ROAD.slice(1).forEach(([x, y], i) => { const [a, b] = ROAD[i]; for (let u = Math.min(a, x); u <= Math.max(a, x); u++) for (let v = Math.min(b, y); v <= Math.max(b, y); v++) onRoad.add(`${u},${v}`) })
const middle = ([x, y]) => [x * S + S / 2, y * S + S / 2]

export default {
  size: [640, 400],
  start(stage) {
    let money = 170
    let lives = 20
    let wave = 0
    let kind = 'arrow'
    let queue = []
    let next = 0
    let resting = 4
    const towers = []
    let enemies = []
    let shots = []
    const bar = el('div', { class: 'tools' }, ...Object.entries(TOWERS).map(([id, { name, price }]) => { const button = el('button', { type: 'button', onclick: () => choose(id) }, `${name} ${price}`); button.dataset.id = id; return button }))
    stage.box.append(bar)
    choose('arrow')

    function choose(id) { kind = id; for (const button of bar.children) button.setAttribute('aria-pressed', button.dataset.id === id) }
    const tell = () => stage.say(`${money} coins, ${lives} lives${queue.length || enemies.length ? `, wave ${wave}` : `, wave ${wave + 1} comes soon`}`)
    function send() {
      wave++
      const strong = 22 * 1.2 ** (wave - 1)
      queue = range(6 + Math.floor(wave * 1.6)).map(i => (wave % 5 === 0 && i === 0 ? { life: strong * 9, speed: 30, big: true, pays: 40 } : wave > 2 && i % 4 === 3 ? { life: strong * 0.6, speed: 92, pays: 7, quick: true } : { life: strong, speed: 54, pays: 8 }))
      next = 0
    }
    return {
      tap(x, y) {
        const cell = [Math.floor(x / S), Math.floor(y / S)]
        const { price, name } = TOWERS[kind]
        if (onRoad.has(cell.join())) return
        if (towers.some(tower => tower.cell.join() === cell.join())) return
        if (money < price) { stage.say(`${name} costs ${price}. You have ${money}.`); return }
        money -= price
        towers.push({ ...TOWERS[kind], cell, at: middle(cell), wait: 0 })
        sound('hit')
        tell()
      },
      key(name) { const id = Object.keys(TOWERS)[Number(name) - 1]; if (id) choose(id) },
      update(dt) {
        if (!queue.length && !enemies.length) { resting -= dt; if (resting <= 0) { if (wave) { stage.score(wave); money += 20 + wave * 3 } send(); resting = 3 } }
        next -= dt
        if (queue.length && next <= 0) { const { life, ...more } = queue.shift(); enemies.push({ ...more, life, full: life, at: middle(ROAD[0]), to: 1, cold: 0, gone: 0 }); next = more.quick ? 0.4 : 0.75 }
        for (const enemy of enemies) {
          enemy.cold = Math.max(0, enemy.cold - dt)
          let step = enemy.speed * (enemy.cold ? 0.45 : 1) * dt
          enemy.gone += step
          while (step > 0 && enemy.to < ROAD.length) {
            const [tx, ty] = middle(ROAD[enemy.to])
            const [x, y] = enemy.at
            const far = Math.hypot(tx - x, ty - y)
            if (far <= step) { enemy.at = [tx, ty]; enemy.to++; step -= far } else { enemy.at = [x + ((tx - x) / far) * step, y + ((ty - y) / far) * step]; step = 0 }
          }
          if (enemy.to >= ROAD.length) { enemy.life = 0; enemy.through = true; lives -= enemy.big ? 5 : 1; sound('bad') }
        }
        for (const tower of towers) {
          tower.wait -= dt
          if (tower.wait > 0) continue
          const target = enemies.filter(enemy => enemy.life > 0 && Math.hypot(enemy.at[0] - tower.at[0], enemy.at[1] - tower.at[1]) < tower.reach).sort((a, b) => b.gone - a.gone)[0]
          if (!target) continue
          tower.wait = tower.every
          shots.push({ from: tower.at, to: [...target.at], age: 0, color: tower.color, splash: tower.splash })
          for (const enemy of tower.splash ? enemies.filter(other => Math.hypot(other.at[0] - target.at[0], other.at[1] - target.at[1]) < tower.splash) : [target]) {
            enemy.life -= tower.hurt
            if (tower.slow) enemy.cold = tower.slow
          }
        }
        for (const enemy of enemies) if (enemy.life <= 0 && !enemy.through) { money += enemy.pays; sound('move') }
        enemies = enemies.filter(enemy => enemy.life > 0)
        shots = shots.filter(shot => (shot.age += dt) < 0.14)
        tell()
        if (lives <= 0) stage.end({ score: wave - 1, text: `Too many came through in wave ${wave}.` })
      },
      draw(p) {
        p.box(0, 0, 640, 400, '#2c7a4f')
        for (const x of range(16)) for (const y of range(10)) if ((x + y) % 2 && !onRoad.has(`${x},${y}`)) p.box(x * S, y * S, S, S, '#2a744b')
        p.line(ROAD.map(middle), '#e6c58c', 34)
        if (stage.pointer && !onRoad.has(`${Math.floor(stage.pointer.x / S)},${Math.floor(stage.pointer.y / S)}`)) {
          const [x, y] = middle([Math.floor(stage.pointer.x / S), Math.floor(stage.pointer.y / S)])
          p.dot(x, y, TOWERS[kind].reach, 'rgb(255 255 255 / 0.12)')
          p.ring(x, y, 17, money >= TOWERS[kind].price ? C.paper : C.red, 2)
        }
        for (const { at: [x, y], color } of towers) { p.box(x - 16, y - 16, 32, 32, C.ink, 8); p.dot(x, y, 9, color) }
        for (const { at: [x, y], life, full, cold, big, quick } of enemies) {
          const r = big ? 17 : quick ? 8 : 11
          p.dot(x, y, r, cold ? C.sky : big ? '#7a2fd0' : quick ? C.yellow : C.red)
          p.dot(x - r * 0.3, y - r * 0.2, r * 0.2, C.ink)
          p.dot(x + r * 0.3, y - r * 0.2, r * 0.2, C.ink)
          p.box(x - r, y - r - 7, r * 2, 4, C.ink)
          p.box(x - r, y - r - 7, r * 2 * (life / full), 4, C.paper)
        }
        for (const { from, to, color, splash } of shots) { p.line([from, to], color, 3); if (splash) p.ring(...to, splash * 0.7, color, 3) }
      },
    }
  },
}
