/** Sub-path the app is served under (GitHub Pages project sites live at /<repo>). Empty in dev. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * Where the browser fetches bigWigs from. Default: the same-origin /bw proxy (next.config.mjs rewrite).
 * A static host cannot rewrite, so set NEXT_PUBLIC_BW_BASE: the Docker image uses the nginx proxy
 * (/rna-maps/api/bw, see deploy/nginx.conf). Paths are appended as-is; a value starting with "/" is
 * resolved against the current origin.
 */
export const BW_BASE = process.env.NEXT_PUBLIC_BW_BASE ?? ''
