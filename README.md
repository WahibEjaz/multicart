# Multicart

Thirty small games on one website, like the "100 games in 1" cartridges, except that every game on the list is really in there.

**Play:** https://multicart-wahib.vercel.app

| Strategy | Adventure | Action | Mystery | Puzzles |
|---|---|---|---|---|
| Drop Four | Lantern Cave | Brick Yard | One Liar | Double Up |
| Flip Side | River Raft | Rock Belt | Safe Cracker | Quiet Field |
| Last Stick | Summit | Long Noodle | Secret Letter | Fifteen |
| Fence Off | Caravan | Lane Dash | What's Gone? | All Off |
| Hidden Fleet | Buried | Paper Plane | Same Print | Box Room |
| Tower Road | Firefly Wood | Mole Patrol | The Stolen Cake | Nine Rooms |

- Keyboard, mouse and touch all work.
- Your best scores stay in the browser. With an account they also go into tables that everyone can see.
- Every category has its own page, and every game has its own address.

## How it is made

Plain JavaScript, HTML canvas and CSS, without a game engine. `build.mjs` makes the pages and puts every game in its own file, so a page only loads the game you play.

A game is one file in `src/games/`. It gets a stage with the drawing, the keys, the score and the end screen, and it only has to know its own rules:

```js
export default {
  size: [480, 480],              // leave it out for games made of buttons
  start(stage) {
    return {
      update(seconds) {},        // move things
      draw(p) {},                // paint them
      key(name) {},              // ArrowLeft, Space, a
    }
  },
}
```

`stage.score(12)` shows a score and `stage.end({ text })` finishes the round.

## The database

Players and scores are in a Firebase Realtime Database.

```
arcade/
  players/<player>            { name }
  scores/<game>/<player>      { name, score, at }
```

Everyone can read the tables. A player can only write their own score, under their own name. The rules are in `database.rules.json`.

The browser sends the score, so a person who knows how can send a wrong one. That is fine for a table among friends, but not for prizes.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

To use your own Firebase project, turn on Email/Password login, create a Realtime Database, put your config in `src/js/online.js` and publish `database.rules.json`.

## Add a game

1. Write `src/games/<name>.js`.
2. Add a line to `src/list.js`.
3. Put a picture in `public/labels/<name>.webp`.
