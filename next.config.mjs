// Static export is used for GitHub Pages (GITHUB_PAGES=true, served under /<repo>) and for the Docker image
// (STATIC_EXPORT=true BASE_PATH=/rna-maps). Plain `next dev` / `next start` run as a normal Node app.
const isPages = process.env.GITHUB_PAGES === 'true'
const staticExport = isPages || process.env.STATIC_EXPORT === 'true'
const basePath = process.env.BASE_PATH ?? (isPages ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1] ?? ''}` : '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  ...(staticExport ? { output: 'export', trailingSlash: true } : {}),
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // The CRG server hosting the bigWigs supports byte ranges but sends NO CORS headers, so a browser-side
  // JBrowse cannot fetch them directly. Locally (and on any Node host) proxy them same-origin; the Range
  // header and 206 responses pass straight through. Static export cannot rewrite: use NEXT_PUBLIC_BW_BASE.
  ...(staticExport
    ? {}
    : {
        async rewrites() {
          return [{ source: '/bw/:path*', destination: 'https://public-docs.crg.es/:path*' }]
        },
      }),
}

export default nextConfig
