import { useState, useEffect, useRef, useCallback } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

interface MandalaLoaderProps {
  /** Callback when loading & reveal animation finishes and overlay is completely gone */
  onComplete: () => void
  /** External flag indicating if essential site data has resolved */
  isDataReady?: boolean
  /** Optional minimum display duration in milliseconds (default 1900ms) */
  minDuration?: number
}

const TAU = Math.PI * 2
const rad = (deg: number) => (deg * TAU) / 360

/** Evenly spaced spoke angles */
const spokes = (count: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => offset + (i * 360) / count)

/** Sunburst ray */
const ray = (r: number, len: number, w: number) =>
  `M${-w} ${-r} L0 ${-(r + len)} L${w} ${-r} Z`

/** Scalloped wave segment */
const scallop = (r: number, depth: number, half: number) => {
  const a = rad(half)
  const x = Math.sin(a) * r
  const y = -Math.cos(a) * r
  return `M${-x} ${y} Q0 ${-(r + depth)} ${x} ${y}`
}

/** Teardrop bead */
const drop = (r: number, len: number, w: number) => {
  const tip = r + len
  return `M0 ${-r} C${w} ${-r - len * 0.18} ${w} ${-tip} 0 ${-tip} C${-w} ${-tip} ${-w} ${-r - len * 0.18} 0 ${-r} Z`
}

/** Lotus petal with double contour */
const petal = (r: number, len: number, w: number) => {
  const tip = r + len
  return `M0 ${-r} C${w} ${-r - len * 0.32} ${w} ${-tip + len * 0.2} 0 ${-tip} C${-w} ${-tip + len * 0.2} ${-w} ${-r - len * 0.32} 0 ${-r} Z`
}

export default function MandalaLoader({
  onComplete,
  isDataReady = true,
  minDuration = 1900,
}: MandalaLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mandalaGroupRef = useRef<SVGSVGElement>(null)
  const ringOuterRef = useRef<SVGGElement>(null)
  const ringMidRef = useRef<SVGGElement>(null)
  const ringInnerRef = useRef<SVGGElement>(null)
  const telemetryRef = useRef<HTMLDivElement>(null)
  const pulseRingRef = useRef<SVGCircleElement>(null)
  const [progress, setProgress] = useState(0)
  const [stageText, setStageText] = useState('01 / CALIBRATING SACRED AXIS')
  const isExitingRef = useRef(false)
  const progressObj = useRef({ value: 0 })

  // Progress interpolation and telemetry
  useEffect(() => {
    // Smoothly animate progressObj from 0 to 100
    const tween = gsap.to(progressObj.current, {
      value: 100,
      duration: minDuration / 1000,
      ease: 'power1.inOut',
      onUpdate: () => {
        const val = Math.floor(progressObj.current.value)
        setProgress(val)

        // Poetic telemetry stages
        if (val < 22) {
          setStageText('01 / CALIBRATING SACRED AXIS')
        } else if (val < 48) {
          setStageText('02 / INKING CONCENTRIC RINGS')
        } else if (val < 74) {
          setStageText('03 / WEAVING LOTUS PETALS')
        } else if (val < 95) {
          setStageText('04 / HARMONIZING ART & ARCHITECTURE')
        } else {
          setStageText('05 / SANCTUM ALIGNED · UNVEILING')
        }
      },
    })

    return () => {
      tween.kill()
    }
  }, [minDuration])

  const triggerExitSequence = useCallback(() => {
    if (!containerRef.current) {
      onComplete()
      return
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
        onComplete,
      })
    })

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete()
        },
      })

      // Expanding vermillion shockwave ring
      if (pulseRingRef.current) {
        tl.fromTo(
          pulseRingRef.current,
          { r: 12, opacity: 0.9, strokeWidth: 4 },
          { r: 340, opacity: 0, strokeWidth: 0.8, duration: 0.9, ease: 'power3.out' },
          0,
        )
      }

      // Telemetry elements dissolve
      if (telemetryRef.current) {
        tl.to(
          telemetryRef.current,
          { opacity: 0, y: -12, duration: 0.45, ease: 'power2.in' },
          0.05,
        )
      }

      // Mandala focal expansion: spins faster and scales out through the aperture
      if (mandalaGroupRef.current) {
        tl.to(
          mandalaGroupRef.current,
          {
            scale: 1.28,
            opacity: 0,
            duration: 0.85,
            ease: 'ink',
          },
          0.1,
        )
      }

      // Center-out Iris Aperture Reveal of the whole paper screen
      tl.to(
        containerRef.current,
        {
          clipPath: 'circle(0% at 50% 50%)',
          duration: 0.9,
          ease: 'inkInOut',
        },
        0.18,
      )
    })
  }, [onComplete])

  const skipLoading = useCallback(() => {
    if (isExitingRef.current) return
    isExitingRef.current = true
    gsap.killTweensOf(progressObj.current)
    setProgress(100)
    setStageText('05 / SANCTUM ALIGNED · UNVEILING')
    triggerExitSequence()
  }, [triggerExitSequence])

  // Keybindings (Escape to skip immediately)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipLoading()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [skipLoading])

  // Trigger exit sequence when progress reaches 100% and data is ready
  useEffect(() => {
    if (progress >= 100 && isDataReady && !isExitingRef.current) {
      isExitingRef.current = true
      triggerExitSequence()
    }
  }, [progress, isDataReady, triggerExitSequence])

  // Continuous subtle differential rotation and draw animations
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Continuous organic counter-rotations
        if (ringOuterRef.current) {
          gsap.to(ringOuterRef.current, {
            rotation: 360,
            transformOrigin: '50% 50%',
            repeat: -1,
            duration: 45,
            ease: 'none',
          })
        }

        if (ringMidRef.current) {
          gsap.to(ringMidRef.current, {
            rotation: -360,
            transformOrigin: '50% 50%',
            repeat: -1,
            duration: 32,
            ease: 'none',
          })
        }

        if (ringInnerRef.current) {
          gsap.to(ringInnerRef.current, {
            rotation: 360,
            transformOrigin: '50% 50%',
            repeat: -1,
            duration: 24,
            ease: 'none',
          })
        }

        // Draw in strokes on entrance
        gsap.fromTo(
          '[data-loader-stroke]',
          { strokeDashoffset: 400, opacity: 0 },
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 1.4,
            stagger: 0.04,
            ease: 'power2.out',
          },
        )

        // Bindu gentle breath
        gsap.to('[data-bindu]', {
          scale: 1.18,
          transformOrigin: '50% 50%',
          repeat: -1,
          yoyo: true,
          duration: 1.1,
          ease: 'power1.inOut',
        })
      })
    },
    { scope: containerRef },
  )

  return (
    <div
      ref={containerRef}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      aria-label="Loading portfolio sanctum"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-paper text-ink select-none"
      style={{
        clipPath: 'circle(150% at 50% 50%)',
        willChange: 'clip-path, opacity',
      }}
    >
      {/* Paper grain backdrop texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(#dbcfb8_0.6px,transparent_0.6px)] [background-size:14px_14px]"
      />

      {/* Subtle radial paper glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,241,231,0)_0%,rgba(219,207,184,0.3)_100%)]"
      />

      {/* Architectural Corner Registration Guides */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 p-6 sm:p-10">
        <div className="relative h-full w-full border border-paper-edge/40">
          {/* Corner crosses */}
          <div className="absolute -top-2.5 -left-2.5 font-mono text-[10px] text-ink-faint/60">+</div>
          <div className="absolute -top-2.5 -right-2.5 font-mono text-[10px] text-ink-faint/60">+</div>
          <div className="absolute -bottom-2.5 -left-2.5 font-mono text-[10px] text-ink-faint/60">+</div>
          <div className="absolute -bottom-2.5 -right-2.5 font-mono text-[10px] text-ink-faint/60">+</div>

          {/* Compass bearing marks */}
          <span className="absolute top-2 left-3 font-mono text-[9px] tracking-widest text-ink-faint/50 uppercase">
            00° 00' N
          </span>
          <span className="absolute top-2 right-3 font-mono text-[9px] tracking-widest text-ink-faint/50 uppercase">
            ELEV. 01
          </span>
          <span className="absolute bottom-2 left-3 font-mono text-[9px] tracking-widest text-ink-faint/50 uppercase">
            GEOM / 0.618
          </span>
          <span className="absolute bottom-2 right-3 font-mono text-[9px] tracking-widest text-ink-faint/50 uppercase">
            VERMILLION AXIS
          </span>
        </div>
      </div>

      {/* Top Header Telemetry */}
      <header
        ref={telemetryRef}
        className="relative z-10 flex w-full max-w-5xl items-center justify-between px-8 pt-8 sm:px-12 sm:pt-12"
      >
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
          <span className="font-mono text-xs tracking-widest text-ink-soft uppercase">
            Kanchan Agrawal
          </span>
          <span className="hidden text-paper-edge sm:inline">|</span>
          <span className="hidden font-mono text-[11px] text-ink-faint tracking-wider sm:inline">
            Engineering & Mandala Studio
          </span>
        </div>

        <button
          type="button"
          onClick={skipLoading}
          className="group flex items-center gap-1.5 rounded-full border border-paper-edge/80 bg-paper/80 px-3 py-1 font-mono text-[11px] tracking-wider text-ink-soft transition-all duration-200 hover:border-vermillion hover:text-vermillion focus-visible:outline-none cursor-pointer"
          title="Skip intro animation (Esc)"
        >
          <span>SKIP</span>
          <span className="text-[9px] opacity-60 group-hover:opacity-100">[ESC]</span>
        </button>
      </header>

      {/* Central Sacred Mandala Canvas */}
      <div className="relative flex flex-1 items-center justify-center p-4">
        {/* Draughtsman Axis Crosshairs */}
        <svg
          aria-hidden="true"
          viewBox="-240 -240 480 480"
          className="pointer-events-none absolute h-[min(82vw,480px)] w-[min(82vw,480px)] overflow-visible opacity-35"
        >
          {/* Subtle millimeter axis lines */}
          <line x1="-230" y1="0" x2="230" y2="0" stroke="#8c8275" strokeWidth="0.5" strokeDasharray="3 4" />
          <line x1="0" y1="-230" x2="0" y2="230" stroke="#8c8275" strokeWidth="0.5" strokeDasharray="3 4" />
          <circle r="215" fill="none" stroke="#dbcfb8" strokeWidth="0.5" strokeDasharray="1 5" />
          <circle r="175" fill="none" stroke="#dbcfb8" strokeWidth="0.5" />
          <circle r="105" fill="none" stroke="#dbcfb8" strokeWidth="0.5" strokeDasharray="2 3" />
        </svg>

        {/* The Master Loading Mandala SVG */}
        <svg
          ref={mandalaGroupRef}
          viewBox="-240 -240 480 480"
          className="h-[min(78vw,440px)] w-[min(78vw,440px)] overflow-visible"
        >
          <defs>
            <radialGradient id="binduGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d93a20" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#d93a20" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Reveal shockwave ring */}
          <circle
            ref={pulseRingRef}
            r="12"
            cx="0"
            cy="0"
            fill="none"
            stroke="#d93a20"
            strokeWidth="0"
            opacity="0"
          />

          {/* LAYER 1: Outer Celestial & Degree Azimuth Ring (Clockwise) */}
          <g ref={ringOuterRef}>
            {/* Outer dotted circumference */}
            <circle
              data-loader-stroke
              r="205"
              className="fill-none stroke-ink/25"
              strokeWidth="0.8"
              strokeDasharray="400"
            />
            <circle r="198" className="fill-none stroke-ink/20" strokeWidth="0.5" />

            {/* 72 Compass Degree Rays */}
            {spokes(72).map((deg) => (
              <line
                key={`ray-${deg}`}
                x1="0"
                y1="-205"
                x2="0"
                y2={deg % 45 === 0 ? '-190' : deg % 15 === 0 ? '-194' : '-199'}
                stroke="#16130f"
                strokeOpacity={deg % 45 === 0 ? '0.7' : '0.3'}
                strokeWidth={deg % 45 === 0 ? '1' : '0.6'}
                transform={`rotate(${deg})`}
              />
            ))}

            {/* Outer Sunburst Tapered Rays */}
            {spokes(36, 5).map((deg) => (
              <path
                key={`sun-${deg}`}
                d={ray(168, 24, 3.2)}
                className="fill-ink/60"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* LAYER 2: Middle Scallop & Teardrop Wave (Counter-Clockwise) */}
          <g ref={ringMidRef}>
            <circle
              data-loader-stroke
              r="168"
              className="fill-none stroke-ink/45"
              strokeWidth="0.9"
              strokeDasharray="400"
            />

            {/* Scallop Arch Band */}
            {spokes(30).map((deg) => (
              <g key={`scallop-${deg}`} transform={`rotate(${deg})`}>
                <path
                  data-loader-stroke
                  d={scallop(146, 15, 6)}
                  className="fill-none stroke-ink/80"
                  strokeWidth="0.9"
                  strokeDasharray="400"
                />
                <circle cx="0" cy="-154" r="1.8" className="fill-ink/75" />
              </g>
            ))}

            <circle r="146" className="fill-none stroke-ink/35" strokeWidth="0.7" />

            {/* Teardrop Bead Ring */}
            {spokes(24, 7.5).map((deg) => (
              <g key={`drop-${deg}`} transform={`rotate(${deg})`}>
                <path d={drop(118, 20, 6)} className="fill-ink/75" />
                <circle cx="0" cy="-132" r="1.5" className="fill-paper" />
              </g>
            ))}

            <circle
              data-loader-stroke
              r="116"
              className="fill-none stroke-vermillion/40"
              strokeWidth="0.8"
              strokeDasharray="4 3"
            />
          </g>

          {/* LAYER 3: Sacred Lotus Sanctum & Golden Petals (Clockwise) */}
          <g ref={ringInnerRef}>
            {/* 16 Sacred Lotus Petals with double outline */}
            {spokes(16).map((deg) => (
              <g key={`petal-${deg}`} transform={`rotate(${deg})`}>
                <path
                  data-loader-stroke
                  d={petal(72, 36, 12)}
                  className="fill-paper stroke-ink"
                  strokeWidth="1.1"
                  strokeDasharray="400"
                />
                <path d={petal(78, 22, 5)} className="fill-ink/65" />
              </g>
            ))}

            <circle r="72" className="fill-none stroke-ink/50" strokeWidth="0.8" />

            {/* 12 Inner Paisley Arc Points */}
            {spokes(12, 15).map((deg) => (
              <g key={`inner-pt-${deg}`} transform={`rotate(${deg})`}>
                <circle cx="0" cy="-56" r="2.2" className="fill-ink/80" />
                <line x1="0" y1="-48" x2="0" y2="-40" stroke="#16130f" strokeWidth="0.8" strokeOpacity="0.6" />
              </g>
            ))}

            <circle r="44" className="fill-paper stroke-ink/60" strokeWidth="1" />
            <circle r="36" className="fill-none stroke-ink/30" strokeWidth="0.7" strokeDasharray="2 3" />
          </g>

          {/* LAYER 4: The Sacred Bindu (Vermillion Core Center) */}
          <g className="origin-center">
            {/* Outer halo aura */}
            <circle cx="0" cy="0" r="32" fill="url(#binduGlow)" />

            {/* Core dotted ring */}
            {spokes(8).map((deg) => (
              <circle
                key={`core-dot-${deg}`}
                cx="0"
                cy="-22"
                r="1.4"
                className="fill-vermillion/75"
                transform={`rotate(${deg})`}
              />
            ))}

            {/* Sacred vermillion bindu dot */}
            <circle
              data-bindu
              cx="0"
              cy="0"
              r="13"
              className="fill-vermillion stroke-ink shadow-sm"
              strokeWidth="1.2"
            />
            {/* Inner ivory spark */}
            <circle cx="0" cy="0" r="3" className="fill-paper" />
          </g>
        </svg>
      </div>

      {/* Bottom Architectural Gauge & Live Telemetry */}
      <footer className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-3 px-6 pb-8 text-center sm:pb-12">
        {/* Dynamic Poetic Phase Description */}
        <p className="font-mono text-[11px] tracking-[0.24em] text-ink-soft uppercase transition-opacity duration-300">
          {stageText}
        </p>

        {/* Precision Progress Counter */}
        <div className="flex items-center justify-center gap-3">
          <span className="font-mono text-sm font-medium tracking-widest text-ink">
            [&nbsp;{progress.toString().padStart(3, '0')}%&nbsp;]
          </span>
        </div>

        {/* Vermillion Hairline Progress Gauge */}
        <div className="relative h-1 w-full max-w-xs overflow-hidden rounded-full bg-paper-edge/60">
          <div
            className="h-full bg-vermillion transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Micro coordinate metadata */}
        <p className="font-mono text-[9px] tracking-widest text-ink-faint/70 uppercase">
          RADIAL APERTURE · INK ON PAPER · 2026
        </p>
      </footer>
    </div>
  )
}
