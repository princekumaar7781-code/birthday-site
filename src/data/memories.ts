/**
 * Everything personal lives here. Swap the name, ages, photos, captions
 * and notes below — every scene reads from this file.
 */

const unsplash = (id: string, w = 800, h = w) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

export const recipient = {
  name: 'Sweety',
  fromAge: 24,
  toAge: 25,
}

/** Optional ambient loop. Leave empty to use the built-in generated music-box melody. */
export const audio = {
  src: '',
  volume: 0.5,
}

/** Master photo pool. Replace these IDs/URLs with your own pictures. */
export const photos: string[] = [
  unsplash('1494790108377-be9c29b29330'),
  unsplash('1438761681033-6461ffad8d80'),
  unsplash('1544005313-94ddf0286df2'),
  unsplash('1517841905240-472988babdf9'),
  unsplash('1529626455594-4ff0802cfb7e'),
  unsplash('1534528741775-53994a69daeb'),
  unsplash('1524504388940-b1c1722653e1'),
  unsplash('1488426862026-3ee34a7d66df'),
  unsplash('1531746020798-e6953c6e8e04'),
  unsplash('1502823403499-6ccfcf4fb453'),
  unsplash('1508214751196-bcfd4ca60f91'),
  unsplash('1487412720507-e7ab37603c6f'),
  unsplash('1500917293891-ef795e70e1f6'),
  unsplash('1515886657613-9f3515b0c78f'),
  unsplash('1516589178581-6cd7833ae3b2'),
  unsplash('1522673607200-164d1b6ce486'),
  unsplash('1496440737103-cd596325d314'),
  unsplash('1506863530036-1efeddceb993'),
  unsplash('1485893086445-ed75865251e0'),
  unsplash('1520813792240-56fc4a3765a7'),
  unsplash('1503185912284-5271ff81b9a8'),
  unsplash('1504703395950-b89145a5425b'),
  unsplash('1499952127939-9bbf5af6c51c'),
  unsplash('1525134479668-1bee5c7c6845'),
  unsplash('1526510747491-58f928ec870f'),
  unsplash('1541823709867-1b206113eafd'),
  unsplash('1546961329-78bef0414d7c'),
  unsplash('1552374196-c4e7ffc6e126'),
  unsplash('1474552226712-ac0f0961a954'),
]

/** Party / lifestyle accents mixed into the ribbon & galaxy. */
export const lifestylePhotos: string[] = [
  unsplash('1513201099705-a9746e1e201f'),
  unsplash('1530103862676-de8c9debad1d'),
  unsplash('1464349095431-e9a21285b5f3'),
  unsplash('1558636508-e0db3814bd1d'),
  unsplash('1518199266791-5375a83190b7'),
  unsplash('1557555187-23d685287bc3'),
  unsplash('1511988617509-a57c8a288659'),
]

/* ---------- Scene 1 ---------- */
export const intro = {
  rollingLabel: 'Counting the years',
  settledLabel: 'Tap the year to let it go',
}

/* ---------- Scene 2 ---------- */
export const celebration = {
  headline: 'Happy Birthday',
  hint: 'Tap anywhere to continue',
}

/* ---------- Scene 3 ---------- */
export const editorial = {
  label: `No. ${recipient.toAge}`,
  lines: ['Happy', 'Birthday'],
  subtitle: "May this year bring you closer to everything you're chasing.",
  /** ~22 photos travel along the loop-de-loop ribbon. */
  ribbon: Array.from({ length: 22 }, (_, i) =>
    i % 5 === 4 ? lifestylePhotos[(i / 5) | 0] : photos[i % photos.length],
  ),
}

/* ---------- Scene 4 ---------- */
export const polaroids: { src: string; caption: string }[] = [
  { src: photos[0], caption: 'Cutie 🥰' },
  { src: photos[3], caption: 'Baddie 😎' },
  { src: photos[4], caption: 'My Love ❤️' },
  { src: photos[7], caption: 'Beautiful 🌸' },
  { src: photos[9], caption: 'Dream Girl ✨' },
  { src: photos[11], caption: 'Sunshine ☀️' },
  { src: photos[13], caption: 'Queen 👑' },
  { src: photos[16], caption: 'Angel 👼' },
  { src: photos[19], caption: 'Forever 💫' },
]

/* ---------- Scene 5 ---------- */
export const scrapbook = {
  coverTitle: 'Sketchbook',
  coverSubtitle: `for ${recipient.name}, at ${recipient.toAge}`,
  spread1: {
    polaroid: { src: photos[2], caption: 'that look' },
    quote: 'You are the star in my dark and cold nights — shining and mesmerizing.',
    minis: [photos[5], photos[8], photos[12]],
    redNote: 'May the Universe always hide this smile in your...',
  },
  spread2: {
    polaroid: { src: photos[17], caption: 'golden hour' },
    note: 'Some people feel like home. You feel like a whole summer.',
    rightNote: 'Picked these for you, a little bouquet of every good day.',
  },
  spread3: {
    polaroids: [photos[20], photos[22]],
    redCaption: 'our song, on repeat ♡',
    collage: [photos[24], photos[25], photos[26], photos[21]],
    notes: ['more of this', 'always you'],
  },
  backNote: 'to be continued...',
}

/* ---------- Scene 6 ---------- */
export const galaxy: { src: string; caption: string }[] = [
  { src: photos[0], caption: 'that laugh' },
  { src: photos[1], caption: 'lake days' },
  { src: photos[6], caption: 'midnight talks' },
  { src: lifestylePhotos[1], caption: 'party girl' },
  { src: photos[10], caption: 'sunsets with you' },
  { src: photos[14], caption: 'us' },
  { src: photos[15], caption: 'the crew' },
  { src: photos[18], caption: 'rainy sundays' },
  { src: lifestylePhotos[4], caption: 'always' },
  { src: photos[23], caption: 'brave & bright' },
  { src: photos[27], caption: 'little moments' },
  { src: photos[28], caption: 'wanderlust' },
  { src: lifestylePhotos[6], caption: 'golden days' },
  { src: photos[5], caption: 'my favorite face' },
]

export const sceneTitles = [
  'Countdown',
  'Celebrate',
  'Greeting',
  'Memory board',
  'Sketchbook',
  'Galaxy',
] as const
