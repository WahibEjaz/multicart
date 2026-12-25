import { clamp, el, pen, pick, rand, shuffle, sound } from '../js/kit.js'

const ROAD = 420 // kilometres
const some = (number, one) => `${number} ${one}${number === 1 ? '' : 's'}`

// The road as a picture: dunes that move past, your camels, and the city when it is near
const W = 560
const H = 200
const dune = (x, wide, high, shift) => Math.sin((x + shift) / wide) * high + Math.sin((x + shift) / (wide * 0.43)) * high * 0.35
function camel(p, x, y, step, loaded) {
  const fur = '#8a5a34'
  ;[-13, -8, 8, 13].forEach((leg, i) => p.line([[x + leg, y - 16], [x + leg + Math.sin(step + i * 2) * 4, y]], i % 2 ? '#744a2a' : fur, 4))
  p.line([[x - 14, y - 22], [x + 13, y - 22]], fur, 15)
  p.line([[x - 6, y - 27], [x, y - 34], [x + 6, y - 27]], fur, 11)
  p.line([[x + 16, y - 23], [x + 24, y - 24], [x + 28, y - 42]], fur, 7)
  p.line([[x + 28, y - 43], [x + 37, y - 41]], fur, 8)
  p.line([[x - 20, y - 24], [x - 23, y - 13]], '#744a2a', 3)
  if (loaded) { p.box(x - 12, y - 31, 24, 17, '#d8402c', 4); p.box(x - 12, y - 25, 24, 4, '#ffc933') }
}
function paint(canvas, has, at) {
  const p = pen(canvas.getContext('2d'))
  const move = at * 7
  const back = p.g.createLinearGradient(0, 0, 0, H)
  back.addColorStop(0, '#ffb65c'); back.addColorStop(1, '#ffe3ac')
  p.box(0, 0, W, H, back)
  p.dot(430 - (at / ROAD) * 250, 50 + (at / ROAD) * 24, 24, '#fff6d8')
  const hill = (base, wide, high, speed, color) => { const line = [[0, H]]; for (let x = 0; x <= W; x += 8) line.push([x, base + dune(x, wide, high, move * speed)]); p.shape([...line, [W, H]], color) }
  hill(112, 90, 15, 0.2, '#f0b465')
  const city = clamp((at / ROAD - 0.6) / 0.4, 0, 1)
  if (city) {
    const x = W - city * 190
    p.box(x, 92, 200, 60, '#c98b4c', 4); p.box(x + 22, 66, 34, 60, '#b97a3e', 3); p.box(x + 96, 74, 44, 60, '#b97a3e', 3)
    p.dot(x + 39, 66, 17, '#4f8f86'); p.dot(x + 118, 74, 22, '#4f8f86'); p.box(x + 72, 48, 9, 80, '#b97a3e', 3); p.dot(x + 76.5, 48, 7, '#4f8f86')
  }
  hill(142, 70, 12, 0.5, '#e29d4b')
  hill(170, 120, 5, 1, '#cf8436')
  for (let i = 0; i < has.camels; i++) { const x = 316 - i * 56; camel(p, x, 178 + dune(x, 120, 5, move) + 4, move / 6 + i, has.cargo > i * 3) }
}

export default {
  start(stage) {
    const has = { day: 1, far: 0, camels: 6, water: 30, food: 24, cargo: 12, coins: 40, tired: 0 }
    const text = el('div', { class: 'story' })
    const stock = el('dl', { class: 'stock' })
    const choices = el('div', { class: 'choices' })
    const road = el('canvas', { class: 'road', width: W * 2, height: H * 2 })
    road.getContext('2d').scale(2, 2)
    road.setAttribute('role', 'img')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = 0
    let frame = 0
    // The camels walk to where the story is
    function walk() {
      cancelAnimationFrame(frame)
      const from = seen
      const start = performance.now()
      const step = now => {
        const part = still ? 1 : Math.min(1, (now - start) / 1400)
        seen = from + (Math.min(has.far, ROAD) - from) * (1 - (1 - part) ** 2)
        paint(road, has, seen)
        if (part < 1 && seen !== has.far && road.isConnected) frame = requestAnimationFrame(step)
      }
      step(start)
    }
    stage.box.append(road, stock, text, choices)

    const carry = () => has.camels * 3
    function show(story, options) {
      walk()
      road.setAttribute('aria-label', `${some(has.camels, 'camel')} in the desert, ${Math.min(has.far, ROAD)} of ${ROAD} kilometres done`)
      stock.replaceChildren(...[['Day', has.day], ['Still to go', `${Math.max(0, ROAD - has.far)} km`], ['Camels', has.camels], ['Water', has.water], ['Food', has.food], ['Cargo', some(has.cargo, 'bale')], ['Coins', has.coins]].map(([name, value]) => el('div', {}, el('dt', {}, name), el('dd', {}, String(value)))))
      text.replaceChildren(...story.map(line => el('p', {}, line)))
      choices.replaceChildren(...options.map(([label, action]) => el('button', { type: 'button', onclick: action }, label)))
      choices.firstChild?.focus({ preventScroll: true })
    }
    const worth = () => has.cargo * 25 + has.coins + has.camels * 10
    function over(text) { stage.end({ text }) }

    function limits(story) {
      has.water = Math.max(0, has.water)
      has.food = Math.max(0, has.food)
      if (has.camels > 0 && has.cargo > carry()) { story.push(`${some(has.cargo - carry(), 'bale')} stayed behind. ${some(has.camels, 'camel')} cannot carry more.`); has.cargo = carry() }
      return story
    }
    // What a day costs, and what the lack of it does
    function live(story, { water, food, tired }) {
      has.water -= Math.ceil(water * (has.camels * 0.5 + 1))
      has.food -= food
      has.tired = clamp(has.tired + tired, 0, 10)
      if (has.water < 0) { has.camels--; story.push('There was not enough water. You lost a camel.'); sound('bad') }
      if (has.food < 0) { has.tired = clamp(has.tired + 3, 0, 10); story.push('Nobody had enough to eat.') }
      if (has.tired >= 9) { has.camels--; has.tired = 5; story.push('A camel lay down and did not get up again. They are worn out.'); sound('bad') }
      return limits(story)
    }
    const morning = story => {
      if (has.camels <= 0) { over('Without camels nobody leaves the desert. A patrol found you and took you home.'); return }
      if (has.far >= ROAD) { has.far = ROAD; show([...story, `The city. You sell ${some(has.cargo, 'bale')} for 25 coins each, and the camels rest.`], []); stage.score(worth()); stage.end({ score: worth(), won: true, text: `You arrived after ${some(has.day, 'day')} with ${some(has.camels, 'camel')}.` }); return }
      has.day++
      const tired = has.tired > 6 ? 'The camels are very tired.' : has.tired > 3 ? 'The camels are tired.' : 'The camels are fresh.'
      show([...story, tired], [
        ['Walk at a normal pace', () => day('walk')],
        ['Hurry', () => day('hurry')],
        ['Rest for a day', () => day('rest')],
        ['Look for water', () => day('search')],
      ])
      stage.score(worth())
    }
    function day(what) {
      sound('move')
      const story = []
      if (what === 'walk') { const far = 24 + rand(9); has.far += far; story.push(`You walked ${far} km.`); live(story, { water: 1, food: 2, tired: 1 }) }
      if (what === 'hurry') { const far = 38 + rand(11); has.far += far; story.push(`You covered ${far} km before the evening.`); live(story, { water: 1.5, food: 2, tired: 3 }) }
      if (what === 'rest') { story.push('You stayed in the shade.'); live(story, { water: 0.7, food: 2, tired: -4 }) }
      if (what === 'search') {
        has.far += 8
        const found = Math.random() < 0.62 ? 9 + rand(10) : 0
        live(story, { water: 0.8, food: 2, tired: 1 })
        has.water += found
        story.push(found ? `You found an old well with ${found} skins of water.` : 'You dug in three places and found only sand.')
        if (found) sound('good')
      }
      if (has.camels > 0 && has.far < ROAD && Math.random() < 0.62) event(story)
      else morning(story)
    }
    const after = (story, ...lines) => () => { sound('move'); morning(limits([...lines])) }
    const EVENTS = shuffle([
      story => show([...story, 'A sandstorm comes up in the south. It will be here in an hour.'], [
        ['Tie everything down and wait', () => { live([], { water: 1, food: 2, tired: 0 }); morning(['The storm lasted until night. Everything is still there.']) }],
        ['Walk on through it', () => { const lost = rand(3); has.cargo = Math.max(0, has.cargo - lost); has.far += 14; morning([lost ? `You made 14 km, but the wind took ${some(lost, 'bale')}.` : 'You were lucky. 14 km, and nothing is missing.']) }],
      ]),
      story => show([...story, 'A trader with four donkeys sells water: 10 skins for 15 coins.'], [
        ...(has.coins >= 15 ? [['Buy 10 skins', () => { has.coins -= 15; has.water += 10; morning(['You fill the water skins.']) }]] : []),
        ['Give a bale for 20 skins', () => { if (has.cargo) { has.cargo--; has.water += 20; morning(['He looks happy with his bale. So do the camels with the water.']) } else morning(['You have no bale to give.']) }],
        ['Go on', after(story, 'You wish him a good journey.')],
      ]),
      story => show([...story, 'In the night three men stand by the fire. They want a toll.'], [
        ...(has.coins >= 20 ? [['Pay 20 coins', () => { has.coins -= 20; morning(['They count the coins and leave.']) }]] : []),
        ['Invite them to eat', () => { has.food = Math.max(0, has.food - 5); if (Math.random() < 0.7) { has.coins += 5; morning(['They eat with you, tell you about a shorter way and leave 5 coins for the food.']) } else { has.cargo = Math.max(0, has.cargo - 2); morning(['They ate, and took two bales anyway.']) } }],
        ['Refuse', () => { if (Math.random() < 0.5) morning(['They look at the size of your camels and go.']); else { has.cargo = Math.max(0, has.cargo - 3); morning(['In the morning three bales are gone.']) } }],
      ]),
      story => show([...story, 'You see palm trees in the distance, a few kilometres off your way.'], [
        ['Go there', () => { live([], { water: 0.5, food: 1, tired: 1 }); if (Math.random() < 0.6) { has.water += 22; has.food += 4; morning(['An oasis. Water for everyone, and dates.']); sound('good') } else morning(['The trees were not there. The heat plays tricks.']) }],
        ['Stay on the way', after(story, 'You keep your eyes on the road.')],
      ]),
      story => show([...story, 'One of the camels has a bad foot.'], [
        ['Rest until it is better', () => { live([], { water: 0.7, food: 2, tired: -3 }); morning(['After a day it walks again.']) }],
        ['Take its load and go slowly', () => { has.tired = clamp(has.tired + 2, 0, 10); has.far += 6; morning(['It keeps up, but the others are tired.']) }],
        ['Leave it with a shepherd for 30 coins', () => { has.camels--; has.coins += 30; morning(limits(['The shepherd is kind to it.'])) }],
      ]),
      story => show([...story, 'A boy walks alone. He says he knows a short cut.'], [
        ['Follow him', () => { if (Math.random() < 0.65) { const far = 25 + rand(15); has.far += far; morning([`He was right. You saved ${far} km. He rides with you to the city.`]); sound('good') } else { live([], { water: 1, food: 2, tired: 1 }); morning(['You walked in a circle. He is sorry.']) } }],
        ['Give him water and go on', () => { has.water -= 2; has.coins += 3; morning(limits(['He thanks you with three coins his uncle gave him.'])) }],
      ]),
    ])
    let turn = 0
    const event = story => EVENTS[turn++ % EVENTS.length](story)

    show([`It is ${ROAD} km to the city. You have ${has.camels} camels, ${has.cargo} bales of cloth and water for about a week.`, pick(['The old guide says: slow is fast.', 'The old guide says: look for water before you need it.'])], [['Set out', () => { has.day = 0; morning(['The sun comes up.']) }]])
  },
}
