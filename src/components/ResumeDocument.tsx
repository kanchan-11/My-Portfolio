import React from 'react'
import type { ResumeData } from '../types/resume'

interface ResumeDocumentProps {
  data: ResumeData
  editable?: boolean
  onChange?: (updated: ResumeData) => void
  scale?: number
}

export default function ResumeDocument({
  data,
  editable = false,
  onChange,
  scale = 1,
}: ResumeDocumentProps) {
  const theme = data.themeStyle || 'executive'

  const handleTextChange = (field: keyof ResumeData, value: any) => {
    if (!editable || !onChange) return
    onChange({
      ...data,
      [field]: value,
    })
  }

  // Format clean display labels for URLs
  const cleanUrlDisplay = (url: string) => {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  }

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
        transition: 'transform 0.15s ease-out',
      }}
      className="w-full flex justify-center py-4"
    >
      <div
        id="resume-print-sheet"
        className={`w-[210mm] min-h-[297mm] bg-white text-slate-900 shadow-2xl p-[14mm] box-border font-sans transition-all relative ${
          theme === 'ivy'
            ? 'font-serif text-[10.5pt] leading-relaxed'
            : theme === 'tech'
            ? 'font-sans text-[10pt] leading-normal'
            : 'font-sans text-[10.5pt] leading-relaxed'
        }`}
      >
        {/* ==================================================================
            HEADER SECTION
            ================================================================== */}
        <header className="border-b border-slate-300 pb-3 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <h1
              className={`text-2xl font-bold tracking-tight text-slate-950 ${
                theme === 'ivy' ? 'font-serif tracking-normal text-3xl' : ''
              }`}
            >
              {editable ? (
                <input
                  type="text"
                  value={data.fullName}
                  onChange={(e) => handleTextChange('fullName', e.target.value)}
                  className="w-full font-bold border-b border-dashed border-slate-400 outline-none bg-amber-50/40 px-1"
                />
              ) : (
                data.fullName
              )}
            </h1>

            <span
              className={`text-sm font-semibold tracking-wide ${
                theme === 'ivy' ? 'italic font-serif text-slate-700' : 'text-slate-800'
              }`}
            >
              {editable ? (
                <input
                  type="text"
                  value={data.targetTitle}
                  onChange={(e) => handleTextChange('targetTitle', e.target.value)}
                  className="font-semibold border-b border-dashed border-slate-400 outline-none bg-amber-50/40 px-1"
                />
              ) : (
                data.targetTitle
              )}
            </span>
          </div>

          {/* Contact & Active Functional Links Cluster */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9pt] text-slate-700 font-medium">
            <span>{data.location}</span>
            <span className="text-slate-400">·</span>

            <a
              href={`mailto:${data.email}`}
              className="text-blue-700 hover:underline transition-colors flex items-center gap-0.5"
              title={`Send email to ${data.email}`}
            >
              <svg className="w-3 h-3 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <span>{data.email}</span>
            </a>

            {data.phone && (
              <>
                <span className="text-slate-400">·</span>
                <span>{data.phone}</span>
              </>
            )}

            <span className="text-slate-400">·</span>
            <a
              href={data.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:underline transition-colors flex items-center gap-0.5 font-semibold"
              title="Open Live Portfolio Website"
            >
              <svg className="w-3 h-3 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                <path d="M2 12h20" />
              </svg>
              <span>{cleanUrlDisplay(data.portfolioUrl)}</span>
            </a>

            <span className="text-slate-400">·</span>
            <a
              href={data.linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:underline transition-colors flex items-center gap-0.5 font-semibold"
              title="Open LinkedIn Profile"
            >
              <svg className="w-3 h-3 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
              <span>{cleanUrlDisplay(data.linkedInUrl)}</span>
            </a>

            <span className="text-slate-400">·</span>
            <a
              href={data.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:underline transition-colors flex items-center gap-0.5 font-semibold"
              title="Open GitHub Profile"
            >
              <svg className="w-3 h-3 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
              <span>{cleanUrlDisplay(data.githubUrl)}</span>
            </a>
          </div>
        </header>

        {/* ==================================================================
            PROFESSIONAL SUMMARY
            ================================================================== */}
        <section className="mb-4">
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5 flex items-center justify-between">
            <span>Professional Summary</span>
            <span className="text-[7.5pt] font-normal tracking-normal text-slate-500 uppercase">
              Targeted Profile
            </span>
          </h2>
          {editable ? (
            <textarea
              value={data.summary}
              onChange={(e) => handleTextChange('summary', e.target.value)}
              rows={3}
              className="w-full text-[9.5pt] leading-relaxed border border-dashed border-slate-300 p-1.5 rounded outline-none bg-amber-50/40 text-slate-800"
            />
          ) : (
            <p className="text-[9.5pt] leading-relaxed text-slate-800 text-justify">
              {data.summary}
            </p>
          )}
        </section>

        {/* ==================================================================
            TECHNICAL SKILLS MATRIX
            ================================================================== */}
        <section className="mb-4">
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
            Technical Proficiencies
          </h2>
          <div className="space-y-1 text-[9pt]">
            {data.skillCategories.map((sc, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                <span className="font-bold text-slate-900 min-w-[170px] shrink-0">
                  {sc.category}:
                </span>
                <span className="text-slate-800 font-normal">
                  {sc.skills.join(' • ')}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================
            PROFESSIONAL EXPERIENCE
            ================================================================== */}
        <section className="mb-4">
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
            Professional Experience
          </h2>
          <div className="space-y-3.5">
            {data.experiences.map((exp, expIdx) => (
              <div key={expIdx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="font-bold text-slate-950 text-[10pt]">
                      {exp.company}
                    </span>
                    <span className="text-slate-500 mx-1.5">|</span>
                    <span className="italic font-medium text-slate-800 text-[9.5pt]">
                      {exp.role}
                    </span>
                  </div>
                  <div className="text-right text-[8.5pt] font-medium text-slate-600">
                    <span>{exp.period}</span>
                    <span className="text-slate-400 mx-1">·</span>
                    <span>{exp.location}</span>
                  </div>
                </div>

                {exp.tags && exp.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-0.5 mb-1 text-[7.5pt] font-mono text-slate-600">
                    {exp.tags.map((t, ti) => (
                      <span
                        key={ti}
                        className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <ul className="mt-1 list-disc list-outside ml-4 space-y-1 text-[9pt] text-slate-800 leading-normal">
                  {exp.bullets.map((bullet, bi) => (
                    <li key={bi} className="pl-0.5">
                      {editable ? (
                        <textarea
                          value={bullet}
                          onChange={(e) => {
                            const newExp = [...data.experiences]
                            newExp[expIdx].bullets[bi] = e.target.value
                            handleTextChange('experiences', newExp)
                          }}
                          rows={2}
                          className="w-full text-[9pt] border border-dashed border-slate-300 p-1 rounded outline-none bg-amber-50/40"
                        />
                      ) : (
                        bullet
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================
            FEATURED PROJECTS & SYSTEMS
            ================================================================== */}
        <section className="mb-4">
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
            Featured Systems & Projects
          </h2>
          <div className="space-y-3">
            {data.projects.map((proj, pi) => (
              <div key={pi} className="break-inside-avoid">
                <div className="flex justify-between items-baseline">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-slate-950 text-[9.5pt]">
                      {proj.title}
                    </span>
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[8pt] text-blue-700 hover:underline font-mono inline-flex items-center gap-0.5"
                        title="View Project Source Code"
                      >
                        [GitHub Link ↗]
                      </a>
                    )}
                    {proj.liveUrl && proj.liveUrl !== proj.githubUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[8pt] text-blue-700 hover:underline font-mono inline-flex items-center gap-0.5"
                        title="View Live Demo"
                      >
                        [Live Demo ↗]
                      </a>
                    )}
                  </div>
                  <span className="text-[8.5pt] font-medium text-slate-500">
                    {proj.period}
                  </span>
                </div>

                <div className="text-[8pt] text-slate-600 font-mono mt-0.5 mb-1">
                  Stack: {proj.stack.join(', ')}
                </div>

                <ul className="list-disc list-outside ml-4 space-y-0.5 text-[9pt] text-slate-800 leading-normal">
                  {proj.bullets.map((b, bi) => (
                    <li key={bi} className="pl-0.5">
                      {editable ? (
                        <textarea
                          value={b}
                          onChange={(e) => {
                            const newProj = [...data.projects]
                            newProj[pi].bullets[bi] = e.target.value
                            handleTextChange('projects', newProj)
                          }}
                          rows={2}
                          className="w-full text-[9pt] border border-dashed border-slate-300 p-1 rounded outline-none bg-amber-50/40"
                        />
                      ) : (
                        b
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================
            EDUCATION & ACCREDITED CERTIFICATIONS
            ================================================================== */}
        <section className="mb-2">
          <h2 className="text-[10pt] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
            Education & Certifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[9pt]">
            <div>
              <h3 className="font-bold text-slate-900 text-[9pt] mb-1">Education</h3>
              <div className="space-y-1.5">
                {data.education.map((edu, ei) => (
                  <div key={ei}>
                    <div className="font-semibold text-slate-900">{edu.institution}</div>
                    <div className="text-slate-700 text-[8.5pt]">
                      {edu.degree} · <span className="font-medium text-slate-600">{edu.score}</span> ({edu.period})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-[9pt] mb-1">Certifications</h3>
              <div className="space-y-1 text-[8.5pt]">
                {data.certifications.map((cert, ci) => (
                  <div key={ci} className="text-slate-800 flex justify-between gap-1">
                    <span>
                      <span className="font-medium">{cert.name}</span>
                      <span className="text-slate-500"> — {cert.issuer}</span>
                    </span>
                    <span className="text-slate-500 font-mono text-[8pt] shrink-0">
                      {cert.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ATS Machine Readable Footer Stamp */}
        <footer className="mt-4 pt-2 border-t border-slate-200 text-[7.5pt] text-slate-400 flex justify-between items-center">
          <span>Candidate: {data.fullName} · {data.targetTitle}</span>
          <span>Verified Links: LinkedIn, GitHub, Portfolio (Active Hyperlinks)</span>
        </footer>
      </div>
    </div>
  )
}
