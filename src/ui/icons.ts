// The HUD uses the same stepped edges as the world. Integer coordinates
// keep each icon legible at 1x and 2x without an external icon font.
const paths = {
  chest:'M3 2h10v1h2v2h1v9H0V5h1V3h2zM3 4v3h3V6h4v1h3V4zM2 9v3h12V9h-4v2H6V9zM7 7v2h2V7z',
  bell:'M7 0h2v2h2v1h2v3h1v5h2v2H0v-2h2V6h1V3h2V2h2zM6 4v1H5v2H4v3h2V7h1V5h3V4zM6 14h4v1H9v1H7v-1H6z',
  pause:'M3 2h4v12H3z M10 2h4v12h-4z',
  play:'M4 2h2v1h2v1h1v1h2v1h1v1h2v2h-2v1h-1v1H9v1H8v1H6v1H4z',
  sound:'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 6h1V5h1v1h1v4h-1v1h-1v-1h-1V9h1V7h-1z M12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
  mute:'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z',
  bag:'M5 1h6v1h1v2h2v2h1v8h-1v1H2v-1H1V6h1V4h2V2h1z M6 2v2h4V2z M3 6v2h3v1h4V8h3V6z M3 10v3h10v-3h-3v1H6v-1z',
  close:'M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z',
  skull:'M5 1h6v1h2v2h1v6h-1v1h-2v3h-1v-2H9v2H7v-2H6v2H5v-3H3v-1H2V4h1V2h2zM4 6v3h3V6zM9 6v3h3V6zM7 10v1h2v-1z',
  key:'M1 3h14v1h1v9H0V4h1zM1 5v7h14V5z M2 6h2v1H2zM5 6h2v1H5zM8 6h2v1H8zM11 6h2v1h-2z M3 8h2v1H3zM6 8h2v1H6zM9 8h2v1H9zM12 8h2v1h-2zM4 10h8v1H4z',
  arrow:'M2 7h8V5H8V3h3v2h2v1h1v1h1v2h-1v1h-1v1h-2v2H8v-2h2V9H2z',
  ash:'M8 0h1v2h1v2h1v3h1V5h1v2h1v5h-1v2h-2v1H5v-1H3v-2H2V8h1V6h1v2h1V6h1V4h1V3h1zM8 7v2H7v1H6v3h1v1h2v-1h1v-3H9V7z',
  heart:'M2 3h4v1h1v1h2V4h1V3h4v1h1v1h1v4h-1v1h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H1V9H0V5h1V4h1z',
  sword:'M12 1h3v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1h1v1h1v2H9v-1H8v-1H6v1H5v1H4v1H1v-3h1v-1h1v-1h1V8H3V7H2V5h2v1h1v1h1V6h1V5h1V4h1V3h1V2h2z',
  shield:'M7 1h2v1h3v1h2v7h-1v2h-2v1h-1v1H9v1H7v-1H6v-1H5v-1H3v-2H2V3h2V2h3zM8 3v10h1v-1h1v-1h1v-1h1V4h-2V3z',
  spark:'M7 0h2v4h1v1h1v1h2v1h3v2h-3v1h-2v1h-1v1H9v4H7v-4H6v-1H5v-1H3V9H0V7h3V6h2V5h1V4h1z M7 6v1H6v2h1v1h2V9h1V7H9V6z',
  tick:'M1 7h2v1h2v2h1V9h1V8h1V7h1V6h1V5h1V4h1V3h3v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3v-1H2V9H1z',
  book:'M1 2h5v1h1v1h2V3h1V2h5v1h1v10h-6v1H6v-1H0V3h1zM2 4v7h4v1h1V5H6V4zM14 4h-4v1H9v7h1v-1h4z',
  trophy:'M3 1h10v2h3v5h-1v1h-2v1h-3v2H9v1h3v2H4v-2h3v-1H6v-2H3V9H1V8H0V3h3zM1 5v2h1v1h2V5zM12 5v3h2V7h1V5z',
}
export type Icon = keyof typeof paths
export const icon = (id: Icon) => '<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges"><path d="'+paths[id]+'"/></svg>'
export const diamond = (extra='') => '<i class="gem '+extra+'"></i>'

export function crest() {
  return `<svg class="crest" viewBox="0 0 52 54" aria-hidden="true" shape-rendering="crispEdges">
  <path fill="#130f19" d="M22 0h8v2h4v1h4v2h4v3h4v3h2v5h3v18h-2v5h-3v4h-5v3h-5v2h-4v2h-3v3h-6v-3h-3v-2h-4v-2h-5v-3H6v-4H3v-5H1V16h3v-5h2V8h4V5h4V3h4V2h4z"/>
  <path fill="#876044" d="M21 2h10v2h6v2h4v3h3v3h2v5h3v16h-2v4h-3v4h-4v3h-5v2h-5v3h-2v2h-4v-2h-2v-3h-5v-2h-5v-3H8v-4H5v-4H3V17h3v-5h2V9h3V6h4V4h6z"/>
  <path fill="#d2a463" d="M21 3h10v2h6v2h4v2h-4V8h-6V6H21v2h-6v1h-4V7h4V5h6zM4 17h3v12H5v-6H4zM45 17h3v6h-1v6h-2zM19 44h14v2H19z"/>
  <path fill="#13131e" d="M20 5h12v2h5v2h3v3h3v4h2v17h-2v4h-3v3h-4v2H16v-2h-4v-3H9v-4H7V16h2v-4h3V9h3V7h5z"/>
  <path fill="#60303a" d="M20 7h12v2h4v2h3v4h3v5h1v11h-2v4h-3v3h-3v2H17v-2h-3v-3h-3v-4H9V20h1v-5h3v-4h3V9h4z"/>
  <path fill="#33202e" d="M20 9h12v2h4v2h2v4h2v13H12V17h2v-4h2v-2h4z"/>
  <path fill="#dcab68" d="M25 0h2v2h2v2h-6V2h2zM1 23h2v-2h2v7H3v-2H1zM51 23h-2v-2h-2v7h2v-2h2z"/>
  </svg>`
}
export const flourish = (cls='') => `<svg class="fin ${cls}" viewBox="0 0 62 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 5h47v1H0zM29 4h12v1H29zM34 6h7v1h-7zM38 3h5v1h-5zM42 2h4v1h-4zM46 1h3v1h-3zM39 7h4v1h-4zM43 8h3v1h-3zM46 9h3v1h-3zM46 5h3v1h-3zM49 4h2v3h-2zM51 3h3v5h-3zM52 2h1v7h-1zM55 5h6v1h-6zM58 4h1v3h-1z"/></svg>`
