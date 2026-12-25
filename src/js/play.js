// Runs one game: loads it, passes on the keys and the pointer, and keeps the score.
//
// A game is a module with a start(stage) function. It gives back what it needs of:
//   update(seconds)   called for every frame while the game runs
//   draw(pen)         called after update
//   key(name)         left, right, up, down, fire or another single key
//   tap(x, y)         a click or touch on the canvas
//   stop()            called when the game is closed
import { byId, count } from '../list.js'
import { el, isMuted, mute, pen, sound } from './kit.js'
import { bestOf, saveScore, watchTop } from './scores.js'

const root = document.querySelector('[data-game]')
const info = byId[root.dataset.game]
const box = root.querySelector('[data-stage]')
const cover = root.querySelector('[data-cover]')
const scoreText = root.querySelector('[data-score]')
const bestText = root.querySelector('[data-best]')
const status = root.querySelector('[data-status]')
const pauseButton = root.querySelector('[data-pause]')
const muteButton = root.querySelector('[data-mute]')

const NAMES = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', ' ': 'fire', Enter: 'fire' }
box.tabIndex = -1
let module, running, paused = false, over = true, frame = 0, last = 0, timers = []

function showBest() { const best = bestOf(info); bestText.textContent = best === null ? 'None yet' : count(best, info.unit) }
showBest()

function start() {
  stop()
  over = false
  paused = false
  cover.hidden = true
  box.replaceChildren()
  status.textContent = ''
  scoreText.textContent = count(0, info.unit)
  pauseButton.disabled = false
  pauseButton.textContent = 'Pause'
  const game = module.default
  const [width, height] = game.size ?? [0, 0]
  let g, tools
  const stage = {
    box, width, height, held: new Set(), pointer: null,
    score(value) { scoreText.textContent = count(value, info.unit) },
    say(text) { status.textContent = text },
    // Saves a score without ending the game
    keep(value) { saveScore(info, value); showBest() },
    // Like setTimeout, but it stops with the game and waits while the game is paused
    later(seconds, action) { timers.push({ left: seconds, action }) },
    // score null: the game was lost and there is no result to keep
    end({ score = null, won = false, text }) { finish(score, won, text) },
  }
  if (width) {
    const canvas = el('canvas', { tabIndex: 0 })
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', `${info.name}. ${info.how}`)
    canvas.style.aspectRatio = `${width} / ${height}`
    canvas.style.setProperty('--ratio', width / height)
    const sharp = Math.min(2, devicePixelRatio || 1) * (width < 500 ? 1.5 : 1)
    canvas.width = width * sharp
    canvas.height = height * sharp
    g = canvas.getContext('2d')
    g.scale(sharp, sharp)
    tools = pen(g)
    const spot = event => { const area = canvas.getBoundingClientRect(); return { x: ((event.clientX - area.left) / area.width) * width, y: ((event.clientY - area.top) / area.height) * height } }
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault()
      canvas.focus({ preventScroll: true })
      stage.pointer = { ...spot(event), down: true }
      stage.from = { x: event.clientX, y: event.clientY }
      if (!paused && !over) running.tap?.(stage.pointer.x, stage.pointer.y)
    })
    canvas.addEventListener('pointermove', event => { stage.pointer = { ...spot(event), down: stage.pointer?.down ?? false } })
    const up = event => {
      if (stage.pointer) stage.pointer.down = false
      if (!game.swipe || !stage.from || over || paused) return
      const x = event.clientX - stage.from.x
      const y = event.clientY - stage.from.y
      stage.from = null
      if (Math.max(Math.abs(x), Math.abs(y)) > 24) running.key?.(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up')
    }
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', () => { stage.from = null; if (stage.pointer) stage.pointer.down = false })
    box.append(canvas)
    canvas.focus({ preventScroll: true })
  } else if (game.swipe) {
    let from
    box.onpointerdown = event => { from = [event.clientX, event.clientY] }
    box.onpointerup = event => {
      if (!from || over || paused) return
      const x = event.clientX - from[0]
      const y = event.clientY - from[1]
      from = null
      if (Math.max(Math.abs(x), Math.abs(y)) > 24) running.key?.(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up')
    }
  }
  if (game.pad) box.append(pad(game.pad, stage))
  running = game.start(stage) ?? {}
  running.stage = stage
  running.draw && tools && running.draw(tools)
  if (!width) (game.typing ? box : box.querySelector('button, input') ?? box).focus({ preventScroll: true })
  last = performance.now()
  const step = now => {
    frame = requestAnimationFrame(step)
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    if (paused) return
    if (!over) {
      for (const timer of [...timers]) { timer.left -= seconds; if (timer.left <= 0) { timers.splice(timers.indexOf(timer), 1); timer.action() } }
      if (!over) running.update?.(seconds)
    }
    if (tools) running.draw?.(tools)
  }
  frame = requestAnimationFrame(step)
}

function stop() {
  cancelAnimationFrame(frame)
  timers = []
  running?.stop?.()
  running = null
  box.onpointerdown = box.onpointerup = null
}

// Buttons for phones. They act like keys that are held down.
function pad(keys, stage) {
  const SIGNS = { left: '\u2190', right: '\u2192', up: '\u2191', down: '\u2193', fire: 'Fire' }
  return el('div', { class: `pad ${keys.includes('up') && keys.includes('down') ? 'cross' : ''}` }, ...keys.map(name => {
    const button = el('button', { type: 'button', class: name }, SIGNS[name])
    button.setAttribute('aria-label', { left: 'Left', right: 'Right', up: 'Up', down: 'Down', fire: 'Fire' }[name])
    button.addEventListener('pointerdown', event => { event.preventDefault(); button.setPointerCapture(event.pointerId); stage.held.add(name); if (!paused && !over) running.key?.(name) })
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(end, () => stage.held.delete(name))
    button.addEventListener('contextmenu', event => event.preventDefault())
    return button
  }))
}

function finish(score, won, text) {
  if (over) return
  over = true
  timers = []
  pauseButton.disabled = true
  sound(won ? 'win' : 'end')
  const record = score !== null && saveScore(info, score)
  showBest()
  setTimeout(() => {
    if (!over) return
    cover.replaceChildren(el('div', { class: 'sheet' },
      el('h2', {}, record ? 'New best' : won ? 'Well played' : 'Game over'),
      el('p', { class: 'big' }, score === null ? '' : count(score, info.unit)),
      el('p', {}, text),
      el('button', { type: 'button', class: 'btn', onclick: start }, 'Play again')))
    cover.hidden = false
    cover.querySelector('button').focus()
  }, 550)
}

function pause(on = !paused) {
  if (over) return
  paused = on
  running?.stage.held.clear()
  pauseButton.textContent = paused ? 'Go on' : 'Pause'
  if (paused) {
    cover.replaceChildren(el('div', { class: 'sheet' }, el('h2', {}, 'Paused'), el('p', {}, info.how), el('button', { type: 'button', class: 'btn', onclick: () => pause(false) }, 'Go on'), el('button', { type: 'button', class: 'btn plain', onclick: start }, 'Start again')))
    cover.hidden = false
    cover.querySelector('button').focus()
  } else { cover.hidden = true; last = performance.now(); ((module.default.typing && box) || box.querySelector('canvas') || box.querySelector('button, input') || box).focus({ preventScroll: true }) }
}

addEventListener('keydown', event => {
  if (over || event.ctrlKey || event.metaKey || event.altKey) return
  const typing = event.target.matches?.('input, select, textarea')
  if (event.key === 'Escape' || (event.key.toLowerCase() === 'p' && !typing && info.id !== 'secret-letter')) { event.preventDefault(); pause(); return }
  if (paused || typing) return
  const single = event.key.length === 1 ? event.key.toLowerCase() : event.key
  // In "Secret Letter" and other typing games the letters are letters
  const name = module.default.letters ? NAMES[event.key.startsWith('Arrow') ? event.key : ''] ?? single : NAMES[single] ?? single
  const onButton = event.target.matches?.('button') && (event.key === 'Enter' || event.key === ' ')
  if (onButton || !(running?.key || module.default.size)) return
  if (['left', 'right', 'up', 'down', 'fire'].includes(name)) event.preventDefault()
  if (!event.repeat || module.default.repeat) running.key?.(name)
  running?.stage.held.add(name)
})
addEventListener('keyup', event => { const single = event.key.length === 1 ? event.key.toLowerCase() : event.key; running?.stage.held.delete(NAMES[single] ?? single) })
addEventListener('blur', () => { if (!over && !paused && module?.default.size) pause(true) })
document.addEventListener('visibilitychange', () => { if (document.hidden && !over) pause(true) })

pauseButton.addEventListener('click', () => pause())
root.querySelector('[data-again]').addEventListener('click', start)
const showMute = () => { muteButton.textContent = isMuted() ? 'Turn sound on' : 'Turn sound off' }
muteButton.addEventListener('click', () => { mute(!isMuted()); showMute() })
showMute()

root.querySelector('[data-start]').disabled = true
import(`../games/${info.id}.js`).then(loaded => {
  module = loaded
  const button = root.querySelector('[data-start]')
  button.disabled = false
  button.addEventListener('click', start)
}).catch(() => { root.querySelector('[data-start]').textContent = 'This game did not load. Try again later.' })

watchTop(info, root.querySelector('[data-top]'))

export const test = { finish }
