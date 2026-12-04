/**
 * Everything personal lives here. Swap the name, ages, photos, captions
 * and notes below — every scene reads from this file.
 */

export const recipient = {
  name: 'Hafsu',
  fromAge: 18,
  toAge: 19,
}

/** Optional ambient loop. Leave empty to use the built-in generated music-box melody. */
export const audio = {
  src: '',
  volume: 0.5,
}

/** Master photo pool — Hafsu's 15 photos from public/. */
export const photos: string[] = [
  '/1.jpg',
  '/2.jpg',
  '/3.jpg',
  '/4.jpg',
  '/5.jpg',
  '/6.jpg',
  '/7.jpg',
  '/8.jpg',
  '/9.jpg',
  '/10.jpg',
  '/11.jpg',
  '/12.jpg',
  '/13.jpg',
  '/14.jpg',
  '/15.jpg',
]

/** Extra pool reused smoothly in the ribbon & galaxy (all Hafsu's photos). */
export const lifestylePhotos: string[] = [
  '/1.jpg',
  '/4.jpg',
  '/7.jpg',
  '/10.jpg',
  '/13.jpg',
  '/14.jpg',
  '/15.jpg',
]

/* ---------- Scene 1 ---------- */
export const intro = {
  rollingLabel: 'Counting the years',
  settledLabel: 'Tap 18 to welcome 19',
}

/* ---------- Scene 2 ---------- */
export const celebration = {
  headline: 'Happy Birthday',
  hint: 'Tap anywhere to continue',
}

/* ---------- Scene 3 ---------- */
export const editorial = {
  label: `No. ${recipient.toAge} • Puttina Roju Subhakankshalu`,
  lines: ['Happy', 'Birthday'],
  subtitle:
    "Welcome to 19, Hafsu! May this year bring endless chirunavvu, big wins, and every dream you're chasing.",
  /** 22 photos travel along the loop-de-loop ribbon. */
  ribbon: Array.from({ length: 22 }, (_, i) => photos[i % photos.length]),
}

/* ---------- Scene 4 ---------- */
export const polaroids: { src: string; caption: string }[] = [
  { src: photos[0], caption: 'Pure Sunshine ☀️' },
  { src: photos[1], caption: 'Iconic Vibe 😎' },
  { src: photos[2], caption: 'Chirunavvu 🌸' },
  { src: photos[3], caption: 'Main Character ✨' },
  { src: photos[4], caption: 'Nuvvu Super! 💫' },
  { src: photos[5], caption: 'Queen Energy 👑' },
  { src: photos[6], caption: 'Golden Soul 💛' },
  { src: photos[7], caption: 'Unstoppable 🔥' },
  { src: photos[8], caption: '19 & Shining 🎂' },
]

/* ---------- Scene 5 ---------- */
export const scrapbook = {
  coverTitle: 'Sketchbook',
  coverSubtitle: `for ${recipient.name}, turning ${recipient.toAge}`,
  spread1: {
    polaroid: { src: photos[9], caption: 'that iconic smile' },
    quote:
      'Puttina Roju Subhakankshalu, Hafsu! Having a friend like you makes every ordinary day brighter and warmer.',
    minis: [photos[10], photos[11], photos[12]],
    redNote: 'May your chirunavvu never fade, today and always...',
  },
  spread2: {
    polaroid: { src: photos[13], caption: 'golden hour' },
    note: 'Some friends are truly rare. You bring laughter, warmth, and good energy everywhere you go.',
    rightNote: 'A little bouquet of wishes for 19 — health, peace, and every single dream coming true.',
  },
  spread3: {
    polaroids: [photos[14], photos[0]],
    redCaption: 'good vibes, on repeat ♡',
    collage: [photos[1], photos[2], photos[3], photos[4]],
    notes: ['cheers to 19!', 'mana best memories'],
  },
  backNote: 'to many more amazing years, Hafsu...',
}

/* ---------- Scene 6 ---------- */
export const galaxy: { src: string; caption: string }[] = [
  { src: photos[0], caption: 'that laugh' },
  { src: photos[1], caption: 'good vibes only' },
  { src: photos[2], caption: 'late-night talks' },
  { src: photos[3], caption: 'birthday star' },
  { src: photos[4], caption: 'golden moments' },
  { src: photos[5], caption: 'always shining' },
  { src: photos[6], caption: 'pure joy' },
  { src: photos[7], caption: 'unfiltered smiles' },
  { src: photos[8], caption: 'nuvvu super' },
  { src: photos[9], caption: 'brave & bright' },
  { src: photos[10], caption: 'little moments' },
  { src: photos[11], caption: 'big dreams ahead' },
  { src: photos[12], caption: 'bestie energy' },
  { src: photos[14], caption: 'happy 19th, hafsu' },
]

export const sceneTitles = [
  'Countdown',
  'Celebrate',
  'Greeting',
  'Memory board',
  'Sketchbook',
  'Galaxy',
] as const
