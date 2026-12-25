// Builds the website into dist/. Every page is plain HTML, and each game loads only on its own page.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build, context } from 'esbuild'
import { all } from './src/pages.mjs'

const OUT = 'dist'
await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })
await cp('public', OUT, { recursive: true })
for (const [path, html] of Object.entries(all())) {
  const file = `${OUT}/${path}`
  await mkdir(file.split('/').slice(0, -1).join('/'), { recursive: true })
  await writeFile(file, html)
}
await writeFile(`${OUT}/style.css`, `${await readFile('src/style.css')}\n${await readFile('src/games.css')}`)

const options = {
  entryPoints: ['src/js/site.js', 'src/js/play.js', 'src/js/account.js', 'src/js/tables.js'],
  outdir: `${OUT}/js`, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', loader: { '.svg': 'text' },
  define: { 'process.env.EMULATOR': JSON.stringify(process.env.EMULATOR ?? '') },
}
if (process.argv.includes('--serve')) {
  const { port } = await (await context(options)).serve({ servedir: OUT, port: 5173 })
  console.log(`http://localhost:${port}`)
} else {
  await build(options)
  console.log('Built into dist/')
}
