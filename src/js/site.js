// Runs on every page: the menu, the numbered list on the home page and your best scores
import { byId, count, GAMES } from '../list.js'
import { bests, player } from './scores.js'

const button = document.querySelector('.menu')
const nav = document.querySelector('#nav')
const show = open => { nav.classList.toggle('open', open); button.setAttribute('aria-expanded', open) }
button.addEventListener('click', () => show(button.getAttribute('aria-expanded') !== 'true'))

const me = player()
if (me) document.querySelector('[data-account]').textContent = me.name

const mine = bests()
for (const place of document.querySelectorAll('[data-mine]')) {
  const best = mine[place.dataset.mine]
  if (best !== undefined) place.textContent = place.tagName === 'EM' ? `Your best: ${count(best, byId[place.dataset.mine].unit)}` : count(best, byId[place.dataset.mine].unit)
}

document.querySelector('[data-random]')?.addEventListener('click', () => { location.href = `/play/${GAMES[Math.floor(Math.random() * GAMES.length)].id}/` })

// The list works like the menu of an old cartridge: up and down move, Enter starts
const menu = document.querySelector('[data-menu]')
if (menu) {
  const links = [...menu.querySelectorAll('a')]
  links.forEach((link, i) => { link.tabIndex = i ? -1 : 0 })
  menu.addEventListener('keydown', event => {
    const columns = getComputedStyle(menu).columnCount === '2' ? 15 : 0
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: columns, ArrowLeft: -columns, Home: -99, End: 99 }[event.key]
    const at = links.indexOf(document.activeElement)
    if (!step || at < 0) return
    event.preventDefault()
    const next = Math.abs(step) === 99 ? (step < 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length
    links[at].tabIndex = -1
    links[next].tabIndex = 0
    links[next].focus()
  })
  // At the top of the page the first arrow key goes into the list. Further down the keys scroll as always.
  document.addEventListener('keydown', event => {
    if (!event.key.startsWith('Arrow') || document.activeElement !== document.body || scrollY > 40 || menu.getBoundingClientRect().top > innerHeight - 80) return
    event.preventDefault()
    links.find(link => link.tabIndex === 0).focus()
  })
}
