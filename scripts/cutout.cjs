const path = require('path')
const fs = require('fs')
const sharp = require(path.resolve(__dirname, '../node_modules/.pnpm/sharp@0.35.5_@types+node@24.10.4/node_modules/sharp'))

const RAW = path.resolve(__dirname, '../public/raw')
const OUT = path.resolve(__dirname, '../public/stickers')
fs.mkdirSync(OUT, { recursive: true })

const darkBg = new Set(['bow', 'cake', 'popper'])

async function run(name) {
  const { data, info } = await sharp(path.join(RAW, name + '.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const px = (i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
  const corners = (name === 'meadow' ? [0, w - 1, 0, w - 1] : [0, w - 1, (h - 1) * w, h * w - 1]).map(px)
  const bg = [0, 1, 2].map((c) => corners.reduce((a, p) => a + p[c], 0) / 4)
  const dist = (i) => {
    const p = px(i)
    return Math.sqrt((p[0] - bg[0]) ** 2 + (p[1] - bg[1]) ** 2 + (p[2] - bg[2]) ** 2)
  }
  const TOL = darkBg.has(name) ? 38 : 30
  const SOFT = 40
  const visited = new Uint8Array(w * h)
  const stack = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const i = stack.pop()
    if (visited[i]) continue
    const d = dist(i)
    if (d > TOL + SOFT) continue
    visited[i] = 1
    const a = d <= TOL ? 0 : Math.round(((d - TOL) / SOFT) * 255)
    data[i * 4 + 3] = Math.min(data[i * 4 + 3], a)
    if (d > TOL) continue
    const x = i % w
    const y = (i / w) | 0
    if (x > 0) stack.push(i - 1)
    if (x < w - 1) stack.push(i + 1)
    if (y > 0) stack.push(i - w)
    if (y < h - 1) stack.push(i + w)
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(path.join(OUT, name + '.webp'))
  console.log('ok', name)
}

;(async () => {
  for (const f of fs.readdirSync(RAW)) {
    const name = f.replace('.png', '')
    if (f.endsWith('.png') && (!process.env.ONLY || process.env.ONLY === name)) await run(name)
  }
})()
