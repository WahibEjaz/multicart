import { el, pick, range, rand, sound } from '../js/kit.js'

export default {
  start(stage) {
    let wins = 0
    let rows
    let busy = false
    const field = el('div', { class: 'sticks' })
    stage.box.append(field)
    deal()

    function deal() {
      // The first player can always win, if the numbers do not cancel out
      do rows = wins < 2 ? [1, 3, 5] : wins < 5 ? [2, 3, 5, 7] : range(4).map(i => 2 + i + rand(3))
      while (!rows.reduce((a, b) => a ^ b, 0))
      busy = false
      draw()
      stage.say('Your turn. Take from one row.')
    }
    function draw() {
      field.replaceChildren(...rows.map((many, row) => el('div', { class: 'row' }, ...range(many).map(i => {
        const take = many - i
        const stick = el('button', { type: 'button', disabled: busy, onclick: () => play(row, take) })
        stick.setAttribute('aria-label', `Row ${row + 1} with ${many}: take ${take}`)
        stick.onmouseenter = stick.onfocus = () => [...stick.parentNode.children].forEach((other, at) => other.classList.toggle('going', at >= i))
        stick.onmouseleave = stick.onblur = () => [...stick.parentNode.children].forEach(other => other.classList.remove('going'))
        return stick
      }))))
    }
    const left = () => rows.reduce((a, b) => a + b, 0)
    function play(row, take) {
      if (busy) return
      rows[row] -= take
      sound('hit')
      busy = true
      draw()
      if (!left()) { stage.end({ score: wins, text: 'You took the last stick.' }); return }
      stage.say('The computer thinks.')
      stage.later(0.9, () => {
        const [from, many] = answer()
        rows[from] -= many
        sound('hit')
        if (!left()) { wins++; stage.score(wins); stage.say('The computer had to take the last one. Next round.'); sound('win'); draw(); stage.later(1.6, deal); return }
        busy = false
        draw()
        stage.say(`The computer took ${many} from row ${from + 1}. Your turn.`)
        field.querySelector('button')?.focus({ preventScroll: true })
      })
    }
    // The winning way: keep the sum of the rows, written in binary without carrying, at zero.
    // In the first rounds the computer sometimes forgets it.
    function answer() {
      const all = rows.flatMap((many, row) => range(many).map(i => [row, i + 1]))
      const good = all.filter(([row, take]) => {
        const next = rows.map((many, i) => (i === row ? many - take : many))
        const big = next.filter(many => many > 1).length
        const sum = next.reduce((a, b) => a ^ b, 0)
        return big ? sum === 0 : next.filter(Boolean).length % 2 === 1
      })
const slip = [0.75, 0.55, 0.4, 0.25, 0.1][wins] ?? 0
      return good.length && Math.random() >= slip ? pick(good) : pick(all)
    }
  },
}
