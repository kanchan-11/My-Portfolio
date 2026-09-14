import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'
import { useSiteData } from '../context/SiteDataContext'

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { contact, socialLinks, profile } = siteData

  const email = contact.email || profile.email
  const phone = contact.phone || profile.phone

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const title = splitReveal(root.current!.querySelectorAll('[data-title]'), {
          start: 'top 80%',
          stagger: 0.1,
        })

        gsap.fromTo(
          '[data-close]',
          { yPercent: 18, scale: 0.97 },
          {
            yPercent: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'center center',
              scrub: 0.6,
            },
          },
        )

        return () => title.revert()
      })
    },
    { scope: root, dependencies: [contact, socialLinks, profile] },
  )

  return (
    <section ref={root} id="contact" className="px-6 py-32 sm:px-10 lg:px-16">
      <Reveal className="mx-auto max-w-6xl" stagger={0.07}>
        <p data-reveal className="eyebrow">
          {contact.eyebrow || '05 — Contact'}
        </p>

        <h2
          data-close
          data-title
          className="display-lg mt-6 max-w-3xl text-[clamp(2.5rem,7vw,5rem)]"
        >
          {contact.headingPrefix || 'Open to backend and full-stack roles.'}{' '}
          <span className="italic text-vermillion">{contact.headingHighlight || 'Say hello.'}</span>
        </h2>

        <div data-reveal className="mt-12 flex flex-wrap gap-3">
          {email && (
            <a href={`mailto:${email}`} className="btn btn-solid">
              {email}
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn-outline">
              {phone}
            </a>
          )}
        </div>

        <ul data-reveal className="mt-16 flex flex-wrap gap-x-8 gap-y-3">
          {socialLinks.map((link) => (
            <li key={link.id || link.label}>
              <a
                href={link.href}
                target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noreferrer"
                className="group inline-flex items-baseline gap-1.5 font-mono text-sm tracking-wide text-ink-soft transition-colors duration-200 hover:text-vermillion"
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
