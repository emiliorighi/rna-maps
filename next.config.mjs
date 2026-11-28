// GitHub Pages build: GITHUB_PAGES=true (set by the workflow) -> static export under /<repo>.
const isPages = process.env.GITHUB_PAGES === 'true'
const basePath = isPages ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1] ?? ''}` : ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  ...(isPages ? { output: 'export', basePath, trailingSlash: true } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // The CRG server hosting the bigWigs supports byte ranges but sends NO CORS headers, so a browser-side
  // JBrowse cannot fetch them directly. Locally (and on any Node host) proxy them same-origin; the Range
  // header and 206 responses pass straight through. Static export cannot rewrite: use NEXT_PUBLIC_BW_BASE.
  ...(isPages
    ? {}
    : {
        async rewrites() {
          return [{ source: '/bw/:path*', destination: 'https://public-docs.crg.es/:path*' }]
        },
      }),
}

export default nextConfig
