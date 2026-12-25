import { el, range, shuffle, sound } from '../js/kit.js'

export default {
  typing: true,
  start(stage) {
    const code = shuffle(range(10)).slice(0, 4)
    let typed = []
    let tries = 0
    const rows = el('ol', { class: 'tries' })
    const now = el('div', { class: 'dials' }, ...range(4).map(() => el('b')))
    const keys = el('div', { class: 'keys' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(digit => el('button', { type: 'button', onclick: () => add(digit) }, String(digit))), el('button', { type: 'button', class: 'word', onclick: () => remove() }, 'Delete'), el('button', { type: 'button', class: 'word main', onclick: () => enter() }, 'Try'))
    now.setAttribute('aria-live', 'polite')
    stage.box.append(el('div', { class: 'safe' }, el('div', {}, now, keys), rows))
    draw()
    stage.say('Type four different digits.')

    function draw() {
      ;[...now.children].forEach((dial, i) => { dial.textContent = typed[i] ?? '' })
      keys.querySelectorAll('button:not(.word)').forEach(button => { button.disabled = typed.includes(Number(button.textContent)) || typed.length === 4 })
      keys.lastChild.disabled = typed.length < 4
    }
    function add(digit) { if (typed.length < 4 && !typed.includes(digit)) { typed.push(digit); sound('move'); draw() } }
    function remove() { typed.pop(); draw() }
    function enter() {
      if (typed.length < 4) return
      tries++
      const full = typed.filter((digit, i) => code[i] === digit).length
      const half = typed.filter(digit => code.includes(digit)).length - full
      const lights = el('span', { class: 'lights' }, ...range(full).map(() => el('i', { class: 'full' })), ...range(half).map(() => el('i', { class: 'half' })), ...range(4 - full - half).map(() => el('i')), el('span', { class: 'hide' }, `${full} right, ${half} in the wrong place`))
      rows.append(el('li', {}, el('b', {}, typed.join(' ')), lights))
      stage.score(tries)
      sound(full === 4 ? 'win' : 'hit')
      if (full === 4) { stage.end({ score: tries, won: true, text: `The safe is open. The code was ${code.join('')}.` }); return }
      if (tries === 8) { stage.end({ text: `The alarm went off. The code was ${code.join('')}.` }); return }
      stage.say(`${full} in the right place, ${half} in the wrong place. ${8 - tries} left.`)
      typed = []
      draw()
      stage.box.focus({ preventScroll: true })
    }
    return { key(name) { if (/^\d$/.test(name)) add(Number(name)); else if (name === 'Backspace') remove(); else if (name === 'fire') enter() } }
  },
}
