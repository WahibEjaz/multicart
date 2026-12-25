import { el, pick, shuffle, sound } from '../js/kit.js'

const LINES = [
  'Slow and steady wins the race', 'The early bird catches the worm', 'Rome was not built in a day', 'When the cat is away the mice will play', 'A rolling stone gathers no moss',
  'Actions speak louder than words', 'Do not judge a book by its cover', 'Where there is smoke there is fire', 'Too many cooks spoil the broth', 'The grass is always greener on the other side',
  'Do not count your chickens before they hatch', 'You can lead a horse to water but you cannot make it drink', 'Meet me at the old bridge when the clock strikes nine', 'The map is hidden under the third step of the stairs',
  'Leave the lamp on if it is safe to come in', 'Nobody saw who carried the painting out of the house', 'The gardener knows more than he wants to say', 'Look behind the mirror and read the numbers backwards',
]
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export default {
  letters: true,
  typing: true,
  start(stage) {
    const line = pick(LINES).toUpperCase()
    let swapped
    do swapped = shuffle([...ABC]); while (swapped.some((letter, i) => letter === ABC[i]))
    const hide = letter => swapped[ABC.indexOf(letter)]
    const show = letter => ABC[swapped.indexOf(letter)]
    const used = [...new Set(line.replace(/ /g, ''))].map(hide)
    const guess = {}
    const fixed = new Set()
    let chosen = null
    let time = 0
    const cells = []
    const text = el('div', { class: 'letter' }, ...line.split(' ').map(word => el('span', { class: 'word' }, ...[...word].map(letter => {
      const sign = hide(letter)
      const cell = el('button', { type: 'button', onclick: () => choose(sign, cell) }, el('b'), el('small', {}, sign))
      cells.push([sign, cell])
      return cell
    }))))
    const keys = el('div', { class: 'abc' }, ...[...ABC].map(letter => el('button', { type: 'button', onclick: () => type(letter) }, letter)))
    const hint = el('button', { type: 'button', class: 'btn plain', onclick: help }, 'Show one letter (20 seconds)')
    stage.box.append(text, keys, hint)
    choose(cells[0][0])
    stage.say('Choose a letter, then type what it stands for.')

    function choose(sign) { chosen = sign; draw() }
    function draw() {
      const taken = new Set(Object.values(guess))
      for (const [sign, cell] of cells) {
        cell.firstChild.textContent = guess[sign] ?? ''
        cell.className = `${sign === chosen ? 'on' : ''} ${fixed.has(sign) ? 'fixed' : ''}`
        cell.setAttribute('aria-label', `${guess[sign] ?? ''}${sign}${guess[sign] ? `: ${sign} stands for ${guess[sign]}` : ', not known yet'}`)
      }
      for (const key of keys.children) key.classList.toggle('taken', taken.has(key.textContent))
    }
    function type(letter) {
      if (!chosen || fixed.has(chosen)) return
      for (const sign of Object.keys(guess)) if (guess[sign] === letter && !fixed.has(sign)) delete guess[sign]
      if (Object.values(guess).includes(letter)) { stage.say(`${letter} is already certain somewhere else.`); return }
      guess[chosen] = letter
      sound('move')
      const next = used.slice(used.indexOf(chosen) + 1).concat(used).find(sign => !guess[sign])
      if (next) chosen = next
      draw()
      check()
    }
    function check() {
      if (!used.every(sign => guess[sign])) return
      const wrong = used.filter(sign => guess[sign] !== show(sign)).length
      if (wrong) stage.say(`${wrong} ${wrong === 1 ? 'letter is' : 'letters are'} still wrong.`)
      else stage.end({ score: Math.round(time), won: true, text: `It says: ${line[0]}${line.slice(1).toLowerCase()}.` })
    }
    function help() {
      const open = used.filter(sign => guess[sign] !== show(sign))
      if (!open.length) return
      const sign = pick(open)
      for (const other of Object.keys(guess)) if (guess[other] === show(sign)) delete guess[other]
      guess[sign] = show(sign)
      fixed.add(sign)
      time += 20
      sound('good')
      draw()
      check()
    }
    return {
      update(dt) { time += dt; stage.score(Math.round(time)) },
      key(name) {
        if (/^[a-z]$/.test(name)) type(name.toUpperCase())
        else if (name === 'Backspace' && !fixed.has(chosen)) { delete guess[chosen]; draw() }
        else if (name === 'left' || name === 'right') { const signs = cells.map(([sign]) => sign); const at = signs.indexOf(chosen) + (name === 'left' ? -1 : 1); choose(signs[(at + signs.length) % signs.length]) }
      },
    }
  },
}
