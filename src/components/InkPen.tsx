import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/*
  Hold the pen down anywhere on the page and draw. Whatever you draw is repeated
  around the point you started from — eight rotations and a mirror of each — so a
  scribble comes out as a rosette. It is the one thing a mandala does that a drawing
  program does not: you are not drawing a shape, you are drawing a wedge, and the
  symmetry draws the rest.

  Mouse only. A finger held on a phone is a scroll gesture, and a canvas that
  swallowed it would break the page to add a doodle.

  The canvas never receives the pointer (pointer-events: none) — every listener is on
  the window, so links, buttons and text selection behave exactly as they did.
*/

/** Rotational copies of each stroke. Each is also mirrored, so 8 reads as 16 marks. */
const SYMMETRY = 8

/** Points per stroke. A held pen would otherwise grow the redraw cost without limit. */
const MAX_POINTS = 420

/** Concurrent rosettes. Older ones are dropped rather than left to pile up. */
const MAX_STROKES = 5

type Stroke = {
  /** Centre of the rosette: where the pen went down. */
  anchor: [number, number]
  /** Path points, stored relative to the anchor so the copies are pure rotations. */
  points: [number, number][]
  alpha: number
}

export default function InkPen() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useGSAP(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const strokes: Stroke[] = []
    let drawing: Stroke | null = null

    const resize = () => {
      // Backing store in device pixels, coordinate space in CSS pixels: ink on a
      // high-density screen should be as crisp as the SVG linework beside it.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(window.innerWidth * dpr)
      el.height = Math.round(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const trace = (points: [number, number][]) => {
      ctx.beginPath()
      ctx.moveTo(points[0][0], points[0][1])
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1])
      ctx.stroke()
    }

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (!strokes.length) return

      ctx.lineWidth = 1.1
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (const stroke of strokes) {
        ctx.globalAlpha = stroke.alpha
        ctx.strokeStyle = '#16130f'

        // The red eye at the centre, the way every one of her drawings starts.
        ctx.fillStyle = '#d93a20'
        ctx.beginPath()
        ctx.arc(stroke.anchor[0], stroke.anchor[1], 3, 0, Math.PI * 2)
        ctx.fill()

        if (stroke.points.length < 2) continue

        for (let i = 0; i < SYMMETRY; i++) {
          ctx.save()
          ctx.translate(stroke.anchor[0], stroke.anchor[1])
          ctx.rotate((i * Math.PI * 2) / SYMMETRY)
          trace(stroke.points)
          // The mirror is what makes each wedge symmetrical about its own spoke;
          // without it the rosette spirals instead of resolving.
          ctx.scale(-1, 1)
          trace(stroke.points)
          ctx.restore()
        }
      }

      ctx.globalAlpha = 1
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      // Clicking a link should not leave ink behind on the way to the next section.
      const target = event.target
      if (target instanceof Element && target.closest('a, button, input, textarea, select')) return

      if (strokes.length >= MAX_STROKES) strokes.shift()
      drawing = { anchor: [event.clientX, event.clientY], points: [[0, 0]], alpha: 1 }
      strokes.push(drawing)
    }

    const onMove = (event: PointerEvent) => {
      if (!drawing || drawing.points.length >= MAX_POINTS) return

      const x = event.clientX - drawing.anchor[0]
      const y = event.clientY - drawing.anchor[1]
      const last = drawing.points[drawing.points.length - 1]

      // Skip sub-2px moves: they add points a 1.1px stroke cannot show, and they are
      // mostly pointer noise rather than hand movement.
      if (Math.hypot(x - last[0], y - last[1]) < 2) return
      drawing.points.push([x, y])
    }

    // Dragging with a pen should leave ink, not a blue selection — and not a native
    // image drag when the stroke crosses the sketchbook photo. Blocked only while a
    // stroke is actually in progress, so double-click-to-select still works and text
    // is still selectable by keyboard.
    const onSelectStart = (event: Event) => {
      if (drawing) event.preventDefault()
    }

    const onUp = () => {
      if (!drawing) return
      const stroke = drawing
      drawing = null

      // Ink dries and the page goes back to being a page. Tweened on the plain
      // object rather than on canvas opacity so each rosette fades on its own clock.
      gsap.to(stroke, {
        alpha: 0,
        duration: 1.6,
        delay: 1.4,
        ease: 'power2.in',
        onComplete: () => strokes.splice(strokes.indexOf(stroke), 1),
      })
    }

    // On the ticker rather than in the pointer handler: one repaint per frame however
    // many pointermove events the mouse fires, and the fades keep rendering after the
    // pen is up.
    gsap.ticker.add(draw)
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    document.addEventListener('selectstart', onSelectStart)
    document.addEventListener('dragstart', onSelectStart)

    return () => {
      gsap.ticker.remove(draw)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      document.removeEventListener('selectstart', onSelectStart)
      document.removeEventListener('dragstart', onSelectStart)
    }
  })

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  )
}
