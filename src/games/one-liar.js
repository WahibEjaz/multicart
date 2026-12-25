import { el, pick, range, shuffle, sound } from '../js/kit.js'

const PEOPLE = ['Amna', 'Bilal', 'Dua', 'Faris', 'Hina', 'Junaid', 'Laiba', 'Nabeel', 'Rida', 'Sami', 'Tania', 'Umar']
const THINGS = ['the last samosa', 'the spare key', 'the cricket ball', 'the blue umbrella', 'the remote control', 'the class register', 'the birthday card', 'the bicycle pump', 'the good scissors', 'the mango from the kitchen']

// Every sentence knows if it is true, for each thief and each liar
const SAYS = [
  (me, names) => { const x = pick(range(4).filter(i => i !== me)); return [`${names[x]} took it.`, thief => thief === x] },
  (me, names) => { const x = pick(range(4).filter(i => i !== me)); return [`It was not ${names[x]}.`, thief => thief !== x] },
  me => ['I did not take it.', thief => thief !== me],
  (me, names) => { const [x, y] = shuffle(range(4).filter(i => i !== me)); return [`It was ${names[x]} or ${names[y]}.`, thief => thief === x || thief === y] },
  (me, names) => { const x = pick(range(4).filter(i => i !== me)); return [`${names[x]} is telling the truth.`, (_, liar) => liar !== x] },
  (me, names) => { const x = pick(range(4).filter(i => i !== me)); return [`${names[x]} is lying.`, (_, liar) => liar === x] },
]

export function makeCase() {
  for (;;) {
    const names = shuffle(PEOPLE).slice(0, 4)
    const says = range(4).map(i => pick(SAYS)(i, names))
    const fits = range(16).map(i => [i % 4, Math.floor(i / 4)]).filter(([thief, liar]) => says.every(([, isTrue], i) => isTrue(thief, liar) === (i !== liar)))
    if (new Set(fits.map(([thief]) => thief)).size === 1 && new Set(says.map(([text]) => text)).size === 4 && says.filter(([text]) => text.startsWith('I did')).length < 3) return { names, says: says.map(([text]) => text), thief: fits[0][0], liar: fits.length === 1 ? fits[0][1] : null }
  }
}

export default {
  start(stage) {
    let solved = 0
    let wrong = 0
    const field = el('div', { class: 'talk' })
    stage.box.append(field)
    next()
    function next() {
      const { names, says, thief, liar } = makeCase()
      const thing = pick(THINGS)
      let done = false
      field.replaceChildren(el('p', { class: 'ask' }, `Who took ${thing}?`), ...names.map((name, i) => el('button', { type: 'button', class: 'person', onclick: event => choose(event.currentTarget, i) }, el('b', {}, name), el('span', {}, says[i]))))
      stage.say(`Exactly one of them lies. ${3 - wrong} ${wrong === 2 ? 'try' : 'tries'} left.`)
      function choose(button, i) {
        if (done || button.disabled) return
        if (i === thief) {
          done = true
          solved++
          stage.score(solved)
          button.classList.add('right')
          if (liar !== null) field.querySelectorAll('.person')[liar].classList.add('liar')
          stage.say(`Yes, ${names[i]}.${liar === null ? '' : ` ${names[liar]} lied.`}`)
          sound('good')
          stage.later(2, () => { next(); field.querySelector('button').focus({ preventScroll: true }) })
          return
        }
        wrong++
        button.disabled = true
        button.classList.add('wrong')
        sound('bad')
        if (wrong === 3) { done = true; field.querySelectorAll('.person')[thief].classList.add('right'); stage.end({ score: solved, text: `It was ${names[thief]}.` }) } else stage.say(`Not ${names[i]}. ${3 - wrong} ${wrong === 2 ? 'try' : 'tries'} left.`)
      }
    }
  },
}
