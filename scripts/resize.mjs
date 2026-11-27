// Uso: node scripts/resize.mjs <entrada.png> <salida.webp> <ancho>
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
const [inp, out, w] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const p = await b.newPage()
const data = 'data:image/png;base64,' + readFileSync(inp).toString('base64')
const res = await p.evaluate(async ({ data, w }) => {
  const img = new Image(); img.src = data; await img.decode()
  const c = document.createElement('canvas'); c.width = w; c.height = Math.round(img.height * w / img.width)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/webp', 0.9)
}, { data, w: Number(w) })
writeFileSync(out, Buffer.from(res.split(',')[1], 'base64'))
await b.close()
