import { GAMES, SHELVES } from './list.js'

const SITE = 'https://multicart-wahib.vercel.app'
const on = shelf => GAMES.filter(game => game.shelf === shelf.id)
const attr = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

function page({ path, title, about, body, script, shelf = '', image = 'share.jpg' }) {
  const here = `/${path}`.replace('index.html', '')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${attr(about)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(about)}">
  <meta property="og:url" content="${SITE}${here}">
  <meta property="og:image" content="${SITE}/${image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${SITE}${here}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/rubik.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  ${['site', ...(script ? [script] : [])].map(name => `<script type="module" src="/js/${name}.js"></script>`).join('\n  ')}
</head>
<body class="${shelf}">
  <a class="skip" href="#main">Skip to the page</a>
  <header class="top"><div class="wrap">
    <a class="brand" href="/"><i aria-hidden="true">30</i>Multicart</a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">
      ${SHELVES.map(({ id, name }) => `<a class="${id}" href="/${id}/"${shelf === id ? ' aria-current="page"' : ''}>${name}</a>`).join('\n      ')}
      <a href="/scores/"${here === '/scores/' ? ' aria-current="page"' : ''}>Scores</a>
      <a href="/account/" data-account${here === '/account/' ? ' aria-current="page"' : ''}>Log in</a>
    </nav>
  </div></header>
  <main id="main">${body}</main>
  <footer><div class="wrap"><p>Multicart, made by <a href="https://wahib-ejaz-portfolio.vercel.app">Wahib Ejaz</a></p><p><a href="https://github.com/WahibEjaz/multicart">Code on GitHub</a></p></div></footer>
</body>
</html>
`
}

const cart = ({ id, name, shelf }) => `<a class="cart ${shelf}" href="/play/${id}/"><span class="label"><img src="/labels/${id}.webp" width="320" height="320" alt="" loading="lazy"></span><b>${name}</b></a>`

const home = () => page({
  path: 'index.html', title: 'Multicart | 30 small games in one', script: '',
  about: '30 small games in the browser: strategy, adventure, action, mystery and puzzles. Nothing to install and nothing to pay.',
  body: `
  <section class="hero wrap">
    <div>
      <h1>Thirty small games in one box</h1>
      <p class="lead">Like the cartridge you had as a child, but every game on the list is really in there.</p>
      <p class="actions"><button type="button" class="btn" data-random>Surprise me</button></p>
    </div>
    <div class="shell">
      <div class="screen">
        <p><span class="by-key">Choose with the arrow keys</span><span class="by-touch">Tap a game to play</span></p>
        <ol data-menu>${GAMES.map(({ id, name, shelf, number }) => `<li><a class="${shelf}" href="/play/${id}/"><span>${String(number).padStart(2, '0')}</span>${name}</a></li>`).join('')}</ol>
      </div>
      <span class="grip" aria-hidden="true"></span>
    </div>
  </section>
  ${SHELVES.map(shelf => `<section class="shelf-row ${shelf.id}">
    <div class="wrap"><h2><a href="/${shelf.id}/">${shelf.name}</a></h2><p>${shelf.line}</p><div class="slot">${on(shelf).map(game => cart(game)).join('')}</div></div>
  </section>`).join('\n  ')}`,
})

const shelfPage = shelf => page({
  path: `${shelf.id}/index.html`, shelf: shelf.id, title: `${shelf.name} games | Multicart`, about: `${shelf.line} Six ${shelf.name.toLowerCase()} games to play in the browser: ${on(shelf).map(({ name }) => name).join(', ')}.`,
  body: `
  <div class="wrap head"><h1>${shelf.name}</h1><p class="lead">${shelf.line}</p></div>
  <ul class="wrap list">${on(shelf).map(({ id, name, line }) => `<li><a href="/play/${id}/"><img src="/labels/${id}.webp" width="320" height="320" alt="" loading="lazy"><span><b>${name}</b>${line}<em data-mine="${id}"></em></span></a></li>`).join('')}</ul>`,
})

const play = game => {
  const shelf = SHELVES.find(({ id }) => id === game.shelf)
  const others = on(shelf).filter(({ id }) => id !== game.id)
  return page({
    path: `play/${game.id}/index.html`, shelf: shelf.id, script: 'play', image: `labels/${game.id}.webp`, title: `${game.name} | Multicart`, about: `${game.line} ${game.how}`.slice(0, 158),
    body: `
  <h1 class="hide">${game.name}</h1>
  <div class="wrap play" data-game="${game.id}">
    <div class="machine">
      <div class="stage" data-stage></div>
      <div class="cover" data-cover><div class="sheet"><h2>${game.name}</h2><p>${game.how}</p><button type="button" class="btn" data-start disabled>Play</button></div></div>
      <p class="status" data-status role="status"></p>
    </div>
    <aside>
      <dl class="points"><div><dt>Score</dt><dd data-score>-</dd></div><div><dt>Your best</dt><dd data-best>-</dd></div></dl>
      <div class="buttons"><button type="button" data-pause disabled>Pause</button><button type="button" data-again>Start again</button><button type="button" data-mute>Turn sound off</button></div>
      <section><h2>Best players</h2><ol class="table" data-top><li class="none">Loading…</li></ol></section>
    </aside>
  </div>
  <section class="wrap more"><h2>On the same shelf</h2><div class="slot">${others.map(other => cart(other)).join('')}</div></section>`,
  })
}

const scores = () => page({
  path: 'scores/index.html', script: 'tables', title: 'Scores | Multicart', about: 'Your best scores in all 30 games, and the best players of each one.',
  body: `
  <div class="wrap head"><h1>Scores</h1><p class="lead" data-intro>Your best results are kept in this browser. Log in, and they also go into the tables for everyone.</p></div>
  <div class="wrap boards">${SHELVES.map(shelf => `<section class="${shelf.id}"><h2>${shelf.name}</h2><ul>${on(shelf).map(({ id, name }) => `<li><a href="/play/${id}/"><b>${name}</b><span data-lead="${id}">&nbsp;</span></a><strong data-mine="${id}"></strong></li>`).join('')}</ul></section>`).join('')}</div>`,
})

const account = () => page({
  path: 'account/index.html', script: 'account', title: 'Player | Multicart', about: 'Log in to put your scores in the tables.',
  body: '<div class="wrap player" data-player><p role="status">Loading…</p><noscript>The player page needs JavaScript.</noscript></div>',
})

const missing = () => page({ path: '404.html', title: 'Page not found | Multicart', about: 'This page does not exist.', body: '<div class="wrap head"><h1>No such cartridge</h1><p class="lead">The address may have a typing mistake.</p><p class="actions"><a class="btn" href="/">Back to the box</a></p></div>' })

export function all() {
  const paths = ['/', ...SHELVES.map(({ id }) => `/${id}/`), ...GAMES.map(({ id }) => `/play/${id}/`), '/scores/']
  return {
    'index.html': home(), 'scores/index.html': scores(), 'account/index.html': account(), '404.html': missing(),
    ...Object.fromEntries(SHELVES.map(shelf => [`${shelf.id}/index.html`, shelfPage(shelf)])),
    ...Object.fromEntries(GAMES.map(game => [`play/${game.id}/index.html`, play(game)])),
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${SITE}${path}</loc></url>`).join('')}</urlset>\n`,
  }
}
