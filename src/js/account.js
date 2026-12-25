// The player page: log in, choose a name, see what you have played
import { count, GAMES, SHELVES } from '../list.js'
import { el } from './kit.js'
import { explain, logIn, logOut, reset, saveName, signUp, sync, watchLogin } from './online.js'
import { bests, player } from './scores.js'

const root = document.querySelector('[data-player]')
let mode = 'login'
let waiting = null
let current = null

const field = (label, props, hint) => { const id = `f-${props.name}`; return el('div', { class: 'field' }, el('label', { htmlFor: id }, label), el('input', { id, required: true, ...props }), ...(hint ? [el('span', { class: 'hint' }, hint)] : [])) }

function gate() {
  const problem = el('p', { class: 'problem', hidden: true })
  problem.setAttribute('role', 'alert')
  const signup = mode === 'signup'
  const send = el('button', { class: 'btn' }, signup ? 'Create the player' : mode === 'reset' ? 'Send me a link' : 'Log in')
  const say = text => { problem.textContent = text; problem.hidden = !text }
  const form = el('form', { noValidate: true, onsubmit: async event => {
    event.preventDefault()
    const { name = '', email, password = '' } = Object.fromEntries(new FormData(form))
    if (signup && !/^[\p{L}\p{N} _-]{2,16}$/u.test(name.trim())) return say('A name has 2 to 16 letters or numbers.')
    if (!/\S+@\S+\.\S+/.test(email)) return say('Write your whole email address.')
    if (mode !== 'reset' && password.length < (signup ? 8 : 1)) return say(signup ? 'Use at least 8 characters for the password.' : 'Write your password.')
    say('')
    send.disabled = true
    try {
      if (signup) { waiting = name.trim(); await signUp(email.trim(), password); await saveName(waiting); await sync(); if (current) mine(current) }
      else if (mode === 'login') { await logIn(email.trim(), password); if (player()) { await sync(); if (current) mine(current) } }
      else { await reset(email.trim()); form.replaceChildren(el('p', {}, `If there is a player with ${email}, a link is on its way. Look in the spam folder too.`)) }
    } catch (error) { say(explain(error)) } finally { waiting = null; send.disabled = false }
  } }, problem,
  ...(signup ? [field('Player name', { name: 'name', maxLength: 16, autocomplete: 'nickname' }, 'Everyone sees this name in the tables.')] : []),
  field('Email', { name: 'email', type: 'email', autocomplete: 'email' }),
  ...(mode === 'reset' ? [] : [field('Password', { name: 'password', type: 'password', autocomplete: signup ? 'new-password' : 'current-password' }, signup ? 'At least 8 characters' : '')]),
  send)
  const change = (to, text) => el('button', { type: 'button', class: 'link', onclick: () => { mode = to; gate(); root.querySelector('input').focus() } }, text)
  root.replaceChildren(el('div', { class: 'gate' }, el('h1', {}, signup ? 'New player' : mode === 'reset' ? 'New password' : 'Log in'), el('p', { class: 'lead' }, 'You can play everything without an account. With one, your best scores go into the tables.'), form,
    el('p', {}, ...(mode === 'login' ? [change('signup', 'Create a player'), ' ', change('reset', 'Forgot your password?')] : [change('login', 'Back to log in')]))))
}

function mine(who) {
  const input = field('Player name', { name: 'name', maxLength: 16, value: who.name ?? '' }, 'Everyone sees this name in the tables.')
  const note = el('p', { class: 'hint' })
  note.setAttribute('role', 'status')
  const form = el('form', { onsubmit: async event => {
    event.preventDefault()
    const name = new FormData(form).get('name').trim()
    if (!/^[\p{L}\p{N} _-]{2,16}$/u.test(name)) { note.textContent = 'A name has 2 to 16 letters or numbers.'; return }
    try { await saveName(name); await sync(); const place = root.querySelector('[role=status]'); if (place) place.textContent = 'Saved.' } catch (error) { note.textContent = explain(error) }
  } }, input, el('button', { class: 'btn' }, who.name ? 'Save the name' : 'Start'), note)
  const all = bests()
  const played = GAMES.filter(({ id }) => all[id] !== undefined)
  root.replaceChildren(el('div', { class: 'gate' }, el('h1', {}, who.name ? `Hello, ${who.name}` : 'Choose a name'), el('p', { class: 'lead' }, who.email), form, el('button', { type: 'button', class: 'link', onclick: logOut }, 'Log out')),
    el('section', { class: 'played' }, el('h2', {}, `${played.length} of 30 games with a score`), ...SHELVES.map(shelf => { const list = played.filter(game => game.shelf === shelf.id); return list.length ? el('ul', { class: shelf.id }, ...list.map(({ id, name, unit }) => el('li', {}, el('a', { href: `/play/${id}/` }, name), el('b', {}, count(all[id], unit))))) : '' }), ...(played.length ? [] : [el('p', {}, el('a', { href: '/' }, 'Choose a game'))])))
}

watchLogin(who => {
  current = who
  if (!who) gate()
  else if (who.refused) root.replaceChildren(el('div', { class: 'gate' }, el('h1', {}, 'Not open yet'), el('p', { class: 'lead' }, 'The tables do not answer right now. Your scores stay in this browser.'), el('button', { type: 'button', class: 'link', onclick: logOut }, 'Log out')))
  else if (who.name || !waiting) mine(who)
})
