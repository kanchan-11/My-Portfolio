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
        ctaHref: '#/draw',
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
        phone: '+91 63869 36152',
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
        phone: '+91 63869 36152',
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
