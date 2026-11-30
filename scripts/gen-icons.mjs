// Генерує PNG-іконки PWA з public/icons/heart.svg.
// Запуск: npm run icons
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'

const dir = new URL('../public/icons/', import.meta.url)
const svg = await readFile(new URL('heart.svg', dir))

const out = (name) => new URL(name, dir).pathname

await sharp(svg).resize(192, 192).png().toFile(out('icon-192.png'))
await sharp(svg).resize(512, 512).png().toFile(out('icon-512.png'))
// iOS сам заокруглює кути, тож для apple-touch-icon — повний квадрат без rx.
const square = Buffer.from(svg.toString().replace('rx="112"', 'rx="0"'))
await sharp(square).resize(180, 180).png().toFile(out('apple-touch-icon.png'))
// Maskable: серце з запасом безпечної зони (~80%) на суцільному фоні.
const heart = await sharp(square).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#FFF7F2' } })
  .composite([{ input: heart, top: 56, left: 56 }])
  .png()
  .toFile(out('icon-512-maskable.png'))

console.log('Icons generated in public/icons/')
