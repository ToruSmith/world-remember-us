import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { createScene, images, FRAMES, FPS } from './scene.mjs'

const { createCanvas, loadImage } = createRequire(import.meta.url)('@napi-rs/canvas')
const media = name => fileURLToPath(new URL('./media/' + name, import.meta.url))
const canvas = createCanvas(1280, 720)
const assets = {}
for (const name of images) assets[name] = await loadImage(media('img/' + name + '.webp'))
const draw = createScene(canvas, createCanvas, assets,
  JSON.parse(await readFile(media('bands.json'), 'utf8')),
  await readFile(media('song.lrc'), 'utf8'))

if (process.argv.includes('--check')) {
  const times = [0, 3, 11, 16, 20, 22.7, 28.4, 37, 39, 49, 52.6, 62.8, 64,
    67, 70, 74, 77, 83.8, 94.7, 99, 116, 124, 134, 138.8]
  for (const t of times) {
    draw(t)
    if (canvas.data().length !== 1280 * 720 * 4) throw Error('Bad frame at ' + t)
  }
  console.log('DUET checked ' + times.length + ' frames')
} else {
  for (let i = 0; i < FRAMES; i++) {
    draw(i / FPS)
    if (!process.stdout.write(canvas.data())) await once(process.stdout, 'drain')
    if (i % 300 === 0) console.error(i + ' / ' + FRAMES)
  }
}
