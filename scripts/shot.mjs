// Uso: node scripts/shot.mjs <ruta> <salida.png> [acciones-js]
import { chromium } from 'playwright'
const [route = '/login', out = 'shot.png', script] = process.argv.slice(2)
const base = process.env.BASE ?? 'http://localhost:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1 })
await page.goto(`${base}/#${route}`)
await page.waitForLoadState('networkidle')
await page.evaluate(() => document.fonts.ready)
if (script) await new Function('page', `return (async () => { ${script} })()`)(page)
await page.waitForTimeout(200)
await page.screenshot({ path: out })
await browser.close()
