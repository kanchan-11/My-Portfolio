import { useEffect, useRef, useState } from 'react'

/*
  A full-page mandala studio on an infinite canvas. You draw one wedge; the symmetry
  draws the rest — N rotated copies of every stroke, each optionally mirrored about its
  own spoke, all sharing one fixed centre.

  Everything is stored in world coordinates, with the mandala's centre at (0, 0). The
  view is one translate + one uniform scale applied at paint time, so panning and
  zooming never touch the drawing itself: the canvas is as large as you keep scrolling.

  Two layers, deliberately:
    - the <canvas> holds ink only, so the export is the drawing and nothing else;
    - the guide spokes and rings are a DOM overlay carrying the same transform, so they
      can be toggled, stay hairline-thin at any zoom, and are never downloaded.
*/

type Stroke = {
  /** Points in world space, relative to the mandala centre. */
  points: [number, number][]
  color: string
  width: number
  symmetry: number
  mirror: boolean
}

type View = { x: number; y: number; scale: number }

const PALETTE = [
  { name: 'Ink', value: '#16130f' },
  { name: 'Vermillion', value: '#d93a20' },
  { name: 'Soft ink', value: '#574e43' },
  { name: 'Indigo', value: '#2f3e6b' },
  { name: 'Moss', value: '#4a5d3a' },
  { name: 'Gold', value: '#b8860b' },
]

const PAPER = '#f6f1e7'
const MIN_SCALE = 0.05
const MAX_SCALE = 12
/** Longest side of a downloaded PNG. Above this the file gets silly, not sharper. */
const MAX_EXPORT = 4096

const clamp = (min: number, max: number, n: number) => Math.min(max, Math.max(min, n))

/**
 * Strokes the path through `pts`, rounded.
 *
 * A pointer reports a hand's position a few times a frame and every sample carries a
 * pixel of noise, so joining them with straight segments prints that noise as a row of
 * small corners. Instead each interior point becomes the control handle of a quadratic
 * that runs from the midpoint before it to the midpoint after it: the curve passes
 * through the midpoints, leans towards the samples, and never turns a corner.
 */
function tracePath(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])

  if (pts.length === 2) {
    ctx.lineTo(pts[1][0], pts[1][1])
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(
        pts[i][0],
        pts[i][1],
        (pts[i][0] + pts[i + 1][0]) / 2,
        (pts[i][1] + pts[i + 1][1]) / 2,
      )
    }
    // The last midpoint is not the last point — close the gap so the stroke ends
    // where the pen was lifted.
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
  }

  ctx.stroke()
}

/** Paints every stroke and all of its symmetry copies into an already-placed context. */
function paint(ctx: CanvasRenderingContext2D, strokes: Stroke[]) {
  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const trace = () => tracePath(ctx, stroke.points)

    for (let i = 0; i < stroke.symmetry; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI * 2) / stroke.symmetry)
      trace()
      if (stroke.mirror) {
        // The mirror is what makes each wedge symmetrical about its own spoke;
        // without it the rosette spirals instead of resolving.
        ctx.scale(-1, 1)
        trace()
      }
      ctx.restore()
    }
  }
}

export default function Draw() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const guides = useRef<HTMLDivElement>(null)
  const strokes = useRef<Stroke[]>([])

  const [symmetry, setSymmetry] = useState(12)
  const [mirror, setMirror] = useState(true)
  const [color, setColor] = useState(PALETTE[0].value)
  const [width, setWidth] = useState(2)
  const [showGuides, setShowGuides] = useState(true)
  const [mode, setMode] = useState<'pen' | 'line' | 'hand'>('pen')
  const [count, setCount] = useState(0)
  const [zoom, setZoom] = useState(1)

  // Live tool settings, read from inside the pointer handlers so the listeners never
  // need re-binding when a control moves.
  const tool = useRef({ symmetry, mirror, color, width, mode })
  useEffect(() => {
    tool.current = { symmetry, mirror, color, width, mode }
  }, [symmetry, mirror, color, width, mode])

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!

    /** Where world (0,0) sits on screen, in CSS px, and how many px one world unit is. */
    const view: View = { x: 0, y: 0, scale: 1 }
    let size = { w: 0, h: 0 }
    let dpr = 1

    const drawing = { stroke: null as Stroke | null, id: -1, straight: false }
    const panning = { id: -1, x: 0, y: 0 }
    /** Live pointers, for two-finger pinch on touch. */
    const touches = new Map<number, [number, number]>()
    let pinch = 0
    let space = false

    const toWorld = (sx: number, sy: number): [number, number] => {
      const rect = el.getBoundingClientRect()
      return [(sx - rect.left - view.x) / view.scale, (sy - rect.top - view.y) / view.scale]
    }

    /** Places the context so world coordinates can be drawn straight through. */
    const place = () => ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.x, dpr * view.y)

    const syncGuides = () => {
      if (guides.current) {
        guides.current.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
      }
    }

    // ponytail: full replay per pan/zoom frame. Fine for a session's worth of strokes;
    // if it ever stutters, cache finished strokes to an offscreen canvas and blit that.
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size.w, size.h)
      place()
      paint(ctx, strokes.current)
      syncGuides()
    }

    const resize = () => {
      const rect = el.getBoundingClientRect()
      const first = size.w === 0
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      // Backing store in device pixels, coordinate space in CSS pixels — linework stays
      // crisp on a high-density screen.
      el.width = Math.round(rect.width * dpr)
      el.height = Math.round(rect.height * dpr)
      // Keep whatever is at the middle of the canvas in the middle of the canvas.
      view.x += first ? rect.width / 2 : (rect.width - size.w) / 2
      view.y += first ? rect.height / 2 : (rect.height - size.h) / 2
      size = { w: rect.width, h: rect.height }
      render()
    }
    resize()

    /** Zooms about a screen point, so whatever is under the cursor stays under it. */
    const zoomAt = (sx: number, sy: number, factor: number) => {
      const rect = el.getBoundingClientRect()
      const next = clamp(MIN_SCALE, MAX_SCALE, view.scale * factor)
      const ratio = next / view.scale
      view.x = sx - rect.left - (sx - rect.left - view.x) * ratio
      view.y = sy - rect.top - (sy - rect.top - view.y) * ratio
      view.scale = next
      render()
      setZoom(next)
    }

    const onDown = (event: PointerEvent) => {
      el.setPointerCapture(event.pointerId)
      touches.set(event.pointerId, [event.clientX, event.clientY])

      // A second finger cancels the stroke it would otherwise smear and becomes a
      // pinch: two fingers are how you move around, not how you draw.
      if (touches.size === 2) {
        if (drawing.stroke) {
          strokes.current.pop()
          drawing.stroke = null
          render()
        }
        const [a, b] = [...touches.values()]
        pinch = Math.hypot(a[0] - b[0], a[1] - b[1])
        return
      }

      const wantsPan = tool.current.mode === 'hand' || space || event.button === 1
      if (wantsPan) {
        panning.id = event.pointerId
        panning.x = event.clientX
        panning.y = event.clientY
        return
      }
      if (event.button !== 0) return

      drawing.id = event.pointerId
      // Shift is the same thing as the line tool, held rather than switched to.
      drawing.straight = tool.current.mode === 'line' || event.shiftKey
      const start = toWorld(event.clientX, event.clientY)
      drawing.stroke = {
        // A straight stroke is two points from the outset; the second one just follows
        // the pointer until it is let go.
        points: drawing.straight ? [start, [...start]] : [start],
        symmetry: tool.current.symmetry,
        mirror: tool.current.mirror,
        color: tool.current.color,
        // Nib width is in world units, so a line drawn zoomed in is genuinely finer
        // than one drawn zoomed out rather than only looking that way.
        width: tool.current.width / view.scale,
      }
      strokes.current.push(drawing.stroke)
    }

    const onMove = (event: PointerEvent) => {
      if (touches.has(event.pointerId)) touches.set(event.pointerId, [event.clientX, event.clientY])

      if (touches.size === 2 && pinch) {
        const [a, b] = [...touches.values()]
        const spread = Math.hypot(a[0] - b[0], a[1] - b[1])
        if (spread > 0) {
          zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, spread / pinch)
          pinch = spread
        }
        return
      }

      if (panning.id === event.pointerId) {
        view.x += event.clientX - panning.x
        view.y += event.clientY - panning.y
        panning.x = event.clientX
        panning.y = event.clientY
        render()
        return
      }

      const stroke = drawing.stroke
      if (!stroke || drawing.id !== event.pointerId) return

      const point = toWorld(event.clientX, event.clientY)

      // A straight stroke has no history to add to — the far end moves and the whole
      // drawing is repainted, which is what makes it a live preview.
      if (drawing.straight) {
        stroke.points[1] = point
        render()
        return
      }

      const pts = stroke.points
      const last = pts[pts.length - 1]
      // Small moves are pointer noise, not hand movement, and each one costs a full set
      // of symmetry copies. The threshold is in screen px, so it is worth the same
      // however far in you are zoomed.
      if (Math.hypot(point[0] - last[0], point[1] - last[1]) * view.scale < 2.5) return

      // Sample smoothing before the curve smoothing: each stored point is pulled part
      // of the way from the previous one towards the reading, which damps the jitter
      // the midpoint quadratics would otherwise have to bend around. The pen trails the
      // cursor by a fraction of a sample, which reads as a steady hand, not as lag.
      pts.push([last[0] + (point[0] - last[0]) * 0.68, last[1] + (point[1] - last[1]) * 0.68])

      const n = pts.length
      if (n < 3) return

      // Only the newest curve, so a long stroke does not re-replay the whole drawing.
      // It is exactly the piece tracePath() would draw for these three points, which is
      // what lets the incremental pass and the full replay agree.
      const a = pts[n - 3]
      const b = pts[n - 2]
      const c = pts[n - 1]
      const from: [number, number] = n === 3 ? a : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

      place()
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.width
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let i = 0; i < stroke.symmetry; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / stroke.symmetry)
        const segment = () => {
          ctx.beginPath()
          ctx.moveTo(from[0], from[1])
          ctx.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2)
          ctx.stroke()
        }
        segment()
        if (stroke.mirror) {
          ctx.scale(-1, 1)
          segment()
        }
        ctx.restore()
      }
    }

    const onUp = (event: PointerEvent) => {
      touches.delete(event.pointerId)
      if (touches.size < 2) pinch = 0
      if (panning.id === event.pointerId) panning.id = -1
      if (drawing.stroke && drawing.id === event.pointerId) {
        // A click that never moved leaves a zero-length stroke: nothing to see, but it
        // would still cost an undo press to get rid of.
        const [a, b] = [drawing.stroke.points[0], drawing.stroke.points.at(-1)!]
        if (drawing.stroke.points.length < 2 || (a[0] === b[0] && a[1] === b[1])) {
          strokes.current.pop()
        }
        drawing.stroke = null
        // The incremental pass always trails the pointer by half a sample. One replay
        // when the pen lifts puts the finished curve on screen, tail included.
        render()
        setCount(strokes.current.length)
      }
    }

    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      // Exponential, so a tick zooms by the same proportion at every scale.
      zoomAt(event.clientX, event.clientY, Math.exp(-event.deltaY * 0.0015))
    }

    const undo = () => {
      strokes.current.pop()
      render()
      setCount(strokes.current.length)
    }

    const clear = () => {
      strokes.current = []
      render()
      setCount(0)
    }

    const reset = () => {
      const rect = el.getBoundingClientRect()
      view.x = rect.width / 2
      view.y = rect.height / 2
      view.scale = 1
      render()
      setZoom(1)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        space = true
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        undo()
      }
      if (event.key === '0') reset()
      if (event.key === '+' || event.key === '=') zoomAt(size.w / 2, size.h / 2, 1.2)
      if (event.key === '-') zoomAt(size.w / 2, size.h / 2, 1 / 1.2)
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') space = false
    }

    // The toolbar lives in React, the drawing state lives in refs — one custom event is
    // cheaper than lifting the canvas into state and re-rendering it on every stroke.
    const onCommand = (event: Event) => {
      const action = (event as CustomEvent<string>).detail
      if (action === 'undo') undo()
      if (action === 'clear') clear()
      if (action === 'reset') reset()
      if (action === 'in') zoomAt(size.w / 2, size.h / 2, 1.25)
      if (action === 'out') zoomAt(size.w / 2, size.h / 2, 1 / 1.25)
      if (action === 'download') download()
    }

    const download = () => {
      if (!strokes.current.length) return

      // Export the drawing, not the viewport: the art is a disc around the centre, so
      // its bounding box is the furthest point any copy reaches, in every direction.
      let radius = 0
      for (const stroke of strokes.current) {
        for (const [x, y] of stroke.points) {
          radius = Math.max(radius, Math.hypot(x, y) + stroke.width / 2)
        }
      }
      const side = (radius + 24) * 2
      const scale = Math.min(2, MAX_EXPORT / side)

      const out = document.createElement('canvas')
      out.width = Math.round(side * scale)
      out.height = Math.round(side * scale)
      const target = out.getContext('2d')!
      // Composited onto paper rather than exported transparent: a transparent PNG of
      // black linework is invisible in anything that previews on a dark background.
      target.fillStyle = PAPER
      target.fillRect(0, 0, out.width, out.height)
      target.setTransform(scale, 0, 0, scale, out.width / 2, out.height / 2)
      paint(target, strokes.current)

      const link = document.createElement('a')
      link.download = `mandala-${Date.now()}.png`
      link.href = out.toDataURL('image/png')
      link.click()
    }

    const ro = new ResizeObserver(() => resize())
    ro.observe(el)
    requestAnimationFrame(resize)

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('mandala-command', onCommand)

    return () => {
      ro.disconnect()
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('mandala-command', onCommand)
    }
  }, [])

  const command = (action: 'undo' | 'clear' | 'reset' | 'in' | 'out' | 'download') =>
    window.dispatchEvent(new CustomEvent('mandala-command', { detail: action }))

  const toggle = (on: boolean) =>
    `rounded-full border px-3 py-1.5 transition-colors ${
      on ? 'border-ink bg-ink text-paper' : 'border-paper-edge text-ink-soft hover:border-ink'
    }`

  return (
    <div className="flex h-dvh flex-col bg-paper">
      <header className="z-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-paper-edge bg-paper/80 px-4 py-3 backdrop-blur-xl sm:px-6">
        <a href="#/" className="display-lg text-base whitespace-nowrap">
          ← <span className="italic text-vermillion">Mandala</span> studio
        </a>

        <div className="flex items-center gap-2">
          <label htmlFor="symmetry" className="eyebrow">
            Symmetry
          </label>
          <input
            id="symmetry"
            type="range"
            min={2}
            max={32}
            value={symmetry}
            onChange={(e) => setSymmetry(Number(e.target.value))}
            className="w-24 accent-vermillion"
          />
          <span className="w-6 font-mono text-xs tabular-nums text-ink-soft">{symmetry}</span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="nib" className="eyebrow">
            Nib
          </label>
          <input
            id="nib"
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            className="w-20 accent-vermillion"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {PALETTE.map((swatch) => (
            <button
              key={swatch.value}
              type="button"
              onClick={() => setColor(swatch.value)}
              aria-label={swatch.name}
              aria-pressed={color === swatch.value}
              style={{ background: swatch.value }}
              className={`h-6 w-6 rounded-full transition-transform duration-150 ${
                color === swatch.value
                  ? 'scale-110 ring-2 ring-vermillion ring-offset-2 ring-offset-paper'
                  : 'ring-1 ring-paper-edge'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-wider uppercase">
          {(['pen', 'line', 'hand'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              aria-pressed={mode === option}
              title={option === 'line' ? 'Straight strokes — or hold Shift with the pen' : undefined}
              className={toggle(mode === option)}
            >
              {option}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMirror((on) => !on)}
            aria-pressed={mirror}
            className={toggle(mirror)}
          >
            Mirror
          </button>
          <button
            type="button"
            onClick={() => setShowGuides((on) => !on)}
            aria-pressed={showGuides}
            className={toggle(showGuides)}
          >
            Guides
          </button>

          <span className="flex items-center overflow-hidden rounded-full border border-paper-edge">
            <button type="button" onClick={() => command('out')} aria-label="Zoom out" className="px-3 py-1.5 text-ink-soft">
              −
            </button>
            <button
              type="button"
              onClick={() => command('reset')}
              title="Reset view"
              className="w-14 border-x border-paper-edge py-1.5 tabular-nums text-ink-soft"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button type="button" onClick={() => command('in')} aria-label="Zoom in" className="px-3 py-1.5 text-ink-soft">
              +
            </button>
          </span>

          <button
            type="button"
            onClick={() => command('undo')}
            disabled={!count}
            className="rounded-full border border-paper-edge px-3 py-1.5 text-ink-soft disabled:opacity-40"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => command('clear')}
            disabled={!count}
            className="rounded-full border border-paper-edge px-3 py-1.5 text-ink-soft disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => command('download')}
            disabled={!count}
            className="btn btn-solid px-4 py-1.5 text-xs disabled:opacity-40"
          >
            Download PNG
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* Carries the same translate + scale as the canvas, so the guides stay locked
            to the drawing while staying hairline-thin at any zoom. */}
        <div
          ref={guides}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 h-0 w-0 origin-top-left transition-opacity duration-200 ${
            showGuides ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <svg
            viewBox="-500 -500 1000 1000"
            width={1000}
            height={1000}
            className="absolute -top-[500px] -left-[500px] overflow-visible"
          >
            {Array.from({ length: symmetry }, (_, i) => (
              <line
                key={i}
                y1={0}
                y2={-6000}
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                className="text-ink/12"
                transform={`rotate(${(i * 360) / symmetry})`}
              />
            ))}
            {[60, 140, 240, 360, 500, 700, 950, 1250].map((r) => (
              <circle
                key={r}
                r={r}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                className="text-ink/10"
              />
            ))}
            <circle r={3} className="fill-vermillion" />
          </svg>
        </div>

        <canvas
          ref={canvas}
          className={`absolute inset-0 h-full w-full touch-none ${
            mode === 'hand' ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        />

        <p className="pointer-events-none absolute inset-x-0 bottom-6 text-center font-mono text-xs tracking-wider text-ink-faint uppercase">
          {count
            ? 'Scroll to zoom · space or hand to pan · shift for straight · 0 resets'
            : 'Draw one wedge — the symmetry draws the rest'}
        </p>
      </div>
    </div>
  )
}
