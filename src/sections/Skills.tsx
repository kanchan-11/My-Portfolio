import Reveal from '../components/Reveal'
import Mandala from '../components/Mandala'
import { skillGroups, certifications, education } from '../data'

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-clip px-6 py-28 sm:px-10 lg:px-16">
      {/* The same mandala, dropped to a watermark. Motion this faint reads as texture. */}
      <div className="pointer-events-none absolute -right-48 -bottom-40 w-[34rem] opacity-[0.06]">
        <Mandala className="w-full" />
      </div>

      <Reveal className="relative mx-auto max-w-6xl">
        <p data-reveal className="eyebrow">
          03 — Toolkit
        </p>
        <h2 data-reveal className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
          What I reach for
        </h2>

        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group) => (
            <div key={group.title} data-reveal>
              <h3 className="border-b border-paper-edge pb-3 font-mono text-xs tracking-[0.18em] text-vermillion uppercase">
                {group.title}
              </h3>
              <ul className="mt-5 space-y-2">
                {group.items.map((item) => (
                  <li key={item} className="text-[0.9375rem] text-ink-soft">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-24 grid gap-x-10 gap-y-12 lg:grid-cols-2">
          <div data-reveal>
            <h3 className="border-b border-paper-edge pb-3 font-mono text-xs tracking-[0.18em] text-vermillion uppercase">
              Certifications
            </h3>
            <ul className="mt-5 space-y-3">
              {certifications.map((cert) => (
                <li key={cert.name} className="flex justify-between gap-6 text-[0.9375rem]">
                  <span className="text-ink-soft text-pretty">{cert.name}</span>
                  <span className="shrink-0 font-mono text-xs text-ink-faint">
                    {cert.issuer} {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal>
            <h3 className="border-b border-paper-edge pb-3 font-mono text-xs tracking-[0.18em] text-vermillion uppercase">
              Education
            </h3>
            <ul className="mt-5 space-y-5">
              {education.map((entry) => (
                <li key={entry.school}>
                  <p className="text-[0.9375rem] font-medium text-pretty">{entry.detail}</p>
                  <p className="mt-1 text-sm text-ink-soft text-pretty">{entry.school}</p>
                  <p className="mt-1 font-mono text-xs text-ink-faint">
                    {entry.period} · {entry.score}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
