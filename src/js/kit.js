// Small tools that many games share
export const C = { ink: '#12141f', night: '#1c2033', slate: '#39405c', mist: '#aab2cc', paper: '#f7f8fc', red: '#ff5b45', yellow: '#ffc933', green: '#37c07a', blue: '#4b7bff', sky: '#8fd0ff', brown: '#a9714a' }

export const rand = below => Math.floor(Math.random() * below)
export const pick = list => list[rand(list.length)]
export const shuffle = list => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) { const j = rand(i + 1); [copy[i], copy[j]] = [copy[j], copy[i]] }
  return copy
}
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
export const range = count => Array.from({ length: count }, (_, i) => i)
export const wait = ms => new Promise(done => setTimeout(done, ms))
export const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(props)) {
    if (name === 'class') node.className = value
    else if (name === 'style') node.style.cssText = value // a style attribute is refused by the Content-Security-Policy
    else if (name.startsWith('on')) node.addEventListener(name.slice(2), value)
    else if (name in node) node[name] = value
    else node.setAttribute(name, value)
  }
  node.append(...children)
  return node
}

// A field of buttons. The arrow keys move between them, so every board game works without a mouse.
export function board(box, cols, rows, { label, onPick, onMark, className = '' }) {
  const node = el('div', { class: `board ${className}`, style: `--cols:${cols};--rows:${rows}` })
  const cells = range(cols * rows).map(i => {
    const x = i % cols
    const y = Math.floor(i / cols)
    const cell = el('button', { type: 'button', tabIndex: i ? -1 : 0, onclick: () => { if (cell.held) { cell.held = false; return } onPick(x, y, cell) } })
    cell.setAttribute('aria-label', label(x, y))
    if (onMark) {
      let timer
      cell.addEventListener('contextmenu', event => { event.preventDefault(); if (!cell.held) onMark(x, y) })
      cell.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') timer = setTimeout(() => { cell.held = true; onMark(x, y) }, 420) })
      for (const end of ['pointerup', 'pointerleave', 'pointercancel']) cell.addEventListener(end, () => clearTimeout(timer))
    }
    return cell
  })
  node.addEventListener('keydown', event => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    const at = cells.indexOf(document.activeElement)
    if (at < 0) return
    if (onMark && event.key.toLowerCase() === 'f') { onMark(at % cols, Math.floor(at / cols)); return }
    if (!step) return
    event.preventDefault()
    const next = cells[clamp(at % cols + step[0], 0, cols - 1) + clamp(Math.floor(at / cols) + step[1], 0, rows - 1) * cols]
    cells[at].tabIndex = -1
    next.tabIndex = 0
    next.focus()
  })
  node.append(...cells)
  box.append(node)
  return { node, cells, at: (x, y) => cells[y * cols + x], name: (x, y, text) => cells[y * cols + x].setAttribute('aria-label', text) }
}

/* ---- Sound: short beeps, no files ---- */

let audio
let muted = false
try { muted = localStorage.getItem('multicart-mute') === 'yes' } catch { /* private window */ }
export const isMuted = () => muted
export function mute(on) { muted = on; try { localStorage.setItem('multicart-mute', on ? 'yes' : 'no') } catch { /* private window */ } }

const SOUNDS = { good: [[520, 0.07], [780, 0.1]], bad: [[200, 0.16]], move: [[330, 0.035]], hit: [[150, 0.07]], win: [[520, 0.09], [660, 0.09], [880, 0.2]], end: [[330, 0.14], [220, 0.26]] }
export function sound(name) {
  if (muted) return
  try {
    audio ??= new AudioContext()
    let at = audio.currentTime
    for (const [tone, length] of SOUNDS[name]) {
      const wave = audio.createOscillator()
      const level = audio.createGain()
      wave.type = 'triangle'
      wave.frequency.value = tone
      level.gain.setValueAtTime(0.12, at)
      level.gain.exponentialRampToValueAtTime(0.001, at + length)
      wave.connect(level).connect(audio.destination)
      wave.start(at)
      wave.stop(at + length)
      at += length * 0.8
    }
  } catch { /* no sound on this device */ }
}

/* ---- Drawing ---- */

export function pen(g) {
  return {
    g,
    box(x, y, w, h, color, round = 0) { g.fillStyle = color; if (round) { g.beginPath(); g.roundRect(x, y, w, h, round); g.fill() } else g.fillRect(x, y, w, h) },
    dot(x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill() },
    ring(x, y, r, color, width = 3) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke() },
    line(points, color, width = 3, close) { g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); g.stroke() },
    shape(points, color) { g.fillStyle = color; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill() },
    text(words, x, y, size = 18, color = C.paper, align = 'center') { g.fillStyle = color; g.font = `700 ${size}px Rubik, system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(words, x, y) },
  }
}
