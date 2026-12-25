import alarm from '@phosphor-icons/core/assets/duotone/alarm-duotone.svg'
import anchor from '@phosphor-icons/core/assets/duotone/anchor-duotone.svg'
import backpack from '@phosphor-icons/core/assets/duotone/backpack-duotone.svg'
import bicycle from '@phosphor-icons/core/assets/duotone/bicycle-duotone.svg'
import book from '@phosphor-icons/core/assets/duotone/book-open-duotone.svg'
import camera from '@phosphor-icons/core/assets/duotone/camera-duotone.svg'
import candle from '@phosphor-icons/core/assets/duotone/lamp-duotone.svg'
import coffee from '@phosphor-icons/core/assets/duotone/coffee-duotone.svg'
import crown from '@phosphor-icons/core/assets/duotone/crown-duotone.svg'
import envelope from '@phosphor-icons/core/assets/duotone/envelope-duotone.svg'
import flower from '@phosphor-icons/core/assets/duotone/flower-tulip-duotone.svg'
import glasses from '@phosphor-icons/core/assets/duotone/eyeglasses-duotone.svg'
import guitar from '@phosphor-icons/core/assets/duotone/guitar-duotone.svg'
import hammer from '@phosphor-icons/core/assets/duotone/hammer-duotone.svg'
import key from '@phosphor-icons/core/assets/duotone/key-duotone.svg'
import moon from '@phosphor-icons/core/assets/duotone/moon-duotone.svg'
import phone from '@phosphor-icons/core/assets/duotone/phone-duotone.svg'
import scissors from '@phosphor-icons/core/assets/duotone/scissors-duotone.svg'
import shoe from '@phosphor-icons/core/assets/duotone/sneaker-duotone.svg'
import umbrella from '@phosphor-icons/core/assets/duotone/umbrella-duotone.svg'
import { el, pick, shuffle, sound } from '../js/kit.js'

const THINGS = Object.entries({ 'alarm clock': alarm, anchor, backpack, bicycle, book, camera, lamp: candle, cup: coffee, crown, letter: envelope, tulip: flower, glasses, guitar, hammer, key, moon, phone, scissors, shoe, umbrella })
const COLORS = ['#ff5b45', '#ffc933', '#37c07a', '#8fd0ff', '#c08bff', '#ff9ac1']

export default {
  start(stage) {
    let round = 0
    const shelf = el('div', { class: 'shelf' })
    const answers = el('div', { class: 'answers' })
    stage.box.append(shelf, answers)

    const thing = ([name, picture], i) => { const node = el('span', { class: 'thing', style: `color:${COLORS[i % COLORS.length]}` }); node.innerHTML = picture; node.setAttribute('role', 'img'); node.setAttribute('aria-label', name); return node }
    next()
    function next() {
      const many = Math.min(14, 4 + round)
      const chosen = shuffle(THINGS).slice(0, many)
      const colors = shuffle(chosen.map((_, i) => i))
      const seconds = Math.max(2.2, 5 - round * 0.2)
      shelf.replaceChildren(...chosen.map((one, i) => thing(one, colors[i])))
      answers.replaceChildren()
      stage.say(`Remember these ${many} things.`)
      stage.later(seconds, () => {
        shelf.classList.add('dark')
        stage.say('The light is out.')
        stage.later(0.9, () => {
          const gone = pick(chosen)
          const left = shuffle(chosen.map((one, i) => [one, colors[i]]).filter(([one]) => one !== gone))
          shelf.replaceChildren(...left.map(([one, color]) => thing(one, color)))
          shelf.classList.remove('dark')
          stage.say('What is gone?')
          const others = shuffle(THINGS.filter(one => !chosen.includes(one))).slice(0, 3)
          answers.replaceChildren(...shuffle([gone, ...others]).map(one => el('button', { type: 'button', onclick: event => choose(event.currentTarget, one[0], gone[0]) }, one[0])))
          answers.firstChild.focus({ preventScroll: true })
        })
      })
    }
    function choose(button, name, gone) {
      for (const other of answers.children) other.disabled = true
      if (name === gone) { round++; stage.score(round); button.classList.add('right'); sound('good'); stage.say('Right.'); stage.later(1, next); return }
      button.classList.add('wrong')
      stage.end({ score: round, text: `It was the ${gone}.` })
    }
  },
}
