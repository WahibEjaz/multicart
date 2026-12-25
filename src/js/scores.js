// Your own best scores stay in this browser. With an account they also go to the table everyone sees.
import { count } from '../list.js'

const FILE = 'multicart-best'
const read = () => { try { return JSON.parse(localStorage.getItem(FILE)) ?? {} } catch { return {} } }

export const bests = read
export const bestOf = ({ id }) => read()[id] ?? null
const better = (info, score, old) => old === null || old === undefined || (info.less ? score < old : score > old)

export const player = () => { try { return JSON.parse(localStorage.getItem('multicart-player')) } catch { return null } }

// Tells if this is a new best
export function saveScore(info, score) {
  const all = read()
  if (!score && !info.less) return false
  const record = better(info, score, all[info.id])
  if (record) {
    all[info.id] = score
    try { localStorage.setItem(FILE, JSON.stringify(all)) } catch { /* private window */ }
  }
  if (record && player()) import('./online.js').then(({ send }) => send(info, score)).catch(() => {})
  return record
}

export async function watchTop(info, list) {
  if (!list) return
  try {
    const { watchBest } = await import('./online.js')
    watchBest(info, rows => {
      const me = player()?.id
      list.innerHTML = ''
      if (!rows.length) { list.innerHTML = `<li class="none">Nobody is in this table yet. ${me ? 'Play a round.' : 'Log in and be the first.'}</li>`; return }
      rows.forEach(({ id, name, score }) => {
        const row = document.createElement('li')
        if (id === me) row.className = 'me'
        const who = document.createElement('span')
        who.textContent = name
        const value = document.createElement('b')
        value.textContent = count(score, info.unit)
        row.append(who, value)
        list.append(row)
      })
    }, () => { list.innerHTML = '<li class="none">The table is not available right now. Your own best is still saved here.</li>' })
  } catch { list.innerHTML = '<li class="none">The table is not available right now.</li>' }
}
