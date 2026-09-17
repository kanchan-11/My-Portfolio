import { useState, useRef } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import type { SiteData } from '../../../types/content'

interface BackupRestoreTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

interface PreviewInfo {
  filename: string
  detectedFiles: string[]
  counts: Record<string, number | boolean>
  valid: boolean
}

export default function BackupRestoreTab({ siteData, token, onDataUpdated }: BackupRestoreTabProps) {
  // Backup download state
  const [downloading, setDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  // Restore state
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [previewInfo, setPreviewInfo] = useState<PreviewInfo | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(false)
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null)
  const [restoreError, setRestoreError] = useState<string | null>(null)
  const [confirmSafety, setConfirmSafety] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // 1. Download Backup (.zip)
  const handleDownloadBackup = async () => {
    try {
      setDownloading(true)
      setDownloadError(null)
      setDownloadSuccess(null)

      const res = await fetch('/api/admin/backup', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Download failed: ${res.statusText}`)
      }

      // Extract filename from header or build fallback
      const disposition = res.headers.get('content-disposition')
      let filename = 'portfolio-backup.zip'
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename="?([^"]+)"?/)
        if (match && match[1]) {
          filename = match[1]
        }
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      setDownloadSuccess(`Backup archive "${filename}" downloaded successfully!`)
      setTimeout(() => setDownloadSuccess(null), 6000)
    } catch (err: any) {
      setDownloadError(err.message || 'Failed to download backup zip')
    } finally {
      setDownloading(false)
    }
  }

  // 2. Handle File Selection & Inspect
  const handleFileChange = async (file: File) => {
    setSelectedFile(file)
    setPreviewInfo(null)
    setPreviewError(null)
    setRestoreSuccess(null)
    setRestoreError(null)
    setConfirmSafety(false)

    try {
      setPreviewing(true)
      const formData = new FormData()
      formData.append('backup', file)

      const res = await fetch('/api/admin/restore/preview', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to inspect backup file')
      }

      setPreviewInfo(data)
    } catch (err: any) {
      setPreviewError(err.message || 'Failed to parse file')
    } finally {
      setPreviewing(false)
    }
  }

  const onFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0])
    }
  }

  const handleDrag = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  // 3. Confirm & Execute Restore
  const handleExecuteRestore = async () => {
    if (!selectedFile) return
    if (!confirmSafety) {
      alert('Please check the confirmation box before proceeding.')
      return
    }

    try {
      setRestoring(true)
      setRestoreError(null)
      setRestoreSuccess(null)

      const formData = new FormData()
      formData.append('backup', selectedFile)

      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to restore database')
      }

      setRestoreSuccess(
        `Database successfully restored! Synchronized ${data.detectedFiles?.length || 0} page files into SQLite.`,
      )
      setSelectedFile(null)
      setPreviewInfo(null)
      setConfirmSafety(false)
      if (fileInputRef.current) fileInputRef.current.value = ''

      // Refresh global app context
      onDataUpdated()
    } catch (err: any) {
      setRestoreError(err.message || 'Failed to restore database')
    } finally {
      setRestoring(false)
    }
  }

  const handleCancelFile = () => {
    setSelectedFile(null)
    setPreviewInfo(null)
    setPreviewError(null)
    setConfirmSafety(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const pageFiles = [
    { name: 'home.json', label: 'Hero, Bio & Profile', count: '1 Profile Record' },
    { name: 'work.json', label: 'Work & Experiences', count: `${siteData.experiences.length} Experiences` },
    { name: 'projects.json', label: 'Projects & Tech Stacks', count: `${siteData.projects.length} Projects` },
    { name: 'skills.json', label: 'Skills & Toolkit', count: `${siteData.skillGroups.length} Categories` },
    { name: 'certifications.json', label: 'Industry Certifications', count: `${siteData.certifications.length} Certs` },
    { name: 'education.json', label: 'Education Records', count: `${siteData.education.length} Records` },
    { name: 'studio.json', label: 'Studio & Mandala Art', count: '1 Studio Setting' },
    { name: 'contact.json', label: 'Contact Info & Socials', count: `${siteData.socialLinks.length} Social Links` },
    { name: 'navigation.json', label: 'Header & Nav Links', count: `${siteData.navLinks.length} Nav Links` },
    { name: 'footer.json', label: 'Footer Settings', count: '1 Footer Setting' },
  ]

  return (
    <div className="space-y-10">
      {/* Overview Card */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-2xl">Backup & Restore</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Export your entire portfolio content into an organized ZIP archive containing human-readable,
              page-specific JSON files. Restore at any time to recover or migrate your site data.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3.5 py-1.5 font-mono text-xs text-ink-soft">
            <span>📦</span>
            <span>Portable JSON + ZIP Standard</span>
          </div>
        </div>
      </div>

      {/* Grid: Backup (Download) and Restore (Upload) */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* LEFT COLUMN: BACKUP */}
        <div className="flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-vermillion/10 text-xl text-vermillion">
                ⬇️
              </div>
              <div>
                <h3 className="display-lg text-lg">Download Backup Archive</h3>
                <p className="font-mono text-xs text-ink-faint">ZIP FORMAT · PAGE-SPECIFIC JSON FILES</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-soft leading-relaxed">
              When you download a backup, the server packages each section of your portfolio into individual, formatted
              JSON files inside a single ZIP file. You can store this archive safely, version-control it in git, or inspect
              the files in any code editor.
            </p>

            {/* Notification messages */}
            {downloadSuccess && (
              <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-3 font-mono text-xs text-green-700">
                ✓ {downloadSuccess}
              </div>
            )}
            {downloadError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-600">
                ✕ {downloadError}
              </div>
            )}

            {/* Included Files Breakdown */}
            <div className="mt-6 rounded-xl border border-paper-edge/80 bg-paper-deep/30 p-4">
              <div className="flex items-center justify-between border-b border-paper-edge pb-2">
                <span className="font-mono text-[0.7rem] uppercase tracking-wider text-ink-faint">
                  Archive Contents ({pageFiles.length} files)
                </span>
                <span className="font-mono text-[0.7rem] text-vermillion font-medium">Live SQLite DB</span>
              </div>
              <ul className="mt-2.5 divide-y divide-paper-edge/50 space-y-1.5 font-mono text-xs">
                {pageFiles.map((file) => (
                  <li key={file.name} className="flex items-center justify-between pt-1.5 text-ink-soft">
                    <span className="flex items-center gap-2">
                      <span className="text-vermillion">📄</span>
                      <span className="font-semibold text-ink">{file.name}</span>
                    </span>
                    <span className="text-[0.7rem] text-ink-faint">{file.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-paper-edge">
            <button
              type="button"
              onClick={handleDownloadBackup}
              disabled={downloading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 font-mono text-xs font-semibold tracking-wider text-paper uppercase transition-all hover:bg-vermillion hover:shadow-md disabled:opacity-50 cursor-pointer"
            >
              <span>{downloading ? '⏳' : '💾'}</span>
              <span>{downloading ? 'Generating ZIP Archive...' : 'Download Backup (.zip)'}</span>
            </button>
            <p className="mt-2 text-center font-mono text-[0.68rem] text-ink-faint">
              Admin credentials are excluded for safety. Pure portfolio content only.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: RESTORE */}
        <div className="flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-vermillion/10 text-xl text-vermillion">
                ⬆️
              </div>
              <div>
                <h3 className="display-lg text-lg">Restore from Backup</h3>
                <p className="font-mono text-xs text-ink-faint">UPLOAD .ZIP OR PAGE .JSON FILES</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-soft leading-relaxed">
              Upload a previously downloaded ZIP backup (or an individual page JSON file). The system will safely inspect
              the package before writing changes to SQLite.
            </p>

            {/* Notification messages */}
            {restoreSuccess && (
              <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-3.5 font-mono text-xs text-green-700">
                ✓ {restoreSuccess}
              </div>
            )}
            {restoreError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 font-mono text-xs text-red-600">
                ✕ {restoreError}
              </div>
            )}

            {/* File Drop Area (When no file inspected) */}
            {!previewInfo && (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
                  dragActive
                    ? 'border-vermillion bg-vermillion/5 scale-[1.01]'
                    : 'border-paper-edge bg-paper-deep/20 hover:border-vermillion/60 hover:bg-paper-deep/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip,.json"
                  onChange={onFileInputChange}
                  className="hidden"
                />
                <div className="text-3xl mb-2">{previewing ? '⏳' : '📦'}</div>
                <p className="font-mono text-xs font-semibold text-ink">
                  {previewing ? 'Inspecting file package...' : 'Click to browse or drag & drop ZIP here'}
                </p>
                <p className="mt-1 font-mono text-[0.7rem] text-ink-faint">
                  Accepts .zip backup archives or page-specific .json files (up to 15MB)
                </p>
              </div>
            )}

            {previewError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-600">
                ✕ {previewError}
              </div>
            )}

            {/* Preview Box after inspection */}
            {previewInfo && (
              <div className="mt-6 rounded-2xl border border-vermillion/40 bg-vermillion/5 p-5">
                <div className="flex items-center justify-between border-b border-vermillion/20 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📁</span>
                    <span className="font-mono text-xs font-bold text-ink truncate max-w-[220px]">
                      {previewInfo.filename}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelFile}
                    className="font-mono text-xs text-ink-faint hover:text-red-600 cursor-pointer"
                  >
                    ✕ Cancel
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  <p className="font-mono text-[0.72rem] text-ink-soft uppercase tracking-wider">
                    Detected {previewInfo.detectedFiles.length} Recognized Page File(s):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {previewInfo.detectedFiles.map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 rounded-md border border-paper-edge bg-paper px-2 py-1 font-mono text-[0.7rem] text-ink"
                      >
                        <span className="text-green-600">✓</span> {f}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 rounded-lg border border-paper-edge bg-paper/80 p-3 font-mono text-[0.72rem] text-ink-soft">
                    <p className="font-semibold text-ink">Records to sync into SQLite:</p>
                    <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1">
                      {previewInfo.counts.profile ? <span>✓ Hero & Profile</span> : null}
                      {Number(previewInfo.counts.experiences) > 0 ? (
                        <span>✓ {previewInfo.counts.experiences} Experiences</span>
                      ) : null}
                      {Number(previewInfo.counts.projects) > 0 ? (
                        <span>✓ {previewInfo.counts.projects} Projects</span>
                      ) : null}
                      {Number(previewInfo.counts.skillGroups) > 0 ? (
                        <span>✓ {previewInfo.counts.skillGroups} Skill Groups</span>
                      ) : null}
                      {Number(previewInfo.counts.certifications) > 0 ? (
                        <span>✓ {previewInfo.counts.certifications} Certifications</span>
                      ) : null}
                      {Number(previewInfo.counts.education) > 0 ? (
                        <span>✓ {previewInfo.counts.education} Education</span>
                      ) : null}
                      {previewInfo.counts.studio ? <span>✓ Studio Section</span> : null}
                      {previewInfo.counts.contact ? <span>✓ Contact Info</span> : null}
                      {Number(previewInfo.counts.socialLinks) > 0 ? (
                        <span>✓ {previewInfo.counts.socialLinks} Social Links</span>
                      ) : null}
                      {previewInfo.counts.header ? <span>✓ Header & Nav</span> : null}
                      {previewInfo.counts.footer ? <span>✓ Footer</span> : null}
                    </div>
                  </div>
                </div>

                {/* Safety confirmation checkbox */}
                <div className="mt-4 pt-3 border-t border-vermillion/20">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={confirmSafety}
                      onChange={(e) => setConfirmSafety(e.target.checked)}
                      className="mt-0.5 rounded border-paper-edge text-vermillion focus:ring-vermillion cursor-pointer"
                    />
                    <span>
                      I understand this action will <strong>replace corresponding data</strong> in the SQLite database
                      with the records found in this backup.
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-paper-edge">
            {previewInfo ? (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCancelFile}
                  disabled={restoring}
                  className="rounded-xl border border-paper-edge px-4 py-3 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRestore}
                  disabled={restoring || !confirmSafety}
                  className="flex-1 rounded-xl bg-vermillion px-5 py-3 font-mono text-xs font-semibold tracking-wider text-white uppercase transition-all hover:bg-vermillion/90 hover:shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {restoring ? 'Restoring Database...' : 'Confirm & Restore to Database'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-paper-edge bg-paper px-5 py-3 font-mono text-xs font-semibold tracking-wider text-ink uppercase transition-colors hover:border-vermillion hover:text-vermillion cursor-pointer"
              >
                <span>Select Backup Archive (.zip)</span>
              </button>
            )}
            <p className="mt-2 text-center font-mono text-[0.68rem] text-ink-faint">
              Atomic transaction with automatic rollback if any validation fails.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
