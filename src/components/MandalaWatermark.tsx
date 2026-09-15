import { forwardRef } from 'react'

interface MandalaWatermarkProps {
  className?: string
  size?: number
  innerOpacity?: number
}

/**
 * MandalaWatermark
 * Faint, atmospheric geometric background rings that add depth to sections
 * while maintaining strict legibility for text.
 */
const MandalaWatermark = forwardRef<SVGSVGElement, MandalaWatermarkProps>(
  ({ className = '', size = 520, innerOpacity = 0.08 }, ref) => {
    const rayAngles = Array.from({ length: 36 }, (_, i) => (i * 360) / 36)
    const petalAngles = Array.from({ length: 18 }, (_, i) => (i * 360) / 18)

    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="-250 -250 500 500"
        className={`pointer-events-none select-none overflow-visible ${className}`}
        aria-hidden="true"
        style={{ opacity: innerOpacity }}
      >
        {/* Outermost border guidelines */}
        <circle r="240" className="fill-none stroke-ink" strokeWidth="0.8" strokeDasharray="4 6" />
        <circle r="228" className="fill-none stroke-ink" strokeWidth="0.5" />

        {/* Outer radial ticks */}
        {rayAngles.map((angle) => (
          <line
            key={angle}
            x1="0"
            y1="-228"
            x2="0"
            y2="-212"
            className="stroke-ink"
            strokeWidth="0.75"
            transform={`rotate(${angle})`}
          />
        ))}

        {/* Concentric mid-rings */}
        <circle r="195" className="fill-none stroke-ink" strokeWidth="0.7" />
        <circle r="185" className="fill-none stroke-vermillion" strokeWidth="0.6" strokeDasharray="3 4" />

        {/* Petal geometry */}
        {petalAngles.map((angle) => (
          <path
            key={angle}
            d="M0 -185 C14 -150 16 -120 0 -105 C-16 -120 -14 -150 0 -185 Z"
            className="fill-none stroke-ink"
            strokeWidth="0.8"
            transform={`rotate(${angle})`}
          />
        ))}

        {/* Inner geometric core */}
        <circle r="95" className="fill-none stroke-ink" strokeWidth="0.6" />
        <circle r="60" className="fill-none stroke-ink" strokeWidth="0.8" strokeDasharray="2 3" />
        <circle r="30" className="fill-none stroke-vermillion" strokeWidth="0.9" />
        <circle r="6" className="fill-vermillion" />
      </svg>
    )
  },
)

MandalaWatermark.displayName = 'MandalaWatermark'

export default MandalaWatermark
