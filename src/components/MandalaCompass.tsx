import { forwardRef } from 'react'

interface MandalaCompassProps {
  className?: string
  size?: number
  rotation?: number
}

/**
 * MandalaCompass
 * A high-precision SVG mini-mandala engineered for HUDs, scroll gauges,
 * and horizontal rail progress tracking.
 */
const MandalaCompass = forwardRef<SVGSVGElement, MandalaCompassProps>(
  ({ className = '', size = 56, rotation = 0 }, ref) => {
    // 24 outer ray angles
    const outerSpokes = Array.from({ length: 24 }, (_, i) => (i * 360) / 24)
    // 12 petal angles
    const petalSpokes = Array.from({ length: 12 }, (_, i) => (i * 360) / 12)
    // 8 core dots
    const coreDots = Array.from({ length: 8 }, (_, i) => (i * 360) / 8)

    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="-100 -100 200 200"
        className={`overflow-visible select-none ${className}`}
        style={{ transform: `rotate(${rotation}deg)` }}
        aria-hidden="true"
      >
        {/* Outer dotted guide ring */}
        <circle r="92" className="fill-none stroke-ink/20" strokeWidth="0.8" strokeDasharray="2 3" />
        <circle r="85" className="fill-none stroke-ink/30" strokeWidth="0.6" />

        {/* Outer sunburst rays */}
        {outerSpokes.map((angle) => (
          <line
            key={angle}
            x1="0"
            y1="-85"
            x2="0"
            y2="-74"
            className="stroke-ink/50"
            strokeWidth="1"
            transform={`rotate(${angle})`}
          />
        ))}

        {/* Secondary concentric ring */}
        <circle r="72" className="fill-none stroke-ink/40" strokeWidth="0.7" />

        {/* Petal layer */}
        {petalSpokes.map((angle) => (
          <path
            key={angle}
            d="M0 -72 C6 -58 7 -46 0 -40 C-7 -46 -6 -58 0 -72 Z"
            className="fill-none stroke-ink/70"
            strokeWidth="0.9"
            transform={`rotate(${angle})`}
          />
        ))}

        {/* Middle accent ring */}
        <circle r="38" className="fill-none stroke-ink/30" strokeWidth="0.8" />
        <circle r="34" className="fill-none stroke-vermillion/40" strokeWidth="0.6" strokeDasharray="1.5 2.5" />

        {/* Inner geometric spokes */}
        {coreDots.map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <circle cx="0" cy="-28" r="1.6" className="fill-ink/75" />
            <line x1="0" y1="-23" x2="0" y2="-18" className="stroke-ink/40" strokeWidth="0.7" />
          </g>
        ))}

        {/* Sacred vermillion center core */}
        <circle r="14" className="fill-paper stroke-ink/60" strokeWidth="0.8" />
        <circle r="8" className="fill-vermillion" />
        <circle r="2" className="fill-paper" />
      </svg>
    )
  },
)

MandalaCompass.displayName = 'MandalaCompass'

export default MandalaCompass
