import { el, pick, range, sound } from '../js/kit.js'

const PARTS = [
  ['Who', ['Aunt Rubina', 'Mr Farhan', 'Little Zoya', 'The postman', 'Cousin Asad', 'The neighbour']],
  ['Where', ['Kitchen', 'Roof', 'Garage', 'Garden', 'Stairs', 'Living room']],
  ['With', ['Spoon', 'Both hands', 'Fork', 'Bread knife', 'Plate', 'Lunch box']],
]

export default {
  start(stage) {
    const secret = PARTS.map(([, names]) => pick(range(names.length)))
    const chosen = [null, null, null]
    let asked = 0
    const lists = PARTS.map(([title, names], part) => el('fieldset', { class: 'clues' }, el('legend', {}, title), ...names.map((name, i) => {
      const choose = el('button', { type: 'button', class: 'pick', onclick: () => { chosen[part] = i; draw() } }, name)
      const cross = el('button', { type: 'button', class: 'cross', onclick: () => { row.classList.toggle('out'); cross.setAttribute('aria-pressed', row.classList.contains('out')) } }, 'x')
      cross.setAttribute('aria-label', `Cross out ${name}`)
      cross.setAttribute('aria-pressed', 'false')
      const row = el('div', {}, choose, cross)
      return row
    })))
    const ask = el('button', { type: 'button', class: 'btn', disabled: true, onclick: question }, 'Ask')
    const notes = el('ol', { class: 'notes' })
    stage.box.append(el('div', { class: 'cake' }, ...lists), ask, notes)
    stage.say('Name one of each. The x crosses out what cannot be true.')

    function draw() {
      lists.forEach((list, part) => list.querySelectorAll('.pick').forEach((button, i) => button.setAttribute('aria-pressed', chosen[part] === i)))
      ask.disabled = chosen.includes(null)
    }
    function question() {
      asked++
      stage.score(asked)
      const right = chosen.filter((i, part) => i === secret[part]).length
      const names = chosen.map((i, part) => PARTS[part][1][i])
      notes.prepend(el('li', {}, el('b', {}, `${right} right`), ` ${names[0]}, ${names[1].toLowerCase()}, ${names[2].toLowerCase()}`))
      if (right === 3) { stage.end({ score: asked, won: true, text: `${names[0]} did it: ${names[1].toLowerCase()}, ${names[2].toLowerCase()}.` }); return }
      sound(right ? 'good' : 'hit')
      stage.say(right ? `${right} of the three ${right === 1 ? 'is' : 'are'} right.` : 'None of the three. That helps too.')
    }
    draw()
  },
}
