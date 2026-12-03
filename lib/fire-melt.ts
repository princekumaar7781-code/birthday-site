import gsap from 'gsap'

export interface GlyphBox {
  char: string
  rect: DOMRect
}

interface FireMeltOptions {
  glCanvas: HTMLCanvasElement
  fxCanvas: HTMLCanvasElement
  glyphs: GlyphBox[]
  fontFamily: string
  fontSize: number
  /** Called once the shader is painting, so the DOM glyphs can be hidden without a visual jump. */
  onReady: () => void
  onDone: () => void
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uText;
uniform sampler2D uGlow;
uniform float uProgress;
uniform float uTime;
uniform float uAspect;
uniform vec4 uBounds;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 local = (uv - uBounds.xy) / (uBounds.zw - uBounds.xy);
  vec2 np = vec2(uv.x * uAspect, uv.y) * 7.0;
  float n = fbm(np + vec2(0.0, -uTime * 0.9));

  float field = local.y * 0.75 + n * 0.5 + local.x * 0.15;
  float thr = uProgress * 1.7 - 0.15;
  float edge = field - thr;

  // Molten warp: just ahead of the burn line the glyph drips and wobbles upward.
  float heat = smoothstep(0.28, 0.0, edge) * step(0.0, edge) * step(0.001, uProgress);
  vec2 suv = uv + vec2((n - 0.5) * 0.018 * heat, -heat * 0.03 * (0.4 + n));
  float a = texture2D(uText, suv).a;
  float g = texture2D(uGlow, uv).a;

  vec3 base = vec3(0.965, 0.949, 0.918);
  vec3 cGold = vec3(1.0, 0.878, 0.4);
  vec3 cOrange = vec3(1.0, 0.6, 0.0);
  vec3 cRed = vec3(1.0, 0.302, 0.0);

  float t = clamp(edge / 0.16, 0.0, 1.0);
  vec3 fire = mix(cGold, cOrange, smoothstep(0.0, 0.3, t));
  fire = mix(fire, cRed, smoothstep(0.3, 0.65, t));
  vec3 col = mix(fire, base, smoothstep(0.65, 1.0, t));

  float alive = step(0.0, edge);
  float textA = a * alive;

  float started = step(0.001, uProgress);
  float glowAmt = g * exp(-abs(edge) * 12.0) * 1.3 * started;
  vec3 glowCol = mix(cOrange, cRed, 0.45);

  float flick = fbm(np * 1.8 + vec2(0.0, -uTime * 2.6));
  float tongue = texture2D(uText, uv + vec2(0.0, -0.02 * flick)).a * (1.0 - alive) * smoothstep(-0.09, 0.0, edge) * flick * 1.6 * started;

  vec3 outc = col * textA + glowCol * glowAmt + cGold * tongue;
  float outa = clamp(textA + glowAmt * 0.85 + tongue, 0.0, 1.0);
  gl_FragColor = vec4(outc, outa);
}`

interface Ember {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  sprite: number
  seed: number
}

function makeSprite(rgb: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,240,1)')
  g.addColorStop(0.18, `rgba(${rgb},0.95)`)
  g.addColorStop(0.5, `rgba(${rgb},0.25)`)
  g.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return c
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('[v0] shader error', gl.getShaderInfoLog(s))
  }
  return s
}

export function startFireMelt(opts: FireMeltOptions) {
  const { glCanvas, fxCanvas, glyphs, fontFamily, fontSize, onReady, onDone } = opts
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = window.innerWidth
  const H = window.innerHeight
  for (const c of [glCanvas, fxCanvas]) {
    c.width = Math.round(W * dpr)
    c.height = Math.round(H * dpr)
  }

  // --- Rasterise the glyphs exactly where the DOM drew them ---
  const drawGlyphs = (ctx: CanvasRenderingContext2D, glow: boolean) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.font = `900 ${fontSize}px ${fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#fff'
    if (glow) {
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = fontSize * 0.09 * dpr
    }
    const m = ctx.measureText('0')
    const asc = m.fontBoundingBoxAscent || fontSize * 0.968
    const desc = m.fontBoundingBoxDescent || fontSize * 0.251
    for (const { char, rect } of glyphs) {
      const baseline = rect.top + (rect.height - (asc + desc)) / 2 + asc
      ctx.fillText(char, rect.left + rect.width / 2, baseline)
      if (glow) ctx.fillText(char, rect.left + rect.width / 2, baseline)
    }
  }

  const textCanvas = document.createElement('canvas')
  textCanvas.width = glCanvas.width
  textCanvas.height = glCanvas.height
  const tctx = textCanvas.getContext('2d', { willReadFrequently: true })!
  drawGlyphs(tctx, false)

  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = Math.round(glCanvas.width / 2)
  glowCanvas.height = Math.round(glCanvas.height / 2)
  const gctx = glowCanvas.getContext('2d')!
  gctx.scale(0.5, 0.5)
  drawGlyphs(gctx, true)

  const minX = Math.min(...glyphs.map((g) => g.rect.left))
  const maxX = Math.max(...glyphs.map((g) => g.rect.right))
  const top = Math.min(...glyphs.map((g) => g.rect.top)) + fontSize * 0.15
  const bottom = Math.min(...glyphs.map((g) => g.rect.top)) + fontSize * 0.86

  // Points inside the glyphs, used to spawn embers along the burn line.
  const points: { x: number; y: number; ly: number; lx: number }[] = []
  const img = tctx.getImageData(0, 0, textCanvas.width, textCanvas.height).data
  const step = Math.max(3, Math.round(5 * dpr))
  for (let py = 0; py < textCanvas.height; py += step) {
    for (let px = 0; px < textCanvas.width; px += step) {
      if (img[(py * textCanvas.width + px) * 4 + 3] > 128) {
        const x = px / dpr
        const y = py / dpr
        points.push({ x, y, ly: (bottom - y) / (bottom - top), lx: (x - minX) / (maxX - minX) })
      }
    }
  }

  // --- WebGL setup ---
  const gl = glCanvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  let program: WebGLProgram | null = null
  let buffer: WebGLBuffer | null = null
  const textures: WebGLTexture[] = []
  let uniforms: Record<string, WebGLUniformLocation | null> = {}

  if (gl) {
    program = gl.createProgram()!
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    gl.useProgram(program)

    buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    ;[textCanvas, glowCanvas].forEach((src, i) => {
      const tex = gl.createTexture()!
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      textures.push(tex)
    })

    uniforms = Object.fromEntries(
      ['uText', 'uGlow', 'uProgress', 'uTime', 'uAspect', 'uBounds'].map((n) => [n, gl.getUniformLocation(program!, n)]),
    )
    gl.uniform1i(uniforms.uText, 0)
    gl.uniform1i(uniforms.uGlow, 1)
    gl.uniform1f(uniforms.uAspect, W / H)
    gl.uniform4f(uniforms.uBounds, minX / W, 1 - bottom / H, maxX / W, 1 - top / H)
    gl.viewport(0, 0, glCanvas.width, glCanvas.height)
    gl.clearColor(0, 0, 0, 0)
  }

  // --- Embers ---
  const fx = fxCanvas.getContext('2d')!
  const sprites = ['255,224,102', '255,153,0', '255,77,0'].map(makeSprite)
  const embers: Ember[] = []
  const scale = fontSize / 320

  const spawn = (x: number, y: number, burst = 1) => {
    embers.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 40 * burst,
      vy: -(40 + Math.random() * 120) * burst,
      life: 0,
      max: 0.9 + Math.random() * 1.6,
      size: (2 + Math.random() * 5) * Math.max(0.6, scale),
      sprite: Math.random() < 0.45 ? 0 : Math.random() < 0.6 ? 1 : 2,
      seed: Math.random() * 100,
    })
  }

  const state = { progress: 0, preEmbers: 1, spawning: 1 }
  let ready = false
  let raf = 0
  let last = performance.now()
  const start = last

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const t = (now - start) / 1000

    if (gl && program) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uniforms.uProgress, state.progress)
      gl.uniform1f(uniforms.uTime, t)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    if (!ready) {
      ready = true
      onReady()
    }

    // Embers rising from beneath the digits before the burn begins.
    if (state.preEmbers > 0) {
      for (let i = 0; i < 6; i++) {
        spawn(minX + Math.random() * (maxX - minX), bottom + Math.random() * fontSize * 0.12, 0.8)
      }
    }
    // Embers shed from the moving burn line.
    if (state.progress > 0 && state.spawning > 0 && points.length) {
      const thr = state.progress * 1.7 - 0.15
      let made = 0
      for (let i = 0; i < 90 && made < 18; i++) {
        const p = points[(Math.random() * points.length) | 0]
        const field = p.ly * 0.75 + 0.25 + p.lx * 0.15
        if (Math.abs(field - thr) < 0.12) {
          spawn(p.x, p.y, 1.1)
          made++
        }
      }
    }

    fx.setTransform(dpr, 0, 0, dpr, 0, 0)
    fx.clearRect(0, 0, W, H)
    fx.globalCompositeOperation = 'lighter'
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i]
      e.life += dt
      if (e.life >= e.max) {
        embers.splice(i, 1)
        continue
      }
      e.vy -= 60 * dt
      e.vx += Math.sin(t * 3 + e.seed) * 50 * dt
      e.x += e.vx * dt
      e.y += e.vy * dt
      const k = 1 - e.life / e.max
      const flicker = 0.75 + Math.sin(t * 20 + e.seed) * 0.25
      fx.globalAlpha = k * flicker
      const s = e.size * (0.6 + k * 0.8) * 2
      fx.drawImage(sprites[e.sprite], e.x - s, e.y - s, s * 2, s * 2)
    }
    fx.globalAlpha = 1

    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  const tl = gsap.timeline()
  tl.to(state, { preEmbers: 0, duration: 0.75, ease: 'none' })
  tl.to(state, { progress: 1, duration: 3.1, ease: 'power1.inOut' })
  if (!gl) tl.to(glCanvas, { opacity: 0, duration: 0.1 }, '<')
  tl.set(state, { spawning: 0 })
  tl.to({}, { duration: 1.1 })
  tl.call(onDone)

  return () => {
    cancelAnimationFrame(raf)
    tl.kill()
    if (gl) {
      textures.forEach((tex) => gl.deleteTexture(tex))
      if (buffer) gl.deleteBuffer(buffer)
      if (program) gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    fx.clearRect(0, 0, fxCanvas.width, fxCanvas.height)
    embers.length = 0
  }
}
