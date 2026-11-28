// Checks every bigWig in the manifest: HTTP range support, bigWig magic, and CORS.
// Run: npm run check-urls   (optionally: node scripts/check-urls.mjs http://localhost:3000 to test the proxy)
import { readFileSync, writeFileSync } from 'node:fs'

const { host, tracks } = JSON.parse(
  readFileSync(new URL('../lib/data/manifest.json', import.meta.url), 'utf8'),
)
const base = process.argv[2] ? `${process.argv[2].replace(/\/$/, '')}/bw` : host
const origin = 'http://localhost:3000'
const MAGIC = '26fc8f88' // bigWig magic 0x888FFC26, little-endian

async function check(t) {
  const res = await fetch(base + t.path, { headers: { Range: 'bytes=0-3', Origin: origin } })
  const bytes = Buffer.from(await res.arrayBuffer())
  return {
    id: t.id,
    status: res.status,
    magic: bytes.toString('hex') === MAGIC,
    size: Number(res.headers.get('content-range')?.split('/')[1] ?? 0),
    cors: res.headers.get('access-control-allow-origin') ?? '-',
  }
}

const results = []
const queue = [...tracks]
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let t; (t = queue.pop()); ) results.push(await check(t).catch((e) => ({ id: t.id, status: String(e) })))
  }),
)
const count = (f) => results.filter(f).length
console.log(`target: ${base}`)
console.log(`${results.length} files | 206 Partial Content: ${count((r) => r.status === 206)} | valid bigWig magic: ${count((r) => r.magic)}`)
console.log(`Access-Control-Allow-Origin present: ${count((r) => r.cors !== '-')} (values: ${[...new Set(results.map((r) => r.cors))]})`)
console.log(`total size: ${(results.reduce((s, r) => s + (r.size || 0), 0) / 1e9).toFixed(1)} GB`)
// Persist per-file sizes (from Content-Range) so the datasets page can show them; only when checking the real host.
if (!process.argv[2] && results.every((r) => r.size)) {
  const byId = Object.fromEntries(tracks.map((t) => [t.id, t.path]))
  const sizes = Object.fromEntries(results.sort((a, b) => a.id.localeCompare(b.id)).map((r) => [byId[r.id], r.size]))
  writeFileSync(new URL('../data/metadata/sizes.json', import.meta.url), JSON.stringify(sizes, null, 1) + '\n')
  console.log('wrote data/metadata/sizes.json')
}
const bad = results.filter((r) => r.status !== 206 || !r.magic)
if (bad.length) { console.log('FAILING:', bad); process.exit(1) }
