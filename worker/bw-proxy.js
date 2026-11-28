// Cloudflare Worker: CORS-enabling, range-preserving proxy for the CRG bigWigs.
// The origin (public-docs.crg.es) supports byte ranges but sends no Access-Control-* headers.
// Deploy:  npx wrangler deploy worker/bw-proxy.js --name rna-maps-bw --compatibility-date 2025-01-01
// Then set the repo variable BW_PROXY_URL to https://rna-maps-bw.<your-subdomain>.workers.dev
const ORIGIN = 'https://public-docs.crg.es'
const ALLOWED_PREFIX = '/rguigo/Data/' // only the datasets this app uses
const ALLOWED_ORIGINS = [/^https:\/\/[a-z0-9-]+\.github\.io$/, /^http:\/\/localhost(:\d+)?$/]

const cors = (origin) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
  Vary: 'Origin',
})

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') ?? ''
    if (!ALLOWED_ORIGINS.some((re) => re.test(origin))) return new Response('Forbidden', { status: 403 })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) })
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 })

    const url = new URL(request.url)
    if (!url.pathname.startsWith(ALLOWED_PREFIX) || url.pathname.includes('..')) return new Response('Not found', { status: 404 })

    const upstream = await fetch(ORIGIN + url.pathname, {
      method: request.method,
      headers: request.headers.has('Range') ? { Range: request.headers.get('Range') } : {},
    })
    const headers = new Headers(upstream.headers)
    for (const [k, v] of Object.entries(cors(origin))) headers.set(k, v)
    return new Response(upstream.body, { status: upstream.status, headers })
  },
}
