// Players and scores in Firebase
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { connectDatabaseEmulator, forceWebSockets, get, getDatabase, limitToFirst, limitToLast, onValue, orderByChild, query, ref, update } from 'firebase/database'
import { GAMES } from '../list.js'
import { bests, player } from './scores.js'

// These values are public by design. The rules in database.rules.json protect the data.
const app = initializeApp({
  apiKey: 'AIzaSyCjsXRdp0PQ-CbwcXna9OaHeKJXfI6kKsQ',
  authDomain: 'codealpha-taskmanager.firebaseapp.com',
  projectId: 'codealpha-taskmanager',
  appId: '1:189100281013:web:40d7ea8a414e7cb69c82fc',
  databaseURL: 'https://codealpha-taskmanager-default-rtdb.firebaseio.com',
})
const auth = getAuth(app)
// WebSockets only. The other way in loads scripts from outside, and the Content-Security-Policy refuses those.
forceWebSockets()
const db = getDatabase(app)
if (process.env.EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
}
const at = path => ref(db, `arcade/${path}`)

const remember = who => { try { who ? localStorage.setItem('multicart-player', JSON.stringify(who)) : localStorage.removeItem('multicart-player') } catch { /* private window */ } }

// onChange gets null, or { id, email, name }. The name is missing for a login without a player yet.
export function watchLogin(onChange) {
  let stop = () => {}
  onAuthStateChanged(auth, user => {
    stop()
    if (!user) { remember(null); onChange(null); return }
    stop = onValue(at(`players/${user.uid}`), found => {
      const name = found.val()?.name
      if (name) remember({ id: user.uid, name })
      onChange({ id: user.uid, email: user.email, name })
    }, () => onChange({ id: user.uid, email: user.email, refused: true }))
  })
}

export async function logIn(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password)
  const name = (await get(at(`players/${user.uid}/name`))).val()
  if (name) remember({ id: user.uid, name })
}
export const signUp = (email, password) => createUserWithEmailAndPassword(auth, email, password)
export const reset = email => sendPasswordResetEmail(auth, email)
export const logOut = () => signOut(auth)

// A new name also goes on the scores that are already in the tables
export async function saveName(name) {
  const { uid } = auth.currentUser
  const changes = { [`players/${uid}`]: { name } }
  const mine = await Promise.all(GAMES.map(({ id }) => get(at(`scores/${id}/${uid}`))))
  mine.forEach((found, i) => { if (found.exists()) changes[`scores/${GAMES[i].id}/${uid}/name`] = name })
  await update(ref(db, 'arcade'), changes)
  remember({ id: uid, name })
}

const ready = new Promise(done => { const stop = onAuthStateChanged(auth, user => { stop(); done(user) }) })
export async function send(info, score) {
  const user = await ready
  const me = player()
  if (user && me) await update(ref(db, 'arcade'), { [`scores/${info.id}/${user.uid}`]: { name: me.name, score, at: Date.now() } })
}

// After a login: the better score of this browser and the account wins, in both places
export async function sync() {
  const { uid } = auth.currentUser
  const me = player()
  const local = bests()
  const found = await Promise.all(GAMES.map(({ id }) => get(at(`scores/${id}/${uid}`))))
  const changes = {}
  GAMES.forEach((info, i) => {
    const online = found[i].val()?.score
    const here = local[info.id]
    if (here !== undefined && (online === undefined || (info.less ? here < online : here > online))) changes[`scores/${info.id}/${uid}`] = { name: me.name, score: here, at: Date.now() }
    else if (online !== undefined) local[info.id] = online
  })
  try { localStorage.setItem('multicart-best', JSON.stringify(local)) } catch { /* private window */ }
  if (Object.keys(changes).length) await update(ref(db, 'arcade'), changes)
}

export function watchBest(info, onChange, onDenied, many = 10) {
  const best = query(at(`scores/${info.id}`), orderByChild('score'), info.less ? limitToFirst(many) : limitToLast(many))
  return onValue(best, found => {
    const rows = []
    found.forEach(row => { rows.push({ id: row.key, ...row.val() }) })
    onChange(info.less ? rows : rows.reverse())
  }, onDenied)
}

const MESSAGES = {
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/user-not-found': 'The email or password is wrong.',
  'auth/invalid-email': 'That email address is not complete.',
  'auth/email-already-in-use': 'There is already an account with this email. Log in instead.',
  'auth/weak-password': 'Use at least 8 characters.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'There is no connection. Check your internet and try again.',
}
export const explain = error => MESSAGES[error?.code] ?? (/permission/i.test(`${error?.code}${error?.message}`) ? 'The database did not allow that. Try another name.' : 'Something went wrong. Try again in a moment.')
