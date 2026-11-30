/** Sub-path the app is served under (GitHub Pages project sites live at /<repo>). Empty in dev. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * Where the browser fetches bigWigs from. Default: the same-origin /bw proxy (next.config.mjs rewrite).
 * A static host cannot proxy, so set NEXT_PUBLIC_BW_BASE to a CORS-enabled proxy (see worker/bw-proxy.js);
 * paths are appended as-is. A value starting with "/" is resolved against the current origin.
 */
export const BW_BASE = process.env.NEXT_PUBLIC_BW_BASE ?? ''
