import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/*
  The mandala is drawn the way Kanchan draws them: one ring of repeated marks at a
  time, from the outside in. Each ring is its own <svg> sitting on its own Z plane
  inside a `preserve-3d` stage, so the whole thing has real depth — tilt it and the
  rings separate and parallax against each other instead of sliding as one flat image.

  No WebGL. CSS 3D transforms are genuinely 3D here, and ink-on-paper linework reads
  better as crisp SVG than as a rasterised texture on a quad.
*/

const TAU = Math.PI * 2

/** Evenly spaced angles (in degrees) for `count` marks around a ring. */
const spokes = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count)

/** A symmetric leaf whose tip points outward from the centre, sitting on radius `r`. */
function petal(r: number, len: number, w: number) {
  const tip = r + len
  return `M0 ${-r} C${w} ${-r - len * 0.3} ${w} ${-tip + len * 0.2} 0 ${-tip} C${-w} ${-tip + len * 0.2} ${-w} ${-r - len * 0.3} 0 ${-r} Z`
}

/** A strand of beads hanging off the lower half, tapering to a teardrop. */
function chain(angleDeg: number, from: number, beads: number) {
  const a = (angleDeg * TAU) / 360
  const x = Math.sin(a) * from
  const y = -Math.cos(a) * from
  return { x, y, beads }
}

type LayerSpec = {
  /** How far the ring floats toward the viewer, in px. */
  depth: number
  /** Full turns per minute. Negative counter-rotates against its neighbours. */
  rpm: number
  render: React.ReactNode
}

const layers: LayerSpec[] = [
  {
    depth: -70,
    rpm: 0.6,
    render: (
      <g>
        <circle r={188} className="fill-none stroke-ink/25" strokeWidth={0.75} />
        {spokes(84).map((a) => (
          <circle key={a} r={1.6} cy={-181} className="fill-ink/45" transform={`rotate(${a})`} />
        ))}
      </g>
    ),
  },
  {
    depth: -40,
    rpm: -1.1,
    render: (
      <g>
        <circle r={168} className="fill-none stroke-ink/30" strokeWidth={1} />
        {spokes(40).map((a) => (
          <path
            key={a}
            d={petal(147, 20, 5.5)}
            className="fill-ink/80 stroke-ink"
            strokeWidth={0.6}
            transform={`rotate(${a})`}
          />
        ))}
      </g>
    ),
  },
  {
    depth: -12,
    rpm: 1.7,
    render: (
      <g>
        <circle r={138} className="fill-none stroke-ink/35" strokeWidth={1.2} />
        {spokes(24).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <circle r={9} cy={-128} className="fill-paper stroke-ink" strokeWidth={1.1} />
            <circle r={2.6} cy={-128} className="fill-ink" />
          </g>
        ))}
      </g>
    ),
  },
  {
    depth: 18,
    rpm: -2.4,
    render: (
      <g>
        {spokes(18).map((a) => (
          <path
            key={a}
            d={petal(78, 34, 13)}
            className="fill-none stroke-ink"
            strokeWidth={1.2}
            transform={`rotate(${a})`}
          />
        ))}
        <circle r={76} className="fill-none stroke-ink/40" strokeWidth={1} />
      </g>
    ),
  },
  {
    depth: 46,
    rpm: 3.2,
    render: (
      <g>
        {spokes(12).map((a) => (
          <path
            key={a}
            d={petal(38, 30, 11)}
            className="fill-ink/85"
            transform={`rotate(${a})`}
          />
        ))}
        <circle r={36} className="fill-paper stroke-ink" strokeWidth={1.4} />
      </g>
    ),
  },
  {
    depth: 78,
    rpm: -1.4,
    render: (
      <g>
        {spokes(8).map((a) => (
          <circle key={a} r={2.2} cy={-27} className="fill-ink" transform={`rotate(${a})`} />
        ))}
        <circle r={17} className="fill-vermillion" />
        <circle r={17} className="fill-none stroke-ink" strokeWidth={1.2} />
      </g>
    ),
  },
]

/** Beaded strands, on a plane of their own so they hang still while the rings turn. */
const chains = [-58, -40, -22, 0, 22, 40, 58].map((a, i) =>
  chain(180 + a, 172, 4 + ((i * 3) % 4)),
)

type Props = {
  className?: string
  /** Hangs the beaded strands from the lower rim, like the sketchbook page. */
  withChains?: boolean
}

export default function Mandala({ className = '', withChains = false }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rings = gsap.utils.toArray<HTMLElement>('[data-ring]')

        rings.forEach((ring) => {
          const rpm = Number(ring.dataset.rpm)
          gsap.to(ring, {
            rotation: rpm > 0 ? 360 : -360,
            duration: 60 / Math.abs(rpm),
            ease: 'none',
            repeat: -1,
          })
        })

        // Damped follow rather than 1:1 tracking — quickTo re-targets from the live
        // on-screen value, so flicking the pointer around never produces a jump.
        const tiltX = gsap.quickTo(stage.current, 'rotationX', { duration: 0.9, ease: 'power3.out' })
        const tiltY = gsap.quickTo(stage.current, 'rotationY', { duration: 0.9, ease: 'power3.out' })

        const onMove = (e: PointerEvent) => {
          const nx = gsap.utils.mapRange(0, window.innerWidth, -1, 1, e.clientX)
          const ny = gsap.utils.mapRange(0, window.innerHeight, -1, 1, e.clientY)
          tiltY(gsap.utils.clamp(-1, 1, nx) * 16)
          tiltX(gsap.utils.clamp(-1, 1, ny) * -13)
        }

        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div
      ref={root}
      className={`relative aspect-square ${className}`}
      style={{ perspective: '1100px' }}
      aria-hidden="true"
    >
      <div
        ref={stage}
        className="absolute inset-0"
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {layers.map((layer, i) => (
          <div
            key={i}
            className="absolute inset-0"
            style={{ transform: `translateZ(${layer.depth}px)`, transformStyle: 'preserve-3d' }}
          >
            <svg
              data-ring
              data-rpm={layer.rpm}
              viewBox="-200 -200 400 400"
              className="h-full w-full overflow-visible"
              style={{ willChange: 'transform' }}
            >
              {layer.render}
            </svg>
          </div>
        ))}

        {withChains && (
          <div
            className="absolute inset-0"
            style={{ transform: 'translateZ(-55px)' }}
          >
            <svg viewBox="-200 -200 400 400" className="h-full w-full overflow-visible">
              {chains.map(({ x, y, beads }, i) => (
                <g key={i}>
                  {Array.from({ length: beads }, (_, b) => (
                    <circle key={b} cx={x} cy={y + 14 + b * 13} r={2} className="fill-ink/70" />
                  ))}
                  <path
                    d={`M${x} ${y + 14 + beads * 13} q5 8 0 17 q-5 -9 0 -17 Z`}
                    className="fill-ink/80"
                  />
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
    </div>
  )
}
