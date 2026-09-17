import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'
import MandalaWatermark from '../components/MandalaWatermark'

export default function StudioPage() {
  const root = useRef<HTMLDivElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)
  const { siteData } = useSiteData()
  const { studio } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Background Mandala Watermark counter-rotation scrubbed to scroll
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            rotation: -180,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.2,
            },
          })
        }

        // 2. Inking line drawing across on scroll across the header divider
        gsap.fromTo(
          '[data-studio-line]',
          { drawSVG: '0% 0%' },
          {
            drawSVG: '0% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-studio-header]',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        )

        // 3. Staggered header entrance
        const headerTl = gsap.timeline({ defaults: { ease: 'ink' } })
        headerTl
          .fromTo(
            '[data-studio-badge]',
            { opacity: 0, scale: 0.85, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.7)', clearProps: 'transform,opacity' },
          )
          .fromTo(
            '[data-studio-title]',
            { opacity: 0, y: 25 },
            { opacity: 1, y: 0, duration: 0.75, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.3',
          )
          .fromTo(
            '[data-studio-subtitle]',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.65, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.35',
          )

        // 4. Decoupled Sketchbook Photo Parallax & Smooth Zoom
        gsap.fromTo(
          '[data-studio-parallax]',
          { yPercent: 4 },
          {
            yPercent: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-studio-grid]',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )

        gsap.fromTo(
          '[data-studio-photo]',
          { scale: 1.08 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-studio-grid]',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          },
        )

        // 5. Staggered paragraph reveals for essay text
        gsap.fromTo(
          '[data-studio-p]',
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-studio-essay]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // 6. Staggered reveal for Draw Studio launcher card
        gsap.fromTo(
          '[data-studio-launcher]',
          { opacity: 0, y: 32, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-studio-launcher]',
              start: 'top 88%',
              once: true,
            },
          },
        )

        // 7. Desktop fine-pointer interactions: 3D Tilt Card & Magnetic Buttons
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          // Inner 3D tilt card tracking cursor coordinates
          const photoCard = root.current?.querySelector<HTMLElement>('[data-studio-tilt]')
          if (photoCard) {
            const rx = gsap.quickTo(photoCard, 'rotationX', { duration: 0.6, ease: 'power3.out' })
            const ry = gsap.quickTo(photoCard, 'rotationY', { duration: 0.6, ease: 'power3.out' })

            const onPhotoMove = (e: MouseEvent) => {
              const rect = photoCard.getBoundingClientRect()
              const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
              const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
              ry(nx * 7)
              rx(-ny * 7)
            }

            const onPhotoLeave = () => {
              rx(0)
              ry(0)
            }

            photoCard.addEventListener('mousemove', onPhotoMove)
            photoCard.addEventListener('mouseleave', onPhotoLeave)
          }

          // Magnetic Buttons
          const magneticBtns = root.current?.querySelectorAll<HTMLElement>('[data-magnetic]')
          magneticBtns?.forEach((btn) => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power2.out' })
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power2.out' })

            const handleMove = (e: MouseEvent) => {
              const rect = btn.getBoundingClientRect()
              const rawX = (e.clientX - (rect.left + rect.width / 2)) * 0.08
              const rawY = (e.clientY - (rect.top + rect.height / 2)) * 0.08
              xTo(gsap.utils.clamp(-5, 5, rawX))
              yTo(gsap.utils.clamp(-5, 5, rawY))
            }

            const handleLeave = () => {
              xTo(0)
              yTo(0)
            }

            btn.addEventListener('mousemove', handleMove)
            btn.addEventListener('mouseleave', handleLeave)
          })
        }
      })
    },
    { scope: root, dependencies: [studio.title, studio.paragraphs, studio.photoUrl] },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative overflow-hidden">
        {/* Background MandalaWatermark with scroll-scrubbed counter-rotation */}
        <div className="pointer-events-none absolute -top-28 -right-28 z-0 hidden opacity-35 lg:block overflow-hidden select-none">
          <MandalaWatermark ref={watermarkRef} size={560} innerOpacity={0.06} />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-12 pb-24 sm:px-10 lg:px-16">
          <div data-studio-header className="relative border-b border-paper-edge/60 pb-8 mb-16">
            <div
              data-studio-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              Fine-tip Ink & Symmetry
            </div>
            <h1
              data-studio-title
              className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal"
            >
              {studio.title || 'The other thing I do with a fine tip'}
            </h1>
            <p data-studio-subtitle className="mt-3 max-w-2xl text-base text-ink-soft">
              Why drawing thousands of patient ink strokes informs the mindset behind building mission-critical backend systems.
            </p>

            {/* Inking line SVG that draws across on scroll */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 4"
              preserveAspectRatio="none"
              className="absolute -bottom-[2px] left-0 w-full h-[3px] overflow-visible pointer-events-none"
            >
              <line
                data-studio-line
                x1="0"
                y1="2"
                x2="1200"
                y2="2"
                className="stroke-vermillion"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div data-studio-grid className="grid items-start gap-16 lg:grid-cols-[1fr_1.1fr]">
            {/* Decoupled Sketchbook Photo: Outer Parallax Container */}
            <div data-studio-parallax className="relative will-change-transform">
              {/* Inner 3D Tilt Card */}
              <div
                data-studio-tilt
                style={{ transformStyle: 'preserve-3d', perspective: '1000px', willChange: 'transform' }}
                className="overflow-hidden rounded-2xl border border-paper-edge bg-paper shadow-2xl cursor-crosshair"
              >
                <img
                  data-studio-photo
                  src={studio.photoUrl || '/mandala-art2.png'}
                  alt={studio.photoAlt || 'Hand-drawn mandala artwork in sketchbook'}
                  className="w-full object-cover block will-change-transform"
                />
              </div>
              <p className="mt-4 font-mono text-xs text-ink-soft text-center sm:text-left">
                {studio.photoCaption || 'Sketchbook · ink on paper'}
              </p>
            </div>

            <div data-studio-essay className="space-y-6 text-lg leading-relaxed text-ink-soft">
              {studio.paragraphs.map((para, i) => (
                <p key={i} data-studio-p className="text-pretty">
                  {para}
                </p>
              ))}

              <div
                data-studio-launcher
                className="mt-10 rounded-2xl border border-paper-edge bg-paper-deep/40 p-8 shadow-xs"
              >
                <h3 className="display-lg text-2xl text-ink">Try the Interactive Drawing Studio</h3>
                <p className="mt-2 text-sm text-ink-soft">
                  Experience symmetrical mandala creation directly in your browser on an infinite vector ink canvas.
                </p>
                <div className="mt-6 flex flex-wrap gap-4 sm:gap-5">
                  <a href="/draw" data-magnetic className="btn btn-solid text-xs transition-colors">
                    Launch Draw Studio Canvas ↗
                  </a>
                  <a href="/contact" data-magnetic className="btn btn-outline text-xs transition-colors">
                    Say Hello →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
