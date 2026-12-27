import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import type {
  SiteData,
  HeaderSettings,
  NavLink,
  ProfileSettings,
  ExperienceItem,
  ProjectItem,
  SkillGroupItem,
  CertificationItem,
  EducationItem,
  StudioSettings,
  ContactSettings,
  SocialLink,
  FooterSettings,
  ResumeVersionRecord,
} from './types.js'

const DB_DIR = path.resolve(process.cwd(), 'server', 'data')
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true })
}

const DB_PATH = path.join(DB_DIR, 'portfolio.db')
export const db = new DatabaseSync(DB_PATH)

export function initDb() {
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')

  db.exec(`
    CREATE TABLE IF NOT EXISTS header_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      brand_first TEXT NOT NULL,
      brand_last TEXT NOT NULL,
      cta_label TEXT NOT NULL,
      cta_href TEXT NOT NULL,
      show_cta INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS nav_links (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      href TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      location TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      site TEXT NOT NULL,
      resume TEXT NOT NULL,
      tagline TEXT NOT NULL,
      intro TEXT NOT NULL,
      hero_cta1_label TEXT NOT NULL,
      hero_cta1_href TEXT NOT NULL,
      hero_cta2_label TEXT NOT NULL,
      hero_cta2_href TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id TEXT PRIMARY KEY,
      company TEXT NOT NULL,
      role TEXT NOT NULL,
      period TEXT NOT NULL,
      place TEXT NOT NULL,
      points TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      year TEXT NOT NULL,
      blurb TEXT NOT NULL,
      stack TEXT NOT NULL,
      live_url TEXT,
      github_url TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skill_groups (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      items TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      issuer TEXT NOT NULL,
      year TEXT NOT NULL,
      url TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS education (
      id TEXT PRIMARY KEY,
      school TEXT NOT NULL,
      detail TEXT NOT NULL,
      period TEXT NOT NULL,
      score TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS studio_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      eyebrow TEXT NOT NULL,
      title TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      photo_alt TEXT NOT NULL,
      photo_caption TEXT NOT NULL,
      paragraphs TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_section (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      eyebrow TEXT NOT NULL,
      heading_prefix TEXT NOT NULL,
      heading_highlight TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      href TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS footer_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      copyright TEXT NOT NULL,
      location TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resume_versions (
      id TEXT PRIMARY KEY,
      version_tag TEXT NOT NULL,
      target_role TEXT NOT NULL,
      target_company TEXT NOT NULL,
      job_description TEXT NOT NULL,
      match_score INTEGER NOT NULL DEFAULT 0,
      resume_data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)
}

export function getSiteData(): SiteData {
  const headerRow = db.prepare('SELECT * FROM header_settings WHERE id = 1').get() as any
  const header: HeaderSettings = headerRow
    ? {
        brandFirst: headerRow.brand_first,
        brandLast: headerRow.brand_last,
        ctaLabel: headerRow.cta_label,
        ctaHref: headerRow.cta_href,
        showCta: Boolean(headerRow.show_cta),
      }
    : {
        brandFirst: 'Kanchan',
        brandLast: 'Agrawal',
        ctaLabel: 'Draw',
        ctaHref: '/draw',
        showCta: true,
      }

  const navLinksRows = db.prepare('SELECT * FROM nav_links ORDER BY order_index ASC').all() as any[]
  const navLinks: NavLink[] = navLinksRows.map((r) => ({
    id: r.id,
    label: r.label,
    href: r.href,
    order_index: r.order_index,
  }))

  const profileRow = db.prepare('SELECT * FROM profile WHERE id = 1').get() as any
  const profile: ProfileSettings = profileRow
    ? {
        name: profileRow.name,
        role: profileRow.role,
        location: profileRow.location,
        email: profileRow.email,
        phone: profileRow.phone,
        site: profileRow.site,
        resume: profileRow.resume,
        tagline: profileRow.tagline,
        intro: profileRow.intro,
        heroCta1Label: profileRow.hero_cta1_label,
        heroCta1Href: profileRow.hero_cta1_href,
        heroCta2Label: profileRow.hero_cta2_label,
        heroCta2Href: profileRow.hero_cta2_href,
      }
    : {
        name: 'Kanchan Agrawal',
        role: 'Backend & Cloud Engineer',
        location: 'Lucknow, Uttar Pradesh, India',
        email: 'agarwallkanchan29@gmail.com',
        phone: '',
        site: 'https://me.kanchan.online',
        resume: '/Kanchan-Agarwal-Resume.pdf',
        tagline:
          'I build the parts nobody sees — the APIs, the pipelines, the workflows that quietly move data at 3am.',
        intro: '',
        heroCta1Label: 'See the work',
        heroCta1Href: '#work',
        heroCta2Label: 'Download résumé',
        heroCta2Href: '/Kanchan-Agarwal-Resume.pdf',
      }

  const expRows = db.prepare('SELECT * FROM experiences ORDER BY order_index ASC').all() as any[]
  const experiences: ExperienceItem[] = expRows.map((r) => ({
    id: r.id,
    company: r.company,
    role: r.role,
    period: r.period,
    place: r.place,
    points: JSON.parse(r.points || '[]'),
    order_index: r.order_index,
  }))

  const projRows = db.prepare('SELECT * FROM projects ORDER BY order_index ASC').all() as any[]
  const projects: ProjectItem[] = projRows.map((r) => ({
    id: r.id,
    name: r.name,
    year: r.year,
    blurb: r.blurb,
    stack: JSON.parse(r.stack || '[]'),
    liveUrl: r.live_url || '',
    githubUrl: r.github_url || '',
    order_index: r.order_index,
  }))

  const skillRows = db.prepare('SELECT * FROM skill_groups ORDER BY order_index ASC').all() as any[]
  const skillGroups: SkillGroupItem[] = skillRows.map((r) => ({
    id: r.id,
    title: r.title,
    items: JSON.parse(r.items || '[]'),
    order_index: r.order_index,
  }))

  const certRows = db.prepare('SELECT * FROM certifications ORDER BY order_index ASC').all() as any[]
  const certifications: CertificationItem[] = certRows.map((r) => ({
    id: r.id,
    name: r.name,
    issuer: r.issuer,
    year: r.year,
    url: r.url || '',
    order_index: r.order_index,
  }))

  const eduRows = db.prepare('SELECT * FROM education ORDER BY order_index ASC').all() as any[]
  const education: EducationItem[] = eduRows.map((r) => ({
    id: r.id,
    school: r.school,
    detail: r.detail,
    period: r.period,
    score: r.score,
    order_index: r.order_index,
  }))

  const studioRow = db.prepare('SELECT * FROM studio_section WHERE id = 1').get() as any
  const studio: StudioSettings = studioRow
    ? {
        eyebrow: studioRow.eyebrow,
        title: studioRow.title,
        photoUrl: studioRow.photo_url,
        photoAlt: studioRow.photo_alt,
        photoCaption: studioRow.photo_caption,
        paragraphs: JSON.parse(studioRow.paragraphs || '[]'),
      }
    : {
        eyebrow: '04 — Studio',
        title: 'The other thing I do with a fine tip',
        photoUrl: '/mandala-art2.png',
        photoAlt: '',
        photoCaption: 'Sketchbook · ink on paper',
        paragraphs: [],
      }

  const contactRow = db.prepare('SELECT * FROM contact_section WHERE id = 1').get() as any
  const contact: ContactSettings = contactRow
    ? {
        eyebrow: contactRow.eyebrow,
        headingPrefix: contactRow.heading_prefix,
        headingHighlight: contactRow.heading_highlight,
        email: contactRow.email,
        phone: contactRow.phone,
      }
    : {
        eyebrow: '05 — Contact',
        headingPrefix: 'Open to backend and full-stack roles.',
        headingHighlight: 'Say hello.',
        email: 'agarwallkanchan29@gmail.com',
        phone: '',
      }

  const socialRows = db.prepare('SELECT * FROM social_links ORDER BY order_index ASC').all() as any[]
  const socialLinks: SocialLink[] = socialRows.map((r) => ({
    id: r.id,
    label: r.label,
    href: r.href,
    order_index: r.order_index,
  }))

  const footerRow = db.prepare('SELECT * FROM footer_settings WHERE id = 1').get() as any
  const footer: FooterSettings = footerRow
    ? {
        copyright: footerRow.copyright,
        location: footerRow.location,
      }
    : {
        copyright: '© {year} Kanchan Agarwal',
        location: 'Lucknow, Uttar Pradesh, India',
      }

  return {
    header,
    navLinks,
    profile,
    experiences,
    projects,
    skillGroups,
    certifications,
    education,
    studio,
    contact,
    socialLinks,
    footer,
  }
}

export interface RestoreResult {
  header: boolean
  navLinks: number
  profile: boolean
  experiences: number
  projects: number
  skillGroups: number
  certifications: number
  education: number
  studio: boolean
  contact: boolean
  socialLinks: number
  footer: boolean
}

export function restoreSiteData(data: Partial<SiteData>): RestoreResult {
  const result: RestoreResult = {
    header: false,
    navLinks: 0,
    profile: false,
    experiences: 0,
    projects: 0,
    skillGroups: 0,
    certifications: 0,
    education: 0,
    studio: false,
    contact: false,
    socialLinks: 0,
    footer: false,
  }

  db.exec('BEGIN TRANSACTION;')
  try {
    if (data.header) {
      db.prepare(`
        INSERT OR REPLACE INTO header_settings (id, brand_first, brand_last, cta_label, cta_href, show_cta)
        VALUES (1, ?, ?, ?, ?, ?)
      `).run(
        data.header.brandFirst ?? 'Kanchan',
        data.header.brandLast ?? 'Agrawal',
        data.header.ctaLabel ?? 'Draw',
        data.header.ctaHref ?? '/draw',
        data.header.showCta ? 1 : 0,
      )
      result.header = true
    }

    if (Array.isArray(data.navLinks)) {
      db.exec('DELETE FROM nav_links;')
      const insert = db.prepare('INSERT INTO nav_links (id, label, href, order_index) VALUES (?, ?, ?, ?)')
      data.navLinks.forEach((nl, index) => {
        const id = nl.id || `nav-${Date.now()}-${index}`
        const order = typeof nl.order_index === 'number' ? nl.order_index : index
        insert.run(id, nl.label, nl.href, order)
      })
      result.navLinks = data.navLinks.length
    }

    if (data.profile) {
      db.prepare(`
        INSERT OR REPLACE INTO profile (
          id, name, role, location, email, phone, site, resume, tagline, intro,
          hero_cta1_label, hero_cta1_href, hero_cta2_label, hero_cta2_href
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        data.profile.name ?? '',
        data.profile.role ?? '',
        data.profile.location ?? '',
        data.profile.email ?? '',
        data.profile.phone ?? '',
        data.profile.site ?? '',
        data.profile.resume ?? '',
        data.profile.tagline ?? '',
        data.profile.intro ?? '',
        data.profile.heroCta1Label ?? '',
        data.profile.heroCta1Href ?? '',
        data.profile.heroCta2Label ?? '',
        data.profile.heroCta2Href ?? '',
      )
      result.profile = true
    }

    if (Array.isArray(data.experiences)) {
      db.exec('DELETE FROM experiences;')
      const insert = db.prepare(`
        INSERT INTO experiences (id, company, role, period, place, points, order_index)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      data.experiences.forEach((exp, index) => {
        const id = exp.id || `exp-${Date.now()}-${index}`
        const order = typeof exp.order_index === 'number' ? exp.order_index : index
        const points = Array.isArray(exp.points) ? exp.points : []
        insert.run(id, exp.company, exp.role, exp.period, exp.place, JSON.stringify(points), order)
      })
      result.experiences = data.experiences.length
    }

    if (Array.isArray(data.projects)) {
      db.exec('DELETE FROM projects;')
      const insert = db.prepare(`
        INSERT INTO projects (id, name, year, blurb, stack, live_url, github_url, order_index)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      data.projects.forEach((proj, index) => {
        const id = proj.id || `proj-${Date.now()}-${index}`
        const order = typeof proj.order_index === 'number' ? proj.order_index : index
        const stack = Array.isArray(proj.stack) ? proj.stack : []
        insert.run(
          id,
          proj.name,
          proj.year,
          proj.blurb,
          JSON.stringify(stack),
          proj.liveUrl || '',
          proj.githubUrl || '',
          order,
        )
      })
      result.projects = data.projects.length
    }

    if (Array.isArray(data.skillGroups)) {
      db.exec('DELETE FROM skill_groups;')
      const insert = db.prepare('INSERT INTO skill_groups (id, title, items, order_index) VALUES (?, ?, ?, ?)')
      data.skillGroups.forEach((sg, index) => {
        const id = sg.id || `sg-${Date.now()}-${index}`
        const order = typeof sg.order_index === 'number' ? sg.order_index : index
        const items = Array.isArray(sg.items) ? sg.items : []
        insert.run(id, sg.title, JSON.stringify(items), order)
      })
      result.skillGroups = data.skillGroups.length
    }

    if (Array.isArray(data.certifications)) {
      db.exec('DELETE FROM certifications;')
      const insert = db.prepare(
        'INSERT INTO certifications (id, name, issuer, year, url, order_index) VALUES (?, ?, ?, ?, ?, ?)',
      )
      data.certifications.forEach((c, index) => {
        const id = c.id || `cert-${Date.now()}-${index}`
        const order = typeof c.order_index === 'number' ? c.order_index : index
        insert.run(id, c.name, c.issuer, c.year, c.url || '', order)
      })
      result.certifications = data.certifications.length
    }

    if (Array.isArray(data.education)) {
      db.exec('DELETE FROM education;')
      const insert = db.prepare(
        'INSERT INTO education (id, school, detail, period, score, order_index) VALUES (?, ?, ?, ?, ?, ?)',
      )
      data.education.forEach((edu, index) => {
        const id = edu.id || `edu-${Date.now()}-${index}`
        const order = typeof edu.order_index === 'number' ? edu.order_index : index
        insert.run(id, edu.school, edu.detail, edu.period, edu.score, order)
      })
      result.education = data.education.length
    }

    if (data.studio) {
      db.prepare(`
        INSERT OR REPLACE INTO studio_section (id, eyebrow, title, photo_url, photo_alt, photo_caption, paragraphs)
        VALUES (1, ?, ?, ?, ?, ?, ?)
      `).run(
        data.studio.eyebrow ?? '',
        data.studio.title ?? '',
        data.studio.photoUrl ?? '',
        data.studio.photoAlt ?? '',
        data.studio.photoCaption ?? '',
        JSON.stringify(Array.isArray(data.studio.paragraphs) ? data.studio.paragraphs : []),
      )
      result.studio = true
    }

    if (data.contact) {
      db.prepare(`
        INSERT OR REPLACE INTO contact_section (id, eyebrow, heading_prefix, heading_highlight, email, phone)
        VALUES (1, ?, ?, ?, ?, ?)
      `).run(
        data.contact.eyebrow ?? '',
        data.contact.headingPrefix ?? '',
        data.contact.headingHighlight ?? '',
        data.contact.email ?? '',
        data.contact.phone ?? '',
      )
      result.contact = true
    }

    if (Array.isArray(data.socialLinks)) {
      db.exec('DELETE FROM social_links;')
      const insert = db.prepare('INSERT INTO social_links (id, label, href, order_index) VALUES (?, ?, ?, ?)')
      data.socialLinks.forEach((sl, index) => {
        const id = sl.id || `soc-${Date.now()}-${index}`
        const order = typeof sl.order_index === 'number' ? sl.order_index : index
        insert.run(id, sl.label, sl.href, order)
      })
      result.socialLinks = data.socialLinks.length
    }

    if (data.footer) {
      db.prepare('INSERT OR REPLACE INTO footer_settings (id, copyright, location) VALUES (1, ?, ?)').run(
        data.footer.copyright ?? '',
        data.footer.location ?? '',
      )
      result.footer = true
    }

    db.exec('COMMIT;')
    return result
  } catch (err) {
    db.exec('ROLLBACK;')
    throw err
  }
}

/* ==========================================================================
   RESUME BUILDER & VERSION MINTING
   ========================================================================== */

export function getResumeVersions(): ResumeVersionRecord[] {
  const rows = db.prepare('SELECT * FROM resume_versions ORDER BY created_at DESC').all() as any[]
  return rows.map((r) => ({
    id: r.id,
    version_tag: r.version_tag,
    target_role: r.target_role,
    target_company: r.target_company,
    job_description: r.job_description,
    match_score: Number(r.match_score) || 0,
    resume_data: typeof r.resume_data === 'string' ? JSON.parse(r.resume_data) : r.resume_data,
    status: r.status as 'draft' | 'approved' | 'finalized',
    created_at: r.created_at,
    updated_at: r.updated_at,
  }))
}

export function getResumeVersionById(id: string): ResumeVersionRecord | null {
  const r = db.prepare('SELECT * FROM resume_versions WHERE id = ?').get(id) as any
  if (!r) return null
  return {
    id: r.id,
    version_tag: r.version_tag,
    target_role: r.target_role,
    target_company: r.target_company,
    job_description: r.job_description,
    match_score: Number(r.match_score) || 0,
    resume_data: typeof r.resume_data === 'string' ? JSON.parse(r.resume_data) : r.resume_data,
    status: r.status as 'draft' | 'approved' | 'finalized',
    created_at: r.created_at,
    updated_at: r.updated_at,
  }
}

export function createResumeVersion(item: {
  id?: string
  version_tag: string
  target_role: string
  target_company: string
  job_description: string
  match_score?: number
  resume_data: any
  status?: 'draft' | 'approved' | 'finalized'
}): ResumeVersionRecord {
  const id = item.id || `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const now = new Date().toISOString()
  const status = item.status || 'draft'
  const matchScore = typeof item.match_score === 'number' ? item.match_score : 0
  const resumeDataStr = typeof item.resume_data === 'string' ? item.resume_data : JSON.stringify(item.resume_data)

  db.prepare(`
    INSERT INTO resume_versions (id, version_tag, target_role, target_company, job_description, match_score, resume_data, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    item.version_tag,
    item.target_role,
    item.target_company,
    item.job_description,
    matchScore,
    resumeDataStr,
    status,
    now,
    now,
  )

  return getResumeVersionById(id)!
}

export function updateResumeVersion(id: string, updates: Partial<ResumeVersionRecord>): ResumeVersionRecord | null {
  const existing = getResumeVersionById(id)
  if (!existing) return null

  const now = new Date().toISOString()
  const versionTag = updates.version_tag ?? existing.version_tag
  const targetRole = updates.target_role ?? existing.target_role
  const targetCompany = updates.target_company ?? existing.target_company
  const jobDescription = updates.job_description ?? existing.job_description
  const matchScore = typeof updates.match_score === 'number' ? updates.match_score : existing.match_score
  const status = updates.status ?? existing.status
  const resumeDataStr = updates.resume_data ? JSON.stringify(updates.resume_data) : JSON.stringify(existing.resume_data)

  db.prepare(`
    UPDATE resume_versions
    SET version_tag = ?, target_role = ?, target_company = ?, job_description = ?, match_score = ?, resume_data = ?, status = ?, updated_at = ?
    WHERE id = ?
  `).run(
    versionTag,
    targetRole,
    targetCompany,
    jobDescription,
    matchScore,
    resumeDataStr,
    status,
    now,
    id,
  )

  return getResumeVersionById(id)
}

export function deleteResumeVersion(id: string): boolean {
  const res = db.prepare('DELETE FROM resume_versions WHERE id = ?').run(id)
  return res.changes > 0
}

export function finalizeResumeVersion(id: string, versionTag?: string): ResumeVersionRecord | null {
  const existing = getResumeVersionById(id)
  if (!existing) return null

  const now = new Date().toISOString()
  let finalTag = versionTag || existing.version_tag
  if (!finalTag.includes('(Finalized)') && !finalTag.includes('(Minted)')) {
    finalTag = `${finalTag} (Finalized)`
  }

  db.prepare(`
    UPDATE resume_versions
    SET status = 'finalized', version_tag = ?, updated_at = ?
    WHERE id = ?
  `).run(finalTag, now, id)

  return getResumeVersionById(id)
}

