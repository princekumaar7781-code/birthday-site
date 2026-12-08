import { forwardRef, type ReactNode } from 'react'
import { recipient, scrapbook } from '@/src/data/memories'
import { Gingham, MiniPolaroid, Piece, RansomWord, RedStar, Stamp, Sticker, Tape, Vinyl, u } from './pieces'

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0.4 0 0 0 0 0.33 0 0 0 0 0.22 0 0 0 0.22 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

interface PageProps {
  children: ReactNode
  side: 'left' | 'right'
  hard?: boolean
  dark?: boolean
}

const Page = forwardRef<HTMLDivElement, PageProps>(function Page({ children, side, hard, dark }, ref) {
  const spineShade =
    side === 'left'
      ? 'linear-gradient(to left, rgba(0,0,0,0.18), transparent 9%)'
      : 'linear-gradient(to right, rgba(0,0,0,0.18), transparent 9%)'
  return (
    <div ref={ref} data-density={hard ? 'hard' : 'soft'} className="overflow-hidden">
      <div
        className="relative size-full overflow-hidden"
        style={{
          backgroundColor: dark ? '#1c1f33' : '#f3ecdf',
          backgroundImage: `${spineShade}, ${PAPER_GRAIN}`,
        }}
      >
        {children}
      </div>
    </div>
  )
})

const { spread1, spread2, spread3 } = scrapbook

export function buildPages() {
  return [
    <Page key="cover" side="right" hard>
      <Gingham className="absolute bottom-0 right-0 size-[34%]" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
      <Piece x={6} y={5} w={36} rot={-10} z={3}>
        <Sticker name="camera" alt="Vintage camera" />
      </Piece>
      <Piece x={66} y={4} w={28} rot={8} z={2}>
        <Sticker name="moon" alt="Full moon" />
      </Piece>
      <Piece x={56} y={17} w={18} rot={-6} z={4}>
        <Stamp src={spread1.minis[0]} label={String(recipient.toAge)} />
      </Piece>
      <Piece x={36} y={28} w={28} rot={4} z={6}>
        <Sticker name="bow" alt="White satin bow" />
      </Piece>
      <div className="absolute inset-x-[6%] top-[38%] z-5 flex flex-col items-center" style={{ gap: u(2) }}>
        <RansomWord text={scrapbook.coverTitle.slice(0, 6)} size={10} />
        <RansomWord text={scrapbook.coverTitle.slice(6)} size={10} />
        <p className="font-script text-charcoal/80" style={{ fontSize: u(5.5), marginTop: u(2) }}>
          {scrapbook.coverSubtitle}
        </p>
      </div>
      <Piece x={4} y={70} w={26} rot={-14} z={4}>
        <Sticker name="cherries" alt="Cherries" />
      </Piece>
      <Piece x={28} y={74} w={17} rot={9} z={3}>
        <Stamp src={spread1.minis[2]} label="♡" />
      </Piece>
      <Piece x={60} y={60} w={36} rot={10} z={4}>
        <Sticker name="bouquet" alt="Flowers" />
      </Piece>
    </Page>,

    <Page key="p1" side="left">
      <Piece x={64} y={3} w={30} rot={14} z={4}>
        <Sticker name="butterfly" alt="Butterfly" />
      </Piece>
      <Piece x={10} y={9} w={58} rot={-6} z={3}>
        <MiniPolaroid src={spread1.polaroid.src} caption={spread1.polaroid.caption} bottom={11} />
      </Piece>
      <Piece x={54} y={52} w={42} rot={4} z={5}>
        <Sticker name="kitten-fluffy" alt="Fluffy kitten" />
      </Piece>
      <div className="absolute inset-x-[9%] bottom-[7%] z-6 w-[52%]">
        <p className="font-serif italic leading-snug text-charcoal" style={{ fontSize: u(5.2) }}>
          {`“${spread1.quote}”`}
        </p>
      </div>
    </Page>,

    <Page key="p2" side="right">
      <Piece x={-4} y={4} w={62} rot={-8} z={1}>
        <Sticker name="map-scrap" shadow={false} />
      </Piece>
      <Piece x={44} y={44} w={62} rot={6} z={1}>
        <Sticker name="news-scrap" shadow={false} />
      </Piece>
      {spread1.minis.map((src, i) => (
        <Piece key={i} x={10 + i * 25} y={8 + i * 17} w={36} rot={[-8, 5, -3][i]} z={3 + i}>
          <div className="relative">
            <MiniPolaroid src={src} tape={false} bottom={6} />
            <div className="absolute -top-[14%] left-1/2 w-[46%] -translate-x-1/2">
              <Sticker name="bow-red" alt="" />
            </div>
          </div>
        </Piece>
      ))}
      <Piece x={6} y={62} w={34} rot={-6} z={2}>
        <div className="relative">
          <Sticker name="emblem" alt="Floral wreath" />
          <span className="absolute inset-0 flex items-center justify-center font-serif italic text-charcoal" style={{ fontSize: u(6) }}>
            {recipient.toAge}
          </span>
        </div>
      </Piece>
      <div className="absolute bottom-[8%] right-[7%] z-7 w-[50%] text-right">
        <p className="font-script leading-tight text-ink-red" style={{ fontSize: u(6.4) }}>
          {spread1.redNote}
        </p>
      </div>
    </Page>,

    <Page key="p3" side="left">
      <Gingham className="absolute bottom-0 left-0 h-[22%] w-[42%]" style={{ clipPath: 'polygon(0 0, 92% 8%, 100% 100%, 0 100%)' }} />
      <Piece x={62} y={4} w={30} rot={0} z={2}>
        <Sticker name="moon" alt="Moon" />
      </Piece>
      <Piece x={12} y={10} w={56} rot={7} z={3}>
        <MiniPolaroid src={spread2.polaroid.src} caption={spread2.polaroid.caption} bottom={11} />
      </Piece>
      <Piece x={6} y={6} w={22} rot={-18} z={5}>
        <Sticker name="bow" alt="Bow" />
      </Piece>
      <Piece x={44} y={62} w={54} rot={-3} z={4}>
        <Sticker name="kitten-ginger" alt="Ginger kitten" />
      </Piece>
      <div className="absolute left-[10%] top-[63%] z-6 w-[42%]">
        <p className="font-script leading-tight text-charcoal" style={{ fontSize: u(5.6) }}>
          {spread2.note}
        </p>
      </div>
    </Page>,

    <Page key="p4" side="right">
      <Piece x={18} y={6} w={64} rot={-4} z={3}>
        <Sticker name="bouquet" alt="Flower bouquet" />
      </Piece>
      <div className="absolute inset-x-[10%] top-[63%] z-4 text-center">
        <p className="font-serif italic leading-snug text-charcoal" style={{ fontSize: u(5) }}>
          {spread2.rightNote}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-2">
        <Sticker name="meadow" alt="Meadow of wildflowers" shadow={false} />
      </div>
    </Page>,

    <Page key="p5" side="left">
      <Piece x={-34} y={20} w={66} rot={0} z={1}>
        <div style={{ animation: 'spin-slow 14s linear infinite' }}>
          <Vinyl />
        </div>
      </Piece>
      <Piece x={36} y={6} w={44} rot={8} z={3}>
        <MiniPolaroid src={spread3.polaroids[0]} bottom={7} />
      </Piece>
      <Piece x={44} y={42} w={40} rot={-7} z={4}>
        <MiniPolaroid src={spread3.polaroids[1]} bottom={7} />
      </Piece>
      <Piece x={82} y={8} z={5}>
        <RedStar size={7} />
      </Piece>
      <Piece x={30} y={40} z={5}>
        <RedStar size={4.5} />
      </Piece>
      <Piece x={86} y={66} z={5}>
        <RedStar size={5.5} />
      </Piece>
      <Piece x={6} y={68} w={38} rot={-6} z={6}>
        <Sticker name="kitten-fluffy" alt="Kitten" />
      </Piece>
      <div className="absolute bottom-[8%] right-[8%] z-7 w-[46%] text-right">
        <p className="font-script leading-tight text-ink-red" style={{ fontSize: u(6.4) }}>
          {spread3.redCaption}
        </p>
      </div>
    </Page>,

    <Page key="p6" side="right">
      <Piece x={56} y={-2} w={40} rot={12} z={1}>
        <Sticker name="wildflowers" alt="" />
      </Piece>
      {spread3.collage.map((src, i) => {
        const layout = [
          { x: 8, y: 8, w: 46, rot: -5 },
          { x: 42, y: 20, w: 44, rot: 6 },
          { x: 12, y: 40, w: 42, rot: 4 },
          { x: 46, y: 50, w: 40, rot: -8 },
        ][i]
        return (
          <Piece key={i} {...layout} z={3 + i}>
            <div className="relative bg-[#fdfcf9]" style={{ padding: u(1.6), boxShadow: '0 4px 10px -3px rgba(40,25,10,0.4)' }}>
              <img src={src || '/placeholder.svg'} alt={`Collage memory ${i + 1}`} draggable={false} className="block aspect-[4/5] w-full object-cover" />
              <Tape rot={i % 2 ? 5 : -5} />
            </div>
          </Piece>
        )
      })}
      <Piece x={-6} y={74} w={36} rot={-10} z={8}>
        <Sticker name="bouquet" alt="" />
      </Piece>
      <Piece x={36} y={82} z={9}>
        <p className="font-script text-charcoal" style={{ fontSize: u(6) }}>
          {spread3.notes[0]}
        </p>
      </Piece>
      <Piece x={64} y={88} z={9} rot={-4}>
        <p className="font-script text-ink-red" style={{ fontSize: u(6) }}>
          {spread3.notes[1]}
        </p>
      </Piece>
    </Page>,

    <Page key="back" side="left" hard dark>
      <Piece x={-8} y={6} w={64} rot={-8} z={1}>
        <div className="opacity-80">
          <Sticker name="sheet-music" shadow={false} />
        </div>
      </Piece>
      <Piece x={44} y={72} w={64} rot={6} z={1}>
        <div className="opacity-70">
          <Sticker name="sheet-music" shadow={false} />
        </div>
      </Piece>
      <Piece x={16} y={24} w={68} z={3}>
        <Vinyl label="#f2b8c6">
          <span className="font-script text-charcoal" style={{ fontSize: u(4.2) }}>
            {'♡'}
          </span>
        </Vinyl>
      </Piece>
      <Piece x={64} y={20} z={4} rot={14}>
        <span className="flex items-center justify-center rounded-full bg-blush font-sans font-black uppercase text-charcoal" style={{ fontSize: u(3), padding: `${u(1.6)} ${u(2.6)}` }}>
          {'side B'}
        </span>
      </Piece>
      <Piece x={10} y={64} z={4} rot={-12}>
        <span className="block text-blush" style={{ fontSize: u(10) }} aria-hidden="true">
          {'♥'}
        </span>
      </Piece>
      <Piece x={2} y={70} w={40} rot={-6} z={5}>
        <Sticker name="wildflowers" alt="Blue wildflowers" />
      </Piece>
      <div className="absolute inset-x-0 bottom-[9%] z-6 text-center">
        <p className="font-script text-ivory/90" style={{ fontSize: u(7) }}>
          {scrapbook.backNote}
        </p>
      </div>
    </Page>,
  ]
}
