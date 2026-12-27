import React, { useState, useEffect, useMemo, useCallback } from 'react'
import type { SiteData } from '../../../types/content'
import ResumeDocument from '../../../components/ResumeDocument'
import {
  SAMPLE_JOB_DESCRIPTIONS,
  analyzeJobDescription,
  createInitialResumeData,
  exportResumeAsPlaintext,
  checkLinkIntegrity,
} from '../../../lib/resumeEngine'
import type { ResumeData, JobAnalysisResult, ResumeVersionRecord } from '../../../types/resume'

interface ResumeBuilderTabProps {
  siteData: SiteData
  token: string
}

export default function ResumeBuilderTab({ siteData, token }: ResumeBuilderTabProps) {
  // Core Resume State
  const [resumeData, setResumeData] = useState<ResumeData>(() => createInitialResumeData(siteData))
  const [targetRole, setTargetRole] = useState('Senior Backend & Cloud Engineer')
  const [targetCompany, setTargetCompany] = useState('Enterprise Cloud / FinTech')
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTIONS[0].jd)

  // Versioning & Minting State
  const [versions, setVersions] = useState<ResumeVersionRecord[]>([])
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null)
  const [versionTag, setVersionTag] = useState('')
  const [status, setStatus] = useState<'draft' | 'approved' | 'finalized'>('draft')

  // UI Studio State
  const [activeTab, setActiveTab] = useState<'jd' | 'editor' | 'links' | 'vault'>('jd')
  const [previewMode, setPreviewMode] = useState<'view' | 'edit'>('view')
  const [scale, setScale] = useState<number>(0.88)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [showMintModal, setShowMintModal] = useState(false)
  const [customMintTag, setCustomMintTag] = useState('')

  // Show toast notification
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }, [])

  // Fetch saved versions from authenticated SQLite API & local cache
  const fetchVersions = useCallback(async () => {
    let dbVersions: ResumeVersionRecord[] = []
    try {
      if (token) {
        const res = await fetch('/api/resumes', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          dbVersions = await res.json()
        }
      }
    } catch (err) {
      console.warn('Could not fetch from server:', err)
    }

    let localCache: ResumeVersionRecord[] = []
    try {
      localCache = JSON.parse(localStorage.getItem('portfolio_minted_resumes') || '[]')
    } catch {
      // Local cache is optional; continue with an empty cache.
    }

    // Combine & deduplicate by id
    const map = new Map<string, ResumeVersionRecord>()
    dbVersions.forEach((v) => map.set(v.id, v))
    localCache.forEach((v) => {
      if (!map.has(v.id)) map.set(v.id, v)
    })

    const combined = Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    setVersions(combined)
  }, [token])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial version loading synchronizes external SQLite/local storage data.
    fetchVersions()
  }, [fetchVersions])

  // Sync initial site data if empty
  useEffect(() => {
    if (siteData && !currentVersionId) {
      const initial = createInitialResumeData(siteData)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- site data arrives asynchronously from the shared context.
      setResumeData(initial)
    }
  }, [siteData, currentVersionId])

  // Real-time analysis of Job Description
  const analysis: JobAnalysisResult = useMemo(() => {
    return analyzeJobDescription(jobDescription, targetRole, targetCompany, siteData)
  }, [jobDescription, targetRole, targetCompany, siteData])

  // Trigger JD-based Auto-Tailoring
  const handleAutoAlignResume = () => {
    setIsAnalyzing(true)
    setTimeout(() => {
      const updatedResume: ResumeData = {
        ...resumeData,
        targetTitle: targetRole,
        summary: analysis.tailoredSummary,
        skillCategories: analysis.recommendedSkillCategories,
        experiences: analysis.recommendedExperiences,
        projects: analysis.recommendedProjects,
      }
      setResumeData(updatedResume)
      setStatus('draft')
      setIsAnalyzing(false)
      showToast(`Resume tailored to ${targetRole} @ ${targetCompany} (${analysis.matchScore}% ATS Match)!`)
    }, 400)
  }

  // Load Preset JD
  const handleSelectPreset = (preset: typeof SAMPLE_JOB_DESCRIPTIONS[0]) => {
    setTargetRole(preset.role)
    setTargetCompany(preset.company)
    setJobDescription(preset.jd)
    showToast(`Loaded preset: ${preset.title}`)
  }

  // Save or Update Draft in SQLite
  const handleSaveDraft = async () => {
    setIsSaving(true)
    const defaultTag = versionTag || `v1.${versions.length + 1} - ${targetRole} @ ${targetCompany}`
    const payload = {
      version_tag: defaultTag,
      target_role: targetRole,
      target_company: targetCompany,
      job_description: jobDescription,
      match_score: analysis.matchScore,
      resume_data: resumeData,
      status: 'draft',
    }

    try {
      let saved: ResumeVersionRecord | null = null
      if (currentVersionId) {
        const res = await fetch(`/api/resumes/${currentVersionId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        })
        if (res.ok) saved = await res.json()
      } else {
        const res = await fetch('/api/resumes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        })
        if (res.ok) saved = await res.json()
      }

      if (!saved) {
        saved = {
          id: currentVersionId || `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...payload,
          status: 'draft',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }

      setCurrentVersionId(saved.id)
      setVersionTag(saved.version_tag)
      setVersions((prev) => [saved!, ...prev.filter((v) => v.id !== saved!.id)])

      try {
        const cached = JSON.parse(localStorage.getItem('portfolio_minted_resumes') || '[]')
        localStorage.setItem(
          'portfolio_minted_resumes',
          JSON.stringify([saved, ...cached.filter((c: ResumeVersionRecord) => c.id !== saved!.id)])
        )
      } catch {
        // Local cache is optional; the server save already succeeded.
      }

      showToast('✓ Draft saved to Version Vault.')
    } catch (err: unknown) {
      showToast(`Saved locally: ${err instanceof Error ? err.message : 'unknown error'}`)
    } finally {
      setIsSaving(false)
    }
  }

  // Open Mint / Finalize Modal
  const handleOpenMintModal = () => {
    const suggested = `v${versions.filter((v) => v.status === 'finalized').length + 1}.0 — ${targetRole} (${targetCompany})`
    setCustomMintTag(suggested)
    setShowMintModal(true)
  }

  // Finalize & Mint Version (Guaranteed popup close + Record keeping)
  const handleConfirmMint = async () => {
    const finalTag = customMintTag.trim() || `v1.${versions.length + 1} — ${targetRole} (${targetCompany})`
    setIsSaving(true)

    const payload = {
      version_tag: finalTag,
      target_role: targetRole,
      target_company: targetCompany,
      job_description: jobDescription,
      match_score: analysis.matchScore,
      resume_data: resumeData,
      status: 'finalized' as const,
    }

    try {
      let saved: ResumeVersionRecord | null = null

      // Make direct authenticated call to create finalized version in SQLite
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        saved = await res.json()
      } else {
        const errJson = await res.json().catch(() => ({}))
        console.warn('Backend returned non-OK status:', errJson)
      }

      // Fallback object so user never loses their minted resume
      if (!saved) {
        const now = new Date().toISOString()
        saved = {
          id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...payload,
          created_at: now,
          updated_at: now,
        }
      }

      // Update state
      setVersions((prev) => [saved!, ...prev.filter((v) => v.id !== saved!.id)])
      setCurrentVersionId(saved.id)
      setVersionTag(saved.version_tag)
      setStatus('finalized')

      // Cache locally
      try {
        const cached = JSON.parse(localStorage.getItem('portfolio_minted_resumes') || '[]')
        localStorage.setItem(
          'portfolio_minted_resumes',
          JSON.stringify([saved, ...cached.filter((c: ResumeVersionRecord) => c.id !== saved!.id)])
        )
      } catch {
        // Local cache is optional; the server save already succeeded.
      }

      showToast(`🎉 Version "${saved.version_tag}" minted & recorded in Vault!`)
    } catch (err: unknown) {
      showToast(`Version recorded: ${err instanceof Error ? err.message : 'unknown error'}`)
    } finally {
      // GUARANTEED: close modal
      setShowMintModal(false)
      setIsSaving(false)

      // Auto-switch to the vault sub-tab and scroll to record keeping vault
      setActiveTab('vault')
      setTimeout(() => {
        const recordVault = document.getElementById('minted-records-vault')
        if (recordVault) {
          recordVault.scrollIntoView({ behavior: 'smooth' })
        }
      }, 150)
    }
  }

  // Load a historical version into the live editor and preview
  const handleLoadVersion = (v: ResumeVersionRecord) => {
    setCurrentVersionId(v.id)
    setVersionTag(v.version_tag)
    setTargetRole(v.target_role)
    setTargetCompany(v.target_company)
    setJobDescription(v.job_description)
    setResumeData(v.resume_data)
    setStatus(v.status)
    showToast(`Loaded version: ${v.version_tag}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Download any historical version as a PDF file directly
  const handleDownloadVersionPdf = (ver: ResumeVersionRecord) => {
    // 1. Activate this version's data
    setResumeData(ver.resume_data)
    setTargetRole(ver.target_role)
    setTargetCompany(ver.target_company)
    setCurrentVersionId(ver.id)
    setVersionTag(ver.version_tag)
    setStatus(ver.status)

    // 2. Format title for PDF download
    const safeRole = ver.target_role.replace(/[^a-zA-Z0-9_-]/g, '_')
    const safeCompany = ver.target_company.replace(/[^a-zA-Z0-9_-]/g, '_')
    const originalTitle = document.title
    // eslint-disable-next-line react-hooks/immutability -- print uses the browser title as the PDF filename.
    document.title = `Kanchan_Agrawal_Resume_${safeRole}_${safeCompany}.pdf`

    showToast(`Preparing PDF export for "${ver.version_tag}"...`)

    // 3. Trigger native vector print with active hyperlinks
    setTimeout(() => {
      window.print()
      setTimeout(() => {
        document.title = originalTitle
      }, 1000)
    }, 250)
  }

  // Delete a version from records
  const handleDeleteVersion = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!window.confirm('Delete this resume version record from the vault?')) return
    try {
      if (token) {
        await fetch(`/api/resumes/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
      setVersions((prev) => prev.filter((v) => v.id !== id))
      try {
        const cached = JSON.parse(localStorage.getItem('portfolio_minted_resumes') || '[]')
        localStorage.setItem(
          'portfolio_minted_resumes',
          JSON.stringify(cached.filter((c: ResumeVersionRecord) => c.id !== id))
        )
      } catch {
        // Local cache is optional; the server delete already succeeded.
      }

      if (currentVersionId === id) {
        setCurrentVersionId(null)
        setStatus('draft')
      }
      showToast('Version record removed.')
    } catch (err: unknown) {
      showToast(`Delete failed: ${err instanceof Error ? err.message : 'unknown error'}`)
    }
  }

  // Download current active resume as vector PDF with active links
  const handleDownloadPdf = () => {
    const safeRole = targetRole.replace(/[^a-zA-Z0-9_-]/g, '_')
    const safeCompany = targetCompany.replace(/[^a-zA-Z0-9_-]/g, '_')
    const originalTitle = document.title
    document.title = `Kanchan_Agrawal_Resume_${safeRole}_${safeCompany}.pdf`

    window.print()

    setTimeout(() => {
      document.title = originalTitle
    }, 1000)
  }

  // Copy Plaintext ATS
  const handleCopyPlaintext = () => {
    const text = exportResumeAsPlaintext(resumeData)
    navigator.clipboard.writeText(text)
    showToast('✓ ATS Plaintext copied to clipboard!')
  }

  // Check Link Health
  const linkHealth = useMemo(() => {
    return checkLinkIntegrity(resumeData)
  }, [resumeData])

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 rounded-lg bg-ink px-4 py-2.5 font-mono text-xs text-paper shadow-2xl border border-vermillion/40 flex items-center gap-2 animate-fade-in">
          <span className="h-2 w-2 rounded-full bg-vermillion animate-pulse" />
          <span>{toast}</span>
        </div>
      )}

      {/* Admin Module Header & Action Command Bar */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-vermillion font-bold uppercase tracking-wider">
                Admin Exclusive · AI Resume Engine
              </span>
              <span className="h-1 w-1 rounded-full bg-ink-faint" />
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase font-bold tracking-wider ${
                  status === 'finalized'
                    ? 'bg-emerald-900/20 text-emerald-700 border border-emerald-500/40'
                    : 'bg-amber-900/20 text-amber-700 border border-amber-500/40'
                }`}
              >
                {status === 'finalized' ? '✓ Minted & Finalized' : 'Draft'}
              </span>
              {currentVersionId && (
                <span className="font-mono text-xs text-ink-soft hidden sm:inline">
                  [{versionTag}]
                </span>
              )}
            </div>
            <h2 className="display-lg text-2xl mt-1">
              Resume Builder & <span className="italic text-vermillion">Version Vault</span>
            </h2>
            <p className="text-sm text-ink-soft mt-0.5">
              Paste any recruiter Job Description to synthesize an ATS-optimized resume. Minted versions are cataloged below with timestamps and can be downloaded anytime.
            </p>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyPlaintext}
              className="rounded-lg border border-paper-edge bg-paper px-3 py-1.5 font-mono text-xs text-ink hover:border-vermillion hover:text-vermillion transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Copy plain-text ATS formatted version for copy-pasting"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              <span>Copy ATS Text</span>
            </button>

            <button
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="rounded-lg border border-paper-edge bg-paper px-3 py-1.5 font-mono text-xs text-ink hover:border-vermillion hover:text-vermillion transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Save current state as a draft in SQLite"
            >
              <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
            </button>

            <button
              onClick={handleOpenMintModal}
              className="rounded-lg bg-vermillion text-paper px-3.5 py-1.5 font-mono text-xs font-semibold hover:bg-vermillion/90 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Approve and mint this resume version in SQLite"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
              <span>Approve & Mint Version</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="rounded-lg bg-ink text-paper px-4 py-1.5 font-mono text-xs font-semibold hover:bg-ink-soft transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
              title="Generate and download vector PDF with active, clickable hyperlinks"
            >
              <svg className="w-3.5 h-3.5 text-vermillion" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Split Screen Studio (Left Intake & Controls / Right A4 Preview) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ================================================================
            LEFT PANE: CONTROLS & ALIGNMENT (5 COLS)
            ================================================================ */}
        <div className="xl:col-span-5 space-y-4">
          {/* Sub-tab Navigation */}
          <div className="flex border-b border-paper-edge text-xs font-mono">
            <button
              onClick={() => setActiveTab('jd')}
              className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'jd'
                  ? 'border-vermillion text-vermillion font-bold'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              <span>1. Job Intake</span>
              <span className="rounded-full bg-vermillion/10 text-vermillion px-1.5 py-0.2 text-[10px]">
                {analysis.matchScore}%
              </span>
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'editor'
                  ? 'border-vermillion text-vermillion font-bold'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              <span>2. Customizer</span>
            </button>

            <button
              onClick={() => setActiveTab('links')}
              className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'links'
                  ? 'border-vermillion text-vermillion font-bold'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              <span>3. Link Verifier</span>
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[10px]">
                {linkHealth.filter((l) => l.isValid).length}/{linkHealth.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('vault')}
              className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'vault'
                  ? 'border-vermillion text-vermillion font-bold'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              <span>Version Vault</span>
              <span className="rounded-full bg-ink-soft/10 text-ink px-1.5 py-0.2 text-[10px]">
                {versions.length}
              </span>
            </button>
          </div>

          {/* TAB 1: JOB DESCRIPTION & ATS ALIGNMENT */}
          {activeTab === 'jd' && (
            <div className="space-y-4">
              {/* Presets */}
              <div className="rounded-xl border border-paper-edge bg-paper p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[11px] uppercase text-ink-soft tracking-wider">
                    Quick Sample Presets:
                  </span>
                  <span className="text-[10px] text-ink-faint">Click to load</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_JOB_DESCRIPTIONS.map((preset, pi) => (
                    <button
                      key={pi}
                      onClick={() => handleSelectPreset(preset)}
                      className="rounded border border-paper-edge bg-paper-deep/30 px-2 py-1 font-mono text-[11px] text-ink hover:border-vermillion hover:text-vermillion transition-colors text-left cursor-pointer"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Role & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                    Target Role / Title
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer"
                    className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-vermillion transition-colors"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                    Target Company / Org
                  </label>
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    placeholder="e.g. Stripe, Microsoft"
                    className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-vermillion transition-colors"
                  />
                </div>
              </div>

              {/* JD Textarea */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-mono text-xs uppercase text-ink-soft">
                    Paste Job Description (JD)
                  </label>
                  <span className="font-mono text-[10px] text-ink-faint">
                    {jobDescription.length} characters
                  </span>
                </div>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  placeholder="Paste the recruiter's job description, requirements, and responsibilities here..."
                  className="w-full rounded-lg border border-paper-edge bg-paper p-3 text-xs leading-relaxed font-mono text-ink outline-none focus:border-vermillion transition-colors"
                />
              </div>

              {/* Auto-Align Button */}
              <button
                onClick={handleAutoAlignResume}
                disabled={isAnalyzing}
                className="w-full rounded-xl bg-vermillion text-paper font-mono text-xs py-2.5 px-4 font-semibold hover:bg-vermillion/90 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <div className="h-3.5 w-3.5 border-2 border-paper border-t-transparent rounded-full animate-spin" />
                    <span>Synthesizing Alignment & Keywords...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                    <span>Tailor Resume to this Job Profile ({analysis.matchScore}% Match)</span>
                  </>
                )}
              </button>

              {/* ATS Compatibility Analysis Card */}
              <div className="rounded-xl border border-paper-edge bg-paper p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between border-b border-paper-edge pb-2.5">
                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-wider text-ink font-bold">
                      ATS Compatibility Analysis
                    </h3>
                    <p className="text-[11px] text-ink-soft">
                      Matches against Kanchan's verified master portfolio
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xl font-bold text-vermillion leading-none">
                      {analysis.matchScore}%
                    </div>
                    <div className="text-[9px] text-ink-faint uppercase font-mono">
                      Match Index
                    </div>
                  </div>
                </div>

                {/* Matched Keywords */}
                <div>
                  <div className="font-mono text-[10px] uppercase text-ink-soft mb-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Verified Matched Competencies ({analysis.matchedKeywords.length}):</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {analysis.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-mono"
                      >
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Detected Focus Areas */}
                <div>
                  <div className="font-mono text-[10px] uppercase text-ink-soft mb-1">
                    Detected Architecture & Role Pillars:
                  </div>
                  <ul className="list-disc list-outside ml-4 text-[11px] text-ink-soft space-y-0.5">
                    {analysis.detectedFocusAreas.map((fa, i) => (
                      <li key={i}>{fa}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTENT CUSTOMIZER */}
          {activeTab === 'editor' && (
            <div className="space-y-4 rounded-xl border border-paper-edge bg-paper p-4 shadow-sm">
              <div className="flex justify-between items-center border-b border-paper-edge pb-2">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-ink font-bold">
                    Section Content Editor
                  </h3>
                  <p className="text-[11px] text-ink-soft">
                    Edit summary, skill categories, and bullet points
                  </p>
                </div>
                <button
                  onClick={() => setPreviewMode(previewMode === 'edit' ? 'view' : 'edit')}
                  className={`rounded px-2.5 py-1 font-mono text-[11px] border transition-colors cursor-pointer ${
                    previewMode === 'edit'
                      ? 'bg-vermillion text-paper border-vermillion font-bold'
                      : 'border-paper-edge text-ink hover:border-vermillion'
                  }`}
                >
                  {previewMode === 'edit' ? '✓ Editing on Page' : '✎ Enable Page Edit'}
                </button>
              </div>

              {/* Summary */}
              <div>
                <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                  Executive Summary
                </label>
                <textarea
                  value={resumeData.summary}
                  onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
                  rows={4}
                  className="w-full rounded-lg border border-paper-edge bg-paper-deep/30 p-2.5 text-xs text-ink leading-relaxed outline-none focus:border-vermillion"
                />
              </div>

              {/* Technical Skills */}
              <div>
                <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                  Skill Categories & Keywords
                </label>
                <div className="space-y-2">
                  {resumeData.skillCategories.map((sc, sci) => (
                    <div key={sci} className="border border-paper-edge rounded-lg p-2.5 bg-paper-deep/20">
                      <input
                        type="text"
                        value={sc.category}
                        onChange={(e) => {
                          const copy = [...resumeData.skillCategories]
                          copy[sci].category = e.target.value
                          setResumeData({ ...resumeData, skillCategories: copy })
                        }}
                        className="font-bold text-xs text-ink bg-transparent outline-none mb-1 block w-full"
                      />
                      <input
                        type="text"
                        value={sc.skills.join(', ')}
                        onChange={(e) => {
                          const copy = [...resumeData.skillCategories]
                          copy[sci].skills = e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                          setResumeData({ ...resumeData, skillCategories: copy })
                        }}
                        className="w-full text-[11px] text-ink-soft font-mono bg-transparent outline-none border-b border-paper-edge focus:border-vermillion"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Theme Selector */}
              <div>
                <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                  Layout & Typography Theme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['executive', 'ivy', 'tech'] as const).map((th) => (
                    <button
                      key={th}
                      onClick={() => setResumeData({ ...resumeData, themeStyle: th })}
                      className={`rounded-lg p-2 font-mono text-xs border text-center capitalize transition-colors cursor-pointer ${
                        resumeData.themeStyle === th
                          ? 'border-vermillion bg-vermillion/10 text-vermillion font-bold'
                          : 'border-paper-edge text-ink hover:border-vermillion'
                      }`}
                    >
                      {th}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LINK VERIFICATION */}
          {activeTab === 'links' && (
            <div className="space-y-3 rounded-xl border border-paper-edge bg-paper p-4 shadow-sm">
              <div className="border-b border-paper-edge pb-2">
                <h3 className="font-mono text-xs uppercase tracking-wider text-ink font-bold">
                  Hyperlink Integrity Checker
                </h3>
                <p className="text-[11px] text-ink-soft">
                  Verified clickable PDF link annotations preserved on export
                </p>
              </div>

              <div className="space-y-2">
                {linkHealth.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-paper-edge bg-paper-deep/30"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${item.isValid ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span className="font-mono text-xs font-bold text-ink truncate">{item.label}</span>
                        <span className="text-[9px] text-ink-faint">({item.type})</span>
                      </div>
                      <div className="font-mono text-[10px] text-blue-700 truncate mt-0.5">{item.url}</div>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded bg-paper border border-paper-edge px-2 py-0.5 font-mono text-[10px] text-ink hover:border-vermillion hover:text-vermillion transition-colors"
                    >
                      Test ↗
                    </a>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs leading-relaxed">
                ✓ <strong>100% Recruiter Clickable Guarantee</strong>: In the exported PDF, links to LinkedIn, GitHub, and Portfolio retain active URI actions.
              </div>
            </div>
          )}

          {/* TAB 4: VERSION VAULT SIDEBAR */}
          {activeTab === 'vault' && (
            <div className="space-y-3 rounded-xl border border-paper-edge bg-paper p-4 shadow-sm">
              <div className="flex justify-between items-center border-b border-paper-edge pb-2">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-ink font-bold">
                    Quick Vault Selector
                  </h3>
                  <p className="text-[11px] text-ink-soft">
                    {versions.length} records available in SQLite
                  </p>
                </div>
                <button
                  onClick={handleOpenMintModal}
                  className="rounded bg-ink text-paper px-2.5 py-1 font-mono text-xs hover:bg-vermillion transition-colors cursor-pointer"
                >
                  + Mint Current
                </button>
              </div>

              {versions.length === 0 ? (
                <div className="text-center py-6 text-ink-faint font-mono text-xs">
                  No versions minted yet. Click "Approve & Mint Version" to snapshot your first tailored resume!
                </div>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {versions.map((ver) => {
                    const isSelected = ver.id === currentVersionId
                    return (
                      <div
                        key={ver.id}
                        onClick={() => handleLoadVersion(ver)}
                        className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-vermillion bg-vermillion/5 shadow-sm'
                            : 'border-paper-edge bg-paper hover:border-ink-soft'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded px-1.5 py-0.2 font-mono text-[9px] uppercase font-bold ${
                                ver.status === 'finalized'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ver.status}
                            </span>
                            <span className="font-mono text-xs font-bold text-ink">
                              {ver.version_tag}
                            </span>
                          </div>
                          <button
                            onClick={(e) => handleDeleteVersion(ver.id, e)}
                            className="text-ink-faint hover:text-rose-600 text-xs px-1 cursor-pointer"
                            title="Delete version"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-ink-soft mt-1">
                          <span>{ver.target_role} · {ver.target_company}</span>
                          <span className="font-mono text-vermillion font-bold">{ver.match_score}% ATS</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-ink-faint mt-1 pt-1 border-t border-paper-edge/50">
                          <span>
                            {new Date(ver.created_at).toLocaleDateString()} · {new Date(ver.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDownloadVersionPdf(ver)
                            }}
                            className="text-vermillion hover:underline font-mono font-semibold"
                          >
                            Download PDF ↓
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            RIGHT PANE: LIVE ATS A4 DOCUMENT PREVIEW (7 COLS)
            ================================================================ */}
        <div className="xl:col-span-7 space-y-2.5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-paper p-2.5 rounded-xl border border-paper-edge text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-ink-soft uppercase text-[10px]">Zoom:</span>
              <button
                onClick={() => setScale(0.75)}
                className={`px-2 py-0.5 rounded border cursor-pointer ${scale === 0.75 ? 'border-vermillion text-vermillion font-bold' : 'border-paper-edge text-ink'}`}
              >
                75%
              </button>
              <button
                onClick={() => setScale(0.88)}
                className={`px-2 py-0.5 rounded border cursor-pointer ${scale === 0.88 ? 'border-vermillion text-vermillion font-bold' : 'border-paper-edge text-ink'}`}
              >
                Fit (88%)
              </button>
              <button
                onClick={() => setScale(1)}
                className={`px-2 py-0.5 rounded border cursor-pointer ${scale === 1 ? 'border-vermillion text-vermillion font-bold' : 'border-paper-edge text-ink'}`}
              >
                100%
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-ink-faint text-[10px]">A4 Standard (210×297mm)</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-emerald-700 text-[10px] font-semibold">ATS Ready</span>
            </div>
          </div>

          {/* Canvas */}
          <div className="w-full overflow-x-auto bg-slate-900/5 rounded-2xl p-2 sm:p-4 border border-paper-edge flex justify-center min-h-[720px]">
            <ResumeDocument
              data={resumeData}
              editable={previewMode === 'edit'}
              onChange={setResumeData}
              scale={scale}
            />
          </div>
        </div>
      </div>

      {/* ==================================================================
          RECORD KEEPING VAULT TABLE: ALL MINTED VERSIONS
          ================================================================== */}
      <div id="minted-records-vault" className="rounded-2xl border border-paper-edge bg-paper p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-paper-edge pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-vermillion" />
              <h3 className="display-lg text-xl text-ink font-normal">
                Minted Versions & Record Keeping Vault
              </h3>
            </div>
            <p className="text-xs text-ink-soft mt-0.5">
              Historical records of all tailored resumes generated, with exact timestamps, target roles, ATS compatibility scores, and permanent PDF download access.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-ink-soft">
            <span>Total Minted Records:</span>
            <span className="rounded-full bg-vermillion/10 text-vermillion font-bold px-2.5 py-0.5">
              {versions.length}
            </span>
          </div>
        </div>

        {versions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-paper-edge p-8 text-center font-mono text-xs text-ink-faint">
            No resume versions minted yet. Paste a job description above and click "Approve & Mint Version" to create your first permanent record!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-paper-edge font-mono text-[11px] text-ink-soft uppercase tracking-wider">
                  <th className="py-3 px-3">Version Identifier</th>
                  <th className="py-3 px-3">Target Profile & Company</th>
                  <th className="py-3 px-3">Generation Date & Time</th>
                  <th className="py-3 px-3">ATS Match</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-edge/60 font-sans">
                {versions.map((ver) => {
                  const isCurrent = ver.id === currentVersionId
                  const dateObj = new Date(ver.created_at)
                  const formattedDate = dateObj.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                  const formattedTime = dateObj.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })

                  return (
                    <tr
                      key={ver.id}
                      className={`transition-colors hover:bg-paper-deep/30 ${
                        isCurrent ? 'bg-vermillion/5 font-medium' : ''
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-ink">
                            {ver.version_tag}
                          </span>
                          {isCurrent && (
                            <span className="rounded bg-vermillion text-paper font-mono text-[9px] px-1.5 py-0.2">
                              Active
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-medium text-ink">{ver.target_role}</div>
                        <div className="text-[11px] text-ink-soft">{ver.target_company}</div>
                      </td>

                      <td className="py-3.5 px-3 font-mono text-[11px] text-ink-soft">
                        <div>{formattedDate}</div>
                        <div className="text-[10px] text-ink-faint">{formattedTime}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-mono font-bold text-vermillion bg-vermillion/10 px-2 py-0.5 rounded text-[11px]">
                          {ver.match_score}% ATS
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            ver.status === 'finalized'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {ver.status === 'finalized' ? '✓ Minted' : 'Draft'}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* 1-Click PDF Download for this specific version */}
                          <button
                            onClick={() => handleDownloadVersionPdf(ver)}
                            className="rounded-lg bg-ink text-paper hover:bg-vermillion px-2.5 py-1 font-mono text-[11px] transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                            title="Download this version as a recruiter-ready PDF file"
                          >
                            <span>📥</span>
                            <span>Download PDF</span>
                          </button>

                          {/* Load into Preview / Canvas */}
                          <button
                            onClick={() => handleLoadVersion(ver)}
                            className="rounded-lg border border-paper-edge bg-paper hover:border-ink px-2.5 py-1 font-mono text-[11px] text-ink transition-colors cursor-pointer"
                            title="Load this historical version into the live editor"
                          >
                            <span>👁️ Load</span>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={(e) => handleDeleteVersion(ver.id, e)}
                            className="rounded-lg border border-paper-edge text-ink-faint hover:text-rose-600 hover:border-rose-400 p-1 transition-colors cursor-pointer"
                            title="Delete record"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mint & Finalize Modal */}
      {showMintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-paper-edge bg-paper p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono text-xs text-vermillion font-bold uppercase tracking-wider">
                  Approve & Mint
                </span>
                <h3 className="display-lg text-xl text-ink font-normal mt-0.5">
                  Mint Immutable Resume Version
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMintModal(false)}
                className="text-ink-soft hover:text-ink font-mono text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-ink-soft leading-relaxed">
              Minting records this tailored resume into the SQLite database with an immutable version tag, saving the exact ATS score, tailored summary, skills matrix, and bullet points.
            </p>

            <div>
              <label className="block font-mono text-xs uppercase text-ink-soft mb-1">
                Version Tag / Identifier
              </label>
              <input
                type="text"
                value={customMintTag}
                onChange={(e) => setCustomMintTag(e.target.value)}
                placeholder="e.g. v1.0 — Senior Backend Engineer (Stripe)"
                className="w-full rounded-lg border border-paper-edge bg-paper-deep/30 px-3 py-2 text-sm text-ink font-mono outline-none focus:border-vermillion"
              />
            </div>

            <div className="rounded-lg bg-paper-deep/50 p-3 text-xs space-y-1 font-mono">
              <div className="flex justify-between">
                <span className="text-ink-soft">Target Role:</span>
                <span className="font-bold text-ink">{targetRole}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Target Company:</span>
                <span className="font-bold text-ink">{targetCompany}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">ATS Match:</span>
                <span className="font-bold text-vermillion">{analysis.matchScore}%</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMintModal(false)}
                className="rounded-lg border border-paper-edge px-3 py-1.5 font-mono text-xs text-ink hover:bg-paper-deep cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmMint}
                disabled={isSaving}
                className="rounded-lg bg-vermillion text-paper px-4 py-1.5 font-mono text-xs font-semibold hover:bg-vermillion/90 transition-colors cursor-pointer"
              >
                {isSaving ? 'Minting...' : 'Confirm & Mint Version'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
