import { writeFileSync } from 'node:fs'
import qrcode from 'qrcode-generator'

const url = process.argv[2] ?? 'https://lively-sand-0e86efa0f.5.azurestaticapps.net'
const qr = qrcode(0, 'M')
qr.addData(url)
qr.make()
const n = qr.getModuleCount()
const q = 4
let d = ''
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`
const size = n + q * 2
writeFileSync('public/pitch/qr.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><title>${url}</title><rect width="${size}" height="${size}" fill="#fff"/><path fill="#08031f" d="${d}"/></svg>\n`)
const gif = qr.createDataURL(12, 4).split(',')[1]
writeFileSync('public/pitch/qr.gif', Buffer.from(gif, 'base64'))
console.log(`public/pitch/qr.svg + qr.gif -> ${url}`)
