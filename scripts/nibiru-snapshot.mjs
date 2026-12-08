// One-off snapshot of the public nibiru.net/harta data into src/data/nibiru.json.
// Usage: node scripts/nibiru-snapshot.mjs <map-chunk.js>
// The map chunk is the Next.js script that holds the venue GeoJSON (download it from the
// /harta page once). Nothing is fetched at runtime.
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'

const src = fs.readFileSync(process.argv[2], 'utf8')
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname))
const osm = JSON.parse(fs.readFileSync(path.join(root, 'src/data/osm-local.json'), 'utf8'))
const { origin, mPerDeg } = osm

function literal(i) {
  let d = 0
  let str = false
  for (let j = i; j < src.length; j++) {
    const c = src[j]
    if (str) {
      if (c === '\\') j++
      else if (c === '"') str = false
      continue
    }
    if (c === '"') str = true
    else if (c === '{' || c === '[') d++
    else if (c === '}' || c === ']') {
      d--
      if (!d) return src.slice(i, j + 1)
    }
  }
  throw new Error('unterminated literal')
}

const evalLit = s => vm.runInNewContext(`(${s})`, {}, { timeout: 500 })
const loc = ([lon, lat]) => [+((lon - origin.lon) * mPerDeg.lon).toFixed(1), +(-(lat - origin.lat) * mPerDeg.lat).toFixed(1)]

const feats = new Map()
for (let from = 0; ; ) {
  const i = src.indexOf('{type:"Feature",properties:', from)
  if (i < 0) break
  from = i + 1
  try {
    const f = evalLit(literal(i))
    if (!feats.has(f.properties.id)) feats.set(f.properties.id, f)
  } catch {}
}

const info = {}
const re = /"(nib-[\w-]+)":\{name:"((?:[^"\\]|\\.)*)",description:"((?:[^"\\]|\\.)*)",category:"(\w+)"\}/g
for (let m; (m = re.exec(src)); ) info[m[1]] = { name: JSON.parse(`"${m[2]}"`), desc: JSON.parse(`"${m[3]}"`), category: m[4] }
const pinCat = evalLit(literal(src.indexOf('c={"nib-351":') + 2))

const out = { source: 'nibiru.net/harta public map, snapshot ' + new Date().toISOString().slice(0, 10), buildings: [], surfaces: [], trees: [], spheres: [], pois: [] }
for (const f of feats.values()) {
  const p = f.properties
  const g = f.geometry
  if (p.kind === 'surface') out.surfaces.push({ t: p.type, ring: g.coordinates[0].slice(0, -1).map(loc) })
  else if (p.kind === 'building') {
    const ring = g.coordinates[0].slice(0, -1).map(loc)
    out.buildings.push({ id: p.id, name: p.name, h: p.height_m ?? 4, model: p.model ?? null, ring })
    if (pinCat[p.id]) {
      const pos = [ring.reduce((a, q) => a + q[0], 0) / ring.length, ring.reduce((a, q) => a + q[1], 0) / ring.length].map(v => +v.toFixed(1))
      const i = info[p.id]
      out.pois.push({ id: p.id, name: i?.name ?? p.name, cat: pinCat[p.id], desc: i?.desc ?? '', pos })
    }
  } else if (p.kind === 'prop3d') {
    const pos = loc(g.coordinates)
    if (p.type === 'tree' || p.type === 'tree2') out.trees.push([...pos, p.type === 'tree' ? 0 : 1, p.height_m ?? 3])
    else out.spheres.push({ pos, h: p.height_m ?? 3, color: p.color ?? '#c1440e', dome: p.type === 'dome' })
  }
}
fs.writeFileSync(path.join(root, 'src/data/nibiru.json'), JSON.stringify(out))
console.log({ buildings: out.buildings.length, surfaces: out.surfaces.length, trees: out.trees.length, spheres: out.spheres.length, pois: out.pois.length })
