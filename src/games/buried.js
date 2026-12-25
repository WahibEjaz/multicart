import { board, pick, range, sound } from '../js/kit.js'

const W = 10
const H = 8

export default {
  start(stage) {
    let shovels = 10
    let chests = 0
    let dug
    let chest
    let busy = false
    const name = (x, y) => `Row ${y + 1}, column ${x + 1}`
    const field = board(stage.box, W, H, { label: name, className: 'sand', onPick: dig })
    hide('Ten shovels. Start anywhere.')

    function hide(text) {
      dug = new Set()
      chest = [pick(range(W)), pick(range(H))]
      field.cells.forEach((cell, i) => { cell.className = ''; cell.textContent = ''; cell.setAttribute('aria-label', name(i % W, Math.floor(i / W))) })
      busy = false
      stage.say(text)
    }
    function dig(x, y, cell) {
      const at = `${x},${y}`
      if (busy || dug.has(at)) return
      dug.add(at)
      shovels--
      const far = Math.abs(x - chest[0]) + Math.abs(y - chest[1])
      if (!far) {
        chests++
        shovels += Math.max(2, 5 - Math.floor(chests / 3))
        stage.score(chests)
        cell.className = 'chest'
        field.name(x, y, `${name(x, y)}, the chest`)
        sound('win')
        busy = true
        stage.say(`The chest. There are new shovels in it, so you have ${shovels}.`)
        stage.later(1.4, () => hide(`The next beach. ${shovels} shovels.`))
        return
      }
      cell.className = `dug near${Math.min(4, Math.ceil(far / 2))}`
      cell.textContent = far
      field.name(x, y, `${name(x, y)}, ${far} steps away`)
      sound('hit')
      if (shovels) { stage.say(`${far} ${far === 1 ? 'step' : 'steps'} away. ${shovels} ${shovels === 1 ? 'shovel' : 'shovels'} left.`); return }
      field.at(...chest).className = 'chest'
      stage.end({ score: chests, text: `The last shovel broke ${far} ${far === 1 ? 'step' : 'steps'} from the chest.` })
    }
  },
}
