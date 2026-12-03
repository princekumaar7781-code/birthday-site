/** Requests a smaller rendition of Unsplash images; other URLs pass through untouched. */
export function sized(url: string, w: number, h = w) {
  if (!url.includes('images.unsplash.com')) return url
  try {
    const u = new URL(url)
    u.searchParams.set('w', String(w))
    u.searchParams.set('h', String(h))
    u.searchParams.set('fit', 'crop')
    return u.toString()
  } catch {
    return url
  }
}

/** Deterministic pseudo-random so server and client renders match. */
export function seeded(i: number, salt = 1) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
