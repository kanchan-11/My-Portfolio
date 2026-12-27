import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import {
  db,
  getSiteData,
  restoreSiteData,
  getResumeVersions,
  getResumeVersionById,
  createResumeVersion,
  updateResumeVersion,
  deleteResumeVersion,
  finalizeResumeVersion,
} from './db.ts'
import { seedDatabase } from './seed.ts'
import type { SiteData } from './types.ts'
import AdmZip from 'adm-zip'

export const apiRouter = Router()

const JWT_SECRET = process.env.JWT_SECRET || 'portfolio-cms-secret-key-2026'

// File upload setup
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads')
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_')
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e4)}`
    cb(null, `${base}-${unique}${ext}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
})

// Authentication middleware
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: missing token' })
    return
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; username: string }
    ;(req as any).user = decoded
    next()
  } catch {
    res.status(401).json({ error: 'Unauthorized: invalid or expired token' })
  }
}

/* ==========================================================================
   PUBLIC ENDPOINTS
   ========================================================================== */

apiRouter.get('/site-data', (_req, res) => {
  try {
    const data = getSiteData()
    res.json(data)
  } catch (err: any) {
    console.error('Error fetching site data:', err)
    res.status(500).json({ error: 'Failed to fetch site data' })
  }
})

/* ==========================================================================
   RESUME BUILDER & VERSIONING ENDPOINTS (ADMIN ONLY)
   ========================================================================== */

apiRouter.get('/resumes', requireAuth, (_req, res) => {
  try {
    const resumes = getResumeVersions()
    res.json(resumes)
  } catch (err: any) {
    console.error('Error fetching resumes:', err)
    res.status(500).json({ error: 'Failed to fetch resume versions' })
  }
})

apiRouter.get('/resumes/:id', requireAuth, (req, res) => {
  try {
    const resume = getResumeVersionById(req.params.id)
    if (!resume) {
      res.status(404).json({ error: 'Resume version not found' })
      return
    }
    res.json(resume)
  } catch (err: any) {
    console.error('Error fetching resume version:', err)
    res.status(500).json({ error: 'Failed to fetch resume version' })
  }
})

apiRouter.post('/resumes', requireAuth, (req, res) => {
  try {
    const { version_tag, target_role, target_company, job_description, match_score, resume_data, status } = req.body
    if (!target_role || !resume_data) {
      res.status(400).json({ error: 'target_role and resume_data are required' })
      return
    }

    const newVersion = createResumeVersion({
      version_tag: version_tag || `v1.${Date.now().toString().slice(-4)} - ${target_role}`,
      target_role,
      target_company: target_company || 'General Application',
      job_description: job_description || '',
      match_score: typeof match_score === 'number' ? match_score : 0,
      resume_data,
      status: status || 'draft',
    })

    res.status(201).json(newVersion)
  } catch (err: any) {
    console.error('Error creating resume version:', err)
    res.status(500).json({ error: 'Failed to save resume version' })
  }
})

apiRouter.put('/resumes/:id', requireAuth, (req, res) => {
  try {
    const updated = updateResumeVersion(req.params.id, req.body)
    if (!updated) {
      res.status(404).json({ error: 'Resume version not found' })
      return
    }
    res.json(updated)
  } catch (err: any) {
    console.error('Error updating resume version:', err)
    res.status(500).json({ error: 'Failed to update resume version' })
  }
})

apiRouter.delete('/resumes/:id', requireAuth, (req, res) => {
  try {
    const success = deleteResumeVersion(req.params.id)
    if (!success) {
      res.status(404).json({ error: 'Resume version not found' })
      return
    }
    res.json({ success: true, message: 'Resume version deleted' })
  } catch (err: any) {
    console.error('Error deleting resume version:', err)
    res.status(500).json({ error: 'Failed to delete resume version' })
  }
})

apiRouter.post('/resumes/:id/finalize', requireAuth, (req, res) => {
  try {
    const { version_tag } = req.body || {}
    const finalized = finalizeResumeVersion(req.params.id, version_tag)
    if (!finalized) {
      res.status(404).json({ error: 'Resume version not found' })
      return
    }
    res.json(finalized)
  } catch (err: any) {
    console.error('Error finalizing resume version:', err)
    res.status(500).json({ error: 'Failed to finalize resume version' })
  }
})

/* ==========================================================================
   AUTH ENDPOINTS
   ========================================================================== */

apiRouter.post('/auth/login', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) {
    res.status(400).json({ error: 'Username and password required' })
    return
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username) as any
  if (!user) {
    res.status(401).json({ error: 'Invalid username or password' })
    return
  }

  const match = bcrypt.compareSync(password, user.password_hash)
  if (!match) {
    res.status(401).json({ error: 'Invalid username or password' })
    return
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })
  res.json({
    token,
    user: { id: user.id, username: user.username },
  })
})

apiRouter.get('/auth/me', requireAuth, (req, res) => {
  const user = (req as any).user
  res.json({ user })
})

apiRouter.put('/auth/password', requireAuth, (req, res) => {
  const user = (req as any).user
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Both current and new password are required' })
    return
  }

  const dbUser = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(user.id) as any
  if (!dbUser || !bcrypt.compareSync(currentPassword, dbUser.password_hash)) {
    res.status(400).json({ error: 'Incorrect current password' })
    return
  }

  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync(newPassword, salt)
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hash, user.id)

  res.json({ message: 'Password updated successfully' })
})

/* ==========================================================================
   ADMIN CMS CRUD ENDPOINTS (Protected)
   ========================================================================== */

// File Upload
apiRouter.post('/admin/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' })
    return
  }
  const fileUrl = `/uploads/${req.file.filename}`
  res.json({ url: fileUrl, filename: req.file.filename })
})

// Header Settings
apiRouter.get('/admin/header', requireAuth, (_req, res) => {
  const row = db.prepare('SELECT * FROM header_settings WHERE id = 1').get() as any
  res.json(row)
})

apiRouter.put('/admin/header', requireAuth, (req, res) => {
  const { brandFirst, brandLast, ctaLabel, ctaHref, showCta } = req.body
  db.prepare(`
    INSERT OR REPLACE INTO header_settings (id, brand_first, brand_last, cta_label, cta_href, show_cta)
    VALUES (1, ?, ?, ?, ?, ?)
  `).run(brandFirst, brandLast, ctaLabel, ctaHref, showCta ? 1 : 0)
  res.json({ message: 'Header updated successfully' })
})

// Nav Links
apiRouter.get('/admin/nav-links', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM nav_links ORDER BY order_index ASC').all()
  res.json(rows)
})

apiRouter.post('/admin/nav-links', requireAuth, (req, res) => {
  const { label, href } = req.body
  const id = `nav-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM nav_links').get() as any)?.m ?? -1
  db.prepare('INSERT INTO nav_links (id, label, href, order_index) VALUES (?, ?, ?, ?)').run(
    id,
    label,
    href,
    maxOrder + 1,
  )
  res.status(201).json({ id, label, href, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/nav-links/:id', requireAuth, (req, res) => {
  const { label, href, order_index } = req.body
  db.prepare('UPDATE nav_links SET label = ?, href = ?, order_index = ? WHERE id = ?').run(
    label,
    href,
    order_index,
    req.params.id,
  )
  res.json({ message: 'Nav link updated' })
})

apiRouter.delete('/admin/nav-links/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM nav_links WHERE id = ?').run(req.params.id)
  res.json({ message: 'Nav link deleted' })
})

apiRouter.post('/admin/nav-links/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE nav_links SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Profile & Hero
apiRouter.get('/admin/profile', requireAuth, (_req, res) => {
  const row = db.prepare('SELECT * FROM profile WHERE id = 1').get()
  res.json(row)
})

apiRouter.put('/admin/profile', requireAuth, (req, res) => {
  const {
    name,
    role,
    location,
    email,
    phone,
    site,
    resume,
    tagline,
    intro,
    heroCta1Label,
    heroCta1Href,
    heroCta2Label,
    heroCta2Href,
  } = req.body

  db.prepare(`
    INSERT OR REPLACE INTO profile (
      id, name, role, location, email, phone, site, resume, tagline, intro,
      hero_cta1_label, hero_cta1_href, hero_cta2_label, hero_cta2_href
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name,
    role,
    location,
    email,
    phone,
    site,
    resume,
    tagline,
    intro,
    heroCta1Label,
    heroCta1Href,
    heroCta2Label,
    heroCta2Href,
  )

  if (name && typeof name === 'string') {
    const parts = name.trim().split(/\s+/)
    const brandFirst = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0] || ''
    const brandLast = parts.length > 1 ? parts[parts.length - 1] : ''
    db.prepare(`
      UPDATE header_settings
      SET brand_first = ?, brand_last = ?
      WHERE id = 1
    `).run(brandFirst, brandLast)
  }

  res.json({ message: 'Profile updated successfully' })
})

// Experiences (Work)
apiRouter.get('/admin/experiences', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM experiences ORDER BY order_index ASC').all() as any[]
  res.json(rows.map((r) => ({ ...r, points: JSON.parse(r.points || '[]') })))
})

apiRouter.post('/admin/experiences', requireAuth, (req, res) => {
  const { company, role, period, place, points } = req.body
  const id = `exp-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM experiences').get() as any)?.m ?? -1
  db.prepare(`
    INSERT INTO experiences (id, company, role, period, place, points, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, company, role, period, place, JSON.stringify(points || []), maxOrder + 1)
  res.status(201).json({ id, company, role, period, place, points, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/experiences/:id', requireAuth, (req, res) => {
  const { company, role, period, place, points, order_index } = req.body
  db.prepare(`
    UPDATE experiences
    SET company = ?, role = ?, period = ?, place = ?, points = ?, order_index = ?
    WHERE id = ?
  `).run(company, role, period, place, JSON.stringify(points || []), order_index, req.params.id)
  res.json({ message: 'Experience updated' })
})

apiRouter.delete('/admin/experiences/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM experiences WHERE id = ?').run(req.params.id)
  res.json({ message: 'Experience deleted' })
})

apiRouter.post('/admin/experiences/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE experiences SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Projects
apiRouter.get('/admin/projects', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY order_index ASC').all() as any[]
  res.json(rows.map((r) => ({ ...r, stack: JSON.parse(r.stack || '[]') })))
})

apiRouter.post('/admin/projects', requireAuth, (req, res) => {
  const { name, year, blurb, stack, live_url, github_url } = req.body
  const id = `proj-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM projects').get() as any)?.m ?? -1
  db.prepare(`
    INSERT INTO projects (id, name, year, blurb, stack, live_url, github_url, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, year, blurb, JSON.stringify(stack || []), live_url || '', github_url || '', maxOrder + 1)
  res.status(201).json({ id, name, year, blurb, stack, live_url, github_url, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/projects/:id', requireAuth, (req, res) => {
  const { name, year, blurb, stack, live_url, github_url, order_index } = req.body
  db.prepare(`
    UPDATE projects
    SET name = ?, year = ?, blurb = ?, stack = ?, live_url = ?, github_url = ?, order_index = ?
    WHERE id = ?
  `).run(name, year, blurb, JSON.stringify(stack || []), live_url || '', github_url || '', order_index, req.params.id)
  res.json({ message: 'Project updated' })
})

apiRouter.delete('/admin/projects/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id)
  res.json({ message: 'Project deleted' })
})

apiRouter.post('/admin/projects/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE projects SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Skill Groups
apiRouter.get('/admin/skill-groups', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM skill_groups ORDER BY order_index ASC').all() as any[]
  res.json(rows.map((r) => ({ ...r, items: JSON.parse(r.items || '[]') })))
})

apiRouter.post('/admin/skill-groups', requireAuth, (req, res) => {
  const { title, items } = req.body
  const id = `sg-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM skill_groups').get() as any)?.m ?? -1
  db.prepare('INSERT INTO skill_groups (id, title, items, order_index) VALUES (?, ?, ?, ?)').run(
    id,
    title,
    JSON.stringify(items || []),
    maxOrder + 1,
  )
  res.status(201).json({ id, title, items, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/skill-groups/:id', requireAuth, (req, res) => {
  const { title, items, order_index } = req.body
  db.prepare('UPDATE skill_groups SET title = ?, items = ?, order_index = ? WHERE id = ?').run(
    title,
    JSON.stringify(items || []),
    order_index,
    req.params.id,
  )
  res.json({ message: 'Skill group updated' })
})

apiRouter.delete('/admin/skill-groups/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM skill_groups WHERE id = ?').run(req.params.id)
  res.json({ message: 'Skill group deleted' })
})

apiRouter.post('/admin/skill-groups/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE skill_groups SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Certifications
apiRouter.get('/admin/certifications', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM certifications ORDER BY order_index ASC').all()
  res.json(rows)
})

apiRouter.post('/admin/certifications', requireAuth, (req, res) => {
  const { name, issuer, year, url } = req.body
  const id = `cert-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM certifications').get() as any)?.m ?? -1
  db.prepare('INSERT INTO certifications (id, name, issuer, year, url, order_index) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    name,
    issuer,
    year,
    url || '',
    maxOrder + 1,
  )
  res.status(201).json({ id, name, issuer, year, url, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/certifications/:id', requireAuth, (req, res) => {
  const { name, issuer, year, url, order_index } = req.body
  db.prepare(`
    UPDATE certifications
    SET name = ?, issuer = ?, year = ?, url = ?, order_index = ?
    WHERE id = ?
  `).run(name, issuer, year, url || '', order_index, req.params.id)
  res.json({ message: 'Certification updated' })
})

apiRouter.delete('/admin/certifications/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM certifications WHERE id = ?').run(req.params.id)
  res.json({ message: 'Certification deleted' })
})

apiRouter.post('/admin/certifications/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE certifications SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Education
apiRouter.get('/admin/education', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM education ORDER BY order_index ASC').all()
  res.json(rows)
})

apiRouter.post('/admin/education', requireAuth, (req, res) => {
  const { school, detail, period, score } = req.body
  const id = `edu-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM education').get() as any)?.m ?? -1
  db.prepare('INSERT INTO education (id, school, detail, period, score, order_index) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    school,
    detail,
    period,
    score,
    maxOrder + 1,
  )
  res.status(201).json({ id, school, detail, period, score, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/education/:id', requireAuth, (req, res) => {
  const { school, detail, period, score, order_index } = req.body
  db.prepare(`
    UPDATE education
    SET school = ?, detail = ?, period = ?, score = ?, order_index = ?
    WHERE id = ?
  `).run(school, detail, period, score, order_index, req.params.id)
  res.json({ message: 'Education updated' })
})

apiRouter.delete('/admin/education/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM education WHERE id = ?').run(req.params.id)
  res.json({ message: 'Education deleted' })
})

apiRouter.post('/admin/education/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE education SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Studio Section
apiRouter.get('/admin/studio', requireAuth, (_req, res) => {
  const row = db.prepare('SELECT * FROM studio_section WHERE id = 1').get() as any
  if (row) {
    row.paragraphs = JSON.parse(row.paragraphs || '[]')
  }
  res.json(row)
})

apiRouter.put('/admin/studio', requireAuth, (req, res) => {
  const { eyebrow, title, photoUrl, photoAlt, photoCaption, paragraphs } = req.body
  db.prepare(`
    INSERT OR REPLACE INTO studio_section (
      id, eyebrow, title, photo_url, photo_alt, photo_caption, paragraphs
    ) VALUES (1, ?, ?, ?, ?, ?, ?)
  `).run(
    eyebrow,
    title,
    photoUrl,
    photoAlt,
    photoCaption,
    JSON.stringify(paragraphs || []),
  )
  res.json({ message: 'Studio section updated' })
})

// Contact Section
apiRouter.get('/admin/contact', requireAuth, (_req, res) => {
  const row = db.prepare('SELECT * FROM contact_section WHERE id = 1').get()
  res.json(row)
})

apiRouter.put('/admin/contact', requireAuth, (req, res) => {
  const { eyebrow, headingPrefix, headingHighlight, email, phone } = req.body
  db.prepare(`
    INSERT OR REPLACE INTO contact_section (
      id, eyebrow, heading_prefix, heading_highlight, email, phone
    ) VALUES (1, ?, ?, ?, ?, ?)
  `).run(eyebrow, headingPrefix, headingHighlight, email, phone)
  res.json({ message: 'Contact section updated' })
})

// Social Links
apiRouter.get('/admin/social-links', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM social_links ORDER BY order_index ASC').all()
  res.json(rows)
})

apiRouter.post('/admin/social-links', requireAuth, (req, res) => {
  const { label, href } = req.body
  const id = `soc-${Date.now()}`
  const maxOrder = (db.prepare('SELECT MAX(order_index) as m FROM social_links').get() as any)?.m ?? -1
  db.prepare('INSERT INTO social_links (id, label, href, order_index) VALUES (?, ?, ?, ?)').run(
    id,
    label,
    href,
    maxOrder + 1,
  )
  res.status(201).json({ id, label, href, order_index: maxOrder + 1 })
})

apiRouter.put('/admin/social-links/:id', requireAuth, (req, res) => {
  const { label, href, order_index } = req.body
  db.prepare('UPDATE social_links SET label = ?, href = ?, order_index = ? WHERE id = ?').run(
    label,
    href,
    order_index,
    req.params.id,
  )
  res.json({ message: 'Social link updated' })
})

apiRouter.delete('/admin/social-links/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM social_links WHERE id = ?').run(req.params.id)
  res.json({ message: 'Social link deleted' })
})

apiRouter.post('/admin/social-links/reorder', requireAuth, (req, res) => {
  const { ids } = req.body as { ids: string[] }
  if (Array.isArray(ids)) {
    const updateStmt = db.prepare('UPDATE social_links SET order_index = ? WHERE id = ?')
    ids.forEach((id, index) => updateStmt.run(index, id))
  }
  res.json({ message: 'Reordered' })
})

// Footer Settings
apiRouter.get('/admin/footer', requireAuth, (_req, res) => {
  const row = db.prepare('SELECT * FROM footer_settings WHERE id = 1').get()
  res.json(row)
})

apiRouter.put('/admin/footer', requireAuth, (req, res) => {
  const { copyright, location } = req.body
  db.prepare('INSERT OR REPLACE INTO footer_settings (id, copyright, location) VALUES (1, ?, ?)').run(
    copyright,
    location,
  )
  res.json({ message: 'Footer updated' })
})

// Reset to Factory Seed
apiRouter.post('/admin/reset-seed', requireAuth, (_req, res) => {
  try {
    seedDatabase(true)
    res.json({ message: 'Database reset to initial seed successfully' })
  } catch (err: any) {
    console.error('Error resetting database:', err)
    res.status(500).json({ error: 'Failed to reset database' })
  }
})

/* ==========================================================================
   BACKUP & RESTORE ENDPOINTS (Zip with page-specific JSONs)
   ========================================================================== */

function parseBackupPayload(filePath: string, originalName: string): {
  payload: Partial<SiteData>
  detectedFiles: string[]
  counts: Record<string, number | boolean>
} {
  const ext = path.extname(originalName).toLowerCase()
  const payload: Partial<SiteData> = {}
  const detectedFiles: string[] = []

  if (ext === '.zip') {
    const zip = new AdmZip(filePath)
    const entries = zip.getEntries()

    for (const entry of entries) {
      if (entry.isDirectory) continue
      const filename = path.basename(entry.entryName).toLowerCase()
      let contentStr = ''
      try {
        contentStr = entry.getData().toString('utf8')
      } catch {
        continue
      }
      if (!contentStr.trim()) continue

      let parsed: any
      try {
        parsed = JSON.parse(contentStr)
      } catch {
        continue
      }

      detectedFiles.push(entry.entryName)

      if (filename === 'home.json') {
        payload.profile = parsed.profile || parsed
      } else if (filename === 'work.json' || filename === 'experience.json' || filename === 'experiences.json') {
        payload.experiences = Array.isArray(parsed.experiences)
          ? parsed.experiences
          : Array.isArray(parsed)
            ? parsed
            : payload.experiences
      } else if (filename === 'projects.json') {
        payload.projects = Array.isArray(parsed.projects)
          ? parsed.projects
          : Array.isArray(parsed)
            ? parsed
            : payload.projects
      } else if (filename === 'skills.json' || filename === 'skill-groups.json') {
        payload.skillGroups = Array.isArray(parsed.skillGroups)
          ? parsed.skillGroups
          : Array.isArray(parsed)
            ? parsed
            : payload.skillGroups
      } else if (filename === 'certifications.json') {
        payload.certifications = Array.isArray(parsed.certifications)
          ? parsed.certifications
          : Array.isArray(parsed)
            ? parsed
            : payload.certifications
      } else if (filename === 'education.json') {
        payload.education = Array.isArray(parsed.education)
          ? parsed.education
          : Array.isArray(parsed)
            ? parsed
            : payload.education
      } else if (filename === 'studio.json') {
        payload.studio = parsed.studio || parsed
      } else if (filename === 'contact.json') {
        if (parsed.contact) payload.contact = parsed.contact
        else if (parsed.email || parsed.headingPrefix) payload.contact = parsed
        if (Array.isArray(parsed.socialLinks)) payload.socialLinks = parsed.socialLinks
      } else if (filename === 'social-links.json' || filename === 'socials.json') {
        payload.socialLinks = Array.isArray(parsed.socialLinks)
          ? parsed.socialLinks
          : Array.isArray(parsed)
            ? parsed
            : payload.socialLinks
      } else if (filename === 'navigation.json' || filename === 'header.json') {
        if (parsed.header) payload.header = parsed.header
        if (Array.isArray(parsed.navLinks)) payload.navLinks = parsed.navLinks
      } else if (filename === 'nav-links.json') {
        payload.navLinks = Array.isArray(parsed.navLinks)
          ? parsed.navLinks
          : Array.isArray(parsed)
            ? parsed
            : payload.navLinks
      } else if (filename === 'footer.json') {
        payload.footer = parsed.footer || parsed
      } else if (filename === 'all-site-data.json' || filename === 'site-data.json' || filename === 'backup.json') {
        if (parsed.header && !payload.header) payload.header = parsed.header
        if (Array.isArray(parsed.navLinks) && !payload.navLinks) payload.navLinks = parsed.navLinks
        if (parsed.profile && !payload.profile) payload.profile = parsed.profile
        if (Array.isArray(parsed.experiences) && !payload.experiences) payload.experiences = parsed.experiences
        if (Array.isArray(parsed.projects) && !payload.projects) payload.projects = parsed.projects
        if (Array.isArray(parsed.skillGroups) && !payload.skillGroups) payload.skillGroups = parsed.skillGroups
        if (Array.isArray(parsed.certifications) && !payload.certifications)
          payload.certifications = parsed.certifications
        if (Array.isArray(parsed.education) && !payload.education) payload.education = parsed.education
        if (parsed.studio && !payload.studio) payload.studio = parsed.studio
        if (parsed.contact && !payload.contact) payload.contact = parsed.contact
        if (Array.isArray(parsed.socialLinks) && !payload.socialLinks) payload.socialLinks = parsed.socialLinks
        if (parsed.footer && !payload.footer) payload.footer = parsed.footer
      }
    }
  } else if (ext === '.json') {
    detectedFiles.push(originalName)
    const contentStr = fs.readFileSync(filePath, 'utf8')
    const parsed = JSON.parse(contentStr)
    const base = path.basename(originalName).toLowerCase()

    if (base.includes('home') || base.includes('profile')) {
      payload.profile = parsed.profile || parsed
    } else if (base.includes('work') || base.includes('experience')) {
      payload.experiences = Array.isArray(parsed.experiences)
        ? parsed.experiences
        : Array.isArray(parsed)
          ? parsed
          : []
    } else if (base.includes('project')) {
      payload.projects = Array.isArray(parsed.projects)
        ? parsed.projects
        : Array.isArray(parsed)
          ? parsed
          : []
    } else if (base.includes('skill')) {
      payload.skillGroups = Array.isArray(parsed.skillGroups)
        ? parsed.skillGroups
        : Array.isArray(parsed)
          ? parsed
          : []
    } else if (base.includes('cert')) {
      payload.certifications = Array.isArray(parsed.certifications)
        ? parsed.certifications
        : Array.isArray(parsed)
          ? parsed
          : []
    } else if (base.includes('edu')) {
      payload.education = Array.isArray(parsed.education)
        ? parsed.education
        : Array.isArray(parsed)
          ? parsed
          : []
    } else if (base.includes('studio')) {
      payload.studio = parsed.studio || parsed
    } else if (base.includes('contact')) {
      if (parsed.contact) payload.contact = parsed.contact
      if (Array.isArray(parsed.socialLinks)) payload.socialLinks = parsed.socialLinks
      if (!parsed.contact && (parsed.email || parsed.headingPrefix)) payload.contact = parsed
    } else {
      if (parsed.header) payload.header = parsed.header
      if (Array.isArray(parsed.navLinks)) payload.navLinks = parsed.navLinks
      if (parsed.profile) payload.profile = parsed.profile
      if (Array.isArray(parsed.experiences)) payload.experiences = parsed.experiences
      if (Array.isArray(parsed.projects)) payload.projects = parsed.projects
      if (Array.isArray(parsed.skillGroups)) payload.skillGroups = parsed.skillGroups
      if (Array.isArray(parsed.certifications)) payload.certifications = parsed.certifications
      if (Array.isArray(parsed.education)) payload.education = parsed.education
      if (parsed.studio) payload.studio = parsed.studio
      if (parsed.contact) payload.contact = parsed.contact
      if (Array.isArray(parsed.socialLinks)) payload.socialLinks = parsed.socialLinks
      if (parsed.footer) payload.footer = parsed.footer
    }
  } else {
    throw new Error('Unsupported file format. Please upload a .zip archive or .json file.')
  }

  const counts: Record<string, number | boolean> = {
    header: Boolean(payload.header),
    navLinks: payload.navLinks?.length ?? 0,
    profile: Boolean(payload.profile),
    experiences: payload.experiences?.length ?? 0,
    projects: payload.projects?.length ?? 0,
    skillGroups: payload.skillGroups?.length ?? 0,
    certifications: payload.certifications?.length ?? 0,
    education: payload.education?.length ?? 0,
    studio: Boolean(payload.studio),
    contact: Boolean(payload.contact),
    socialLinks: payload.socialLinks?.length ?? 0,
    footer: Boolean(payload.footer),
  }

  return { payload, detectedFiles, counts }
}

// 1. Download Backup as ZIP
apiRouter.get('/admin/backup', requireAuth, (_req, res) => {
  try {
    const data = getSiteData()
    const zip = new AdmZip()

    // 1. home.json
    zip.addFile(
      'home.json',
      Buffer.from(JSON.stringify({ profile: data.profile }, null, 2), 'utf8'),
    )

    // 2. work.json
    zip.addFile(
      'work.json',
      Buffer.from(JSON.stringify({ experiences: data.experiences }, null, 2), 'utf8'),
    )

    // 3. projects.json
    zip.addFile(
      'projects.json',
      Buffer.from(JSON.stringify({ projects: data.projects }, null, 2), 'utf8'),
    )

    // 4. skills.json
    zip.addFile(
      'skills.json',
      Buffer.from(JSON.stringify({ skillGroups: data.skillGroups }, null, 2), 'utf8'),
    )

    // 5. certifications.json
    zip.addFile(
      'certifications.json',
      Buffer.from(JSON.stringify({ certifications: data.certifications }, null, 2), 'utf8'),
    )

    // 6. education.json
    zip.addFile(
      'education.json',
      Buffer.from(JSON.stringify({ education: data.education }, null, 2), 'utf8'),
    )

    // 7. studio.json
    zip.addFile(
      'studio.json',
      Buffer.from(JSON.stringify({ studio: data.studio }, null, 2), 'utf8'),
    )

    // 8. contact.json
    zip.addFile(
      'contact.json',
      Buffer.from(
        JSON.stringify(
          { contact: data.contact, socialLinks: data.socialLinks },
          null,
          2,
        ),
        'utf8',
      ),
    )

    // 9. navigation.json
    zip.addFile(
      'navigation.json',
      Buffer.from(
        JSON.stringify(
          { header: data.header, navLinks: data.navLinks },
          null,
          2,
        ),
        'utf8',
      ),
    )

    // 10. footer.json
    zip.addFile(
      'footer.json',
      Buffer.from(JSON.stringify({ footer: data.footer }, null, 2), 'utf8'),
    )

    // 11. all-site-data.json
    zip.addFile(
      'all-site-data.json',
      Buffer.from(JSON.stringify(data, null, 2), 'utf8'),
    )

    // 12. manifest.json
    const manifest = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      generator: 'Portfolio CMS Backup Utility',
      site: `${data.header.brandFirst} ${data.header.brandLast}`,
      counts: {
        experiences: data.experiences.length,
        projects: data.projects.length,
        skillGroups: data.skillGroups.length,
        certifications: data.certifications.length,
        education: data.education.length,
        navLinks: data.navLinks.length,
        socialLinks: data.socialLinks.length,
      },
      files: [
        'home.json',
        'work.json',
        'projects.json',
        'skills.json',
        'certifications.json',
        'education.json',
        'studio.json',
        'contact.json',
        'navigation.json',
        'footer.json',
        'all-site-data.json',
      ],
    }
    zip.addFile(
      'manifest.json',
      Buffer.from(JSON.stringify(manifest, null, 2), 'utf8'),
    )

    const zipBuffer = zip.toBuffer()
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`
    const filename = `portfolio-backup-${dateStr}.zip`

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': String(zipBuffer.length),
    })
    res.send(zipBuffer)
  } catch (err: any) {
    console.error('Error generating backup zip:', err)
    res.status(500).json({ error: `Failed to create backup: ${err.message}` })
  }
})

// 2. Preview Backup Contents Before Restoring
apiRouter.post('/admin/restore/preview', requireAuth, upload.single('backup'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No backup file uploaded' })
    return
  }

  const filePath = req.file.path
  try {
    const { detectedFiles, counts } = parseBackupPayload(filePath, req.file.originalname)
    res.json({
      filename: req.file.originalname,
      detectedFiles,
      counts,
      valid: detectedFiles.length > 0,
    })
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to inspect backup file' })
  } finally {
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath)
      } catch {}
    }
  }
})

// 3. Restore Database from Uploaded Backup
apiRouter.post('/admin/restore', requireAuth, upload.single('backup'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No backup file uploaded' })
    return
  }

  const filePath = req.file.path
  try {
    const { payload, detectedFiles } = parseBackupPayload(filePath, req.file.originalname)
    if (detectedFiles.length === 0) {
      res.status(400).json({ error: 'No recognized page JSON files were found in the uploaded backup' })
      return
    }

    const restoreResult = restoreSiteData(payload)
    res.json({
      message: 'Portfolio successfully restored from backup',
      detectedFiles,
      result: restoreResult,
    })
  } catch (err: any) {
    console.error('Error restoring backup:', err)
    res.status(500).json({ error: `Restore failed: ${err.message}` })
  } finally {
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath)
      } catch {}
    }
  }
})

