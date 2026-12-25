// Every game in the cartridge. The pages, the menu and the scores all use this list.
// unit: what the score counts. less: true when a smaller number is better.

export const SHELVES = [
  { id: 'strategy', name: 'Strategy', line: 'Think two moves ahead. The computer does.' },
  { id: 'adventure', name: 'Adventure', line: 'Caves, rivers, a desert and one mountain.' },
  { id: 'action', name: 'Action', line: 'Fast hands, short rounds, one more try.' },
  { id: 'mystery', name: 'Mystery', line: 'Somebody lies, something is gone, a safe is locked.' },
  { id: 'puzzles', name: 'Puzzles', line: 'No clock pushes you. Only your own best.' },
]

const game = (shelf, id, name, line, how, unit, less) => ({ shelf, id, name, line, how, unit, less })

export const GAMES = [
  game('strategy', 'drop-four', 'Drop Four', 'Get four in a row before the computer does.', 'Choose a column, and your disc falls to the lowest free spot. Four in a row wins, in any direction. You start. Each win in a row makes the computer look further ahead.', 'wins in a row'),
  game('strategy', 'flip-side', 'Flip Side', 'Trap their discs between yours and they change sides.', 'Place a disc so that a line of dark discs lies between two of yours. They all turn. Corners can never be turned back. The score is how many discs you have at the end.', 'discs'),
  game('strategy', 'last-stick', 'Last Stick', 'Take sticks from one row. Whoever takes the last one loses.', 'Click a stick to take it and every stick to its right. You can only take from one row in a turn. Make the computer take the last stick.', 'wins in a row'),
  game('strategy', 'fence-off', 'Fence Off', 'Close the fourth side of a field and it is yours.', 'Click between two posts to build a fence. If you close a field you get it, and you go again. Do not build the third side for the computer.', 'fields'),
  game('strategy', 'hidden-fleet', 'Hidden Fleet', 'Find five boats under the water with as few shots as you can.', 'Click a square to shoot. Red is a hit, and a boat sinks when every part is hit. The boats are 5, 4, 3, 3 and 2 squares long and never touch.', 'shots', true),
  game('strategy', 'tower-road', 'Tower Road', 'Build towers next to the road and stop what comes along it.', 'Choose a tower, then click a green field to build it. Every enemy you stop pays for more. Twenty get through and it is over.', 'waves'),

  game('adventure', 'lantern-cave', 'Lantern Cave', 'Find the key in the dark, then the door.', 'Move with the arrow keys, or swipe. You only see as far as your lantern shines. Bats move when you move. Hearts and coins lie around, and every cave goes deeper.', 'coins'),
  game('adventure', 'river-raft', 'River Raft', 'Steer between the rocks and pick up the lost bags.', 'Left and right steer the raft. A bag is worth 10, and every rock costs one of your three planks. The river gets faster.', 'points'),
  game('adventure', 'summit', 'Summit', 'Jump from ledge to ledge and do not look down.', 'You jump by yourself. Left and right move you, and you can leave on one side and come back on the other. Cracked ledges hold only once.', 'metres'),
  game('adventure', 'caravan', 'Caravan', 'Cross the desert with six camels and not quite enough water.', 'Each day you choose: walk, hurry, rest or look for water. Things happen on the way. Bring as much of your cargo as you can to the city.', 'gold'),
  game('adventure', 'buried', 'Buried', 'Dig for the chest. The compass tells you how far it is.', 'Click a square to dig. The number says how many steps away the chest is, up, down, left and right. You have ten shovels for as many chests as you can find.', 'chests'),
  game('adventure', 'firefly', 'Firefly Wood', 'Collect the lights before the owl hears you.', 'Move with the arrow keys or by holding the pointer. Running is loud, and the owl flies to the last sound. Stand still and it loses you.', 'lights'),

  game('action', 'brick-yard', 'Brick Yard', 'Keep the ball up until the wall is down.', 'Move the bat with the mouse, your finger or the arrow keys. The edge of the bat sends the ball off at an angle. Three balls.', 'points'),
  game('action', 'rock-belt', 'Rock Belt', 'Turn, push and shoot. Big rocks break into small ones.', 'Left and right turn, up pushes, space shoots. You keep drifting, so brake by turning around. Three ships.', 'points'),
  game('action', 'noodle', 'Long Noodle', 'Eat, grow, and do not bite yourself.', 'Change direction with the arrow keys, or swipe. The noodle never stops, and every bite makes it longer and a bit faster.', 'bites'),
  game('action', 'lane-dash', 'Lane Dash', 'Four lanes, no brakes.', 'Left and right change the lane. Pick up fuel, or the tank runs dry. Passing close to a car gives extra points.', 'points'),
  game('action', 'paper-plane', 'Paper Plane', 'Tap to climb. Stop tapping to fall.', 'Press space, click or tap to give the plane a push. Fly through the open windows.', 'windows'),
  game('action', 'mole-patrol', 'Mole Patrol', 'Hit the moles. Spare the rabbits.', 'Click a mole before it goes down again, or press the number on its hole. A rabbit costs you 5 points. You have 45 seconds.', 'points'),

  game('mystery', 'one-liar', 'One Liar', 'Four people talk. Exactly one of them lies.', 'Read what everyone says. One person took it, and one person lies, which may be the same one. Click who took it. Three wrong answers end the round.', 'cases'),
  game('mystery', 'safe-cracker', 'Safe Cracker', 'Four digits. The safe clicks when you get close.', 'Guess the code. A full light is the right digit in the right place, a half light is the right digit in the wrong place. No digit appears twice. You have eight tries.', 'tries', true),
  game('mystery', 'secret-letter', 'Secret Letter', 'Every letter was swapped for another one. Read it anyway.', 'Click a letter, then type what you think it stands for. It changes everywhere at once. Short words are the best start.', 'seconds', true),
  game('mystery', 'whats-gone', "What's Gone?", 'Look around the room. Then something is missing.', 'Remember the things on the shelf. The light goes out, and one of them is gone. Choose which. Every round has more things and less time.', 'rounds'),
  game('mystery', 'same-print', 'Same Print', 'Which of the six fingerprints is the one from the glass?', 'Compare the lines and click the print that is exactly the same. The others differ in one spot. Three mistakes and the case is closed.', 'matches'),
  game('mystery', 'stolen-cake', 'The Stolen Cake', 'Who, where and with what? Ask until only one answer is left.', 'Name a person, a room and a tool. You learn how many of the three are right, but not which. Cross out what cannot be true, and solve it in as few questions as you can.', 'questions', true),

  game('puzzles', 'double-up', 'Double Up', 'Push equal tiles together and see how far you get.', 'All tiles slide when you press an arrow key or swipe. Two equal tiles become one with double the number. The game ends when nothing can move.', 'points'),
  game('puzzles', 'quiet-field', 'Quiet Field', 'Open every square that has no mine under it.', 'A number says how many mines are around it. Press F or hold a square to put a flag on it. The first square is always safe.', 'seconds', true),
  game('puzzles', 'fifteen', 'Fifteen', 'One gap, fifteen tiles. Put them in order.', 'Click a tile next to the gap, or use the arrow keys to push one into it.', 'moves', true),
  game('puzzles', 'all-off', 'All Off', 'Every switch also changes its neighbours. Get the house dark.', 'Click a window to switch it and the ones above, below, left and right of it. Every house can be solved.', 'houses'),
  game('puzzles', 'box-room', 'Box Room', 'Push the boxes onto the marks. You cannot pull.', 'Move with the arrow keys, or swipe. Press Z to take back a step and R to start the room again.', 'rooms'),
  game('puzzles', 'nine-rooms', 'Nine Rooms', 'Every row, column and room holds 1 to 9 once.', 'Click a square and type a number. A wrong number turns red. Three mistakes end the game.', 'seconds', true),
].map((found, i) => ({ ...found, number: i + 1 }))

export const byId = Object.fromEntries(GAMES.map(found => [found.id, found]))
const ONE = { 'wins in a row': 'win', waves: 'wave', metres: 'metre', bites: 'bite', cases: 'case', tries: 'try', moves: 'move', houses: 'house', matches: 'match', gold: 'gold' }
export const count = (number, unit) => {
  if (unit === 'seconds') return `${Math.floor(number / 60)}:${String(Math.round(number) % 60).padStart(2, '0')}`
  return `${number.toLocaleString('en-US')} ${number === 1 ? ONE[unit] ?? unit.replace(/s$/, '') : unit}`
}
