// The scores page: who leads each game
import { byId, count } from '../list.js'
import { player } from './scores.js'

const places = [...document.querySelectorAll('[data-lead]')]
const me = player()
if (me) document.querySelector('[data-intro]').textContent = `You play as ${me.name}. On the right is your own best.`
import('./online.js').then(({ watchBest }) => places.forEach(place => {
  const info = byId[place.dataset.lead]
  watchBest(info, ([first]) => { place.textContent = first ? `${first.name}, ${count(first.score, info.unit)}` : 'Nobody yet' }, () => { place.textContent = '' }, 1)
})).catch(() => {})
