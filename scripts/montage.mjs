// Uso: node scripts/montage.mjs salida.png img1.png img2.png ... (en fila, escala 0.75)
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
const [out, ...imgs] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const p = await b.newPage()
const data = imgs.map((f) => 'data:image/png;base64,' + readFileSync(f).toString('base64'))
const res = await p.evaluate(async (data) => {
  const els = await Promise.all(data.map(async (d) => { const i = new Image(); i.src = d; await i.decode(); return i }))
  const s = 0.75, w = Math.round(402 * s), h = Math.round(874 * s)
  const c = document.createElement('canvas'); c.width = w * els.length + 8 * (els.length - 1); c.height = h
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
  els.forEach((im, i) => ctx.drawImage(im, i * (w + 8), 0, w, h))
  return c.toDataURL('image/png')
}, data)
writeFileSync(out, Buffer.from(res.split(',')[1], 'base64'))
await b.close()
