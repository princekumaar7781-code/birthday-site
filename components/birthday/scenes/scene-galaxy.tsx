'use client'

import { Billboard, OrbitControls, Sparkles, Stars } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { seeded, sized } from '@/lib/photo'
import { galaxy, recipient } from '@/src/data/memories'

const CARD_W = 1.6
const CARD_H = CARD_W * 1.22

/** Paints a Polaroid (frame, photo, handwritten caption) into a canvas texture. */
function usePolaroidTexture(src: string, caption: string) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    let cancelled = false
    let tex: THREE.CanvasTexture | null = null
    let drawn = false
    const img = new Image()
    img.crossOrigin = 'anonymous'

    const draw = async () => {
      if (drawn || cancelled || !img.naturalWidth) return
      drawn = true
      const family = getComputedStyle(document.documentElement).getPropertyValue('--font-caveat').trim() || 'cursive'
      await document.fonts.load(`600 64px ${family}`).catch(() => undefined)
      if (cancelled) return
      const W = 512
      const H = Math.round(W * 1.22)
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const ctx = c.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = '#fdfcf9'
      ctx.fillRect(0, 0, W, H)
      const pad = 26
      const size = W - pad * 2
      ctx.drawImage(img, pad, pad, size, size)
      ctx.fillStyle = '#1a1a1a'
      ctx.font = `600 58px ${family}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(caption, W / 2, pad + size + (H - pad - size) / 2)
      tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 2
      tex.needsUpdate = true
      setTexture(tex)
    }

    img.onload = draw
    img.src = sized(src, 512)
    if (img.complete && img.naturalWidth > 0) {
      void draw()
    }

    return () => {
      cancelled = true
      img.onload = null
      tex?.dispose()
    }
  }, [src, caption])

  return texture
}

function useGlowTexture() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,240,215,0.75)')
    g.addColorStop(0.45, 'rgba(255,225,180,0.2)')
    g.addColorStop(1, 'rgba(255,225,180,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

interface CardProps {
  src: string
  caption: string
  position: [number, number, number]
  phase: number
  glow: THREE.Texture
}

function MemoryCard({ src, caption, position, phase, glow }: CardProps) {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const texture = usePolaroidTexture(src, caption)

  useFrame(({ clock }, dt) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.position.y = position[1] + Math.sin(t * 0.6 + phase) * 0.35
    const target = hovered ? 1.18 : 1
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, target, 6, dt))
  })

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  if (!texture) return null

  return (
    <group ref={group} position={position}>
      <Billboard>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[CARD_W * 2.2, CARD_H * 2]} />
          <meshBasicMaterial
            map={glow}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={hovered ? 0.9 : 0.45}
          />
        </mesh>
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
          }}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry args={[CARD_W, CARD_H]} />
          <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Billboard>
    </group>
  )
}

function Memories() {
  const glow = useGlowTexture()
  const items = useMemo(
    () =>
      galaxy.map((m, i) => {
        const r = (s: number) => seeded(i, s + 40)
        const angle = (i / galaxy.length) * Math.PI * 2 + r(1) * 0.4
        const radius = 4.5 + r(2) * 6
        return {
          ...m,
          position: [Math.cos(angle) * radius, (r(3) - 0.5) * 6, Math.sin(angle) * radius] as [number, number, number],
          phase: r(4) * Math.PI * 2,
        }
      }),
    [],
  )
  return (
    <>
      {items.map((m, i) => (
        <MemoryCard key={i} src={m.src} caption={m.caption} position={m.position} phase={m.phase} glow={glow} />
      ))}
    </>
  )
}

export function SceneGalaxy() {
  return (
    <div className="relative h-full w-full bg-space">
      <Canvas
        camera={{ position: [0, 1.5, 17], fov: 55, near: 0.1, far: 400 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'default' }}
        onCreated={({ gl }) => gl.setClearColor('#050814')}
        aria-label="A 3D galaxy of photo memories. Drag to orbit, pinch or scroll to zoom."
      >
        <fog attach="fog" args={['#050814', 22, 70]} />
        <Stars radius={90} depth={70} count={3500} factor={4.5} saturation={0} fade speed={1.2} />
        <Sparkles count={160} scale={[26, 14, 26]} size={2.2} speed={0.35} color="#ffe6b8" opacity={0.7} />
        <Suspense fallback={null}>
          <Memories />
        </Suspense>
        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          autoRotate
          autoRotateSpeed={0.45}
          enablePan={false}
          minDistance={3}
          maxDistance={30}
          rotateSpeed={0.6}
          zoomSpeed={0.8}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-8 flex flex-col items-center gap-2 px-6 text-center">
        <motion.p
          className="font-serif text-3xl italic text-ivory sm:text-5xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.4 }}
        >
          {`A galaxy of you, ${recipient.name}`}
        </motion.p>
        <motion.p
          className="text-[10px] font-semibold uppercase tracking-[0.45em] text-ivory/45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1 }}
        >
          {'Drag to orbit · pinch or scroll to zoom'}
        </motion.p>
      </div>
    </div>
  )
}
