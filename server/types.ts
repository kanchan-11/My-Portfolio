export interface HeaderSettings {
  brandFirst: string
  brandLast: string
  ctaLabel: string
  ctaHref: string
  showCta: boolean
}

export interface NavLink {
  id: string
  label: string
  href: string
  order_index: number
}

export interface ProfileSettings {
  name: string
  role: string
  location: string
  email: string
  phone: string
  site: string
  resume: string
  tagline: string
  intro: string
  heroCta1Label: string
  heroCta1Href: string
  heroCta2Label: string
  heroCta2Href: string
}

export interface ExperienceItem {
  id: string
  company: string
  role: string
  period: string
  place: string
  points: string[]
  order_index: number
}

export interface ProjectItem {
  id: string
  name: string
  year: string
  blurb: string
  stack: string[]
  liveUrl?: string
  githubUrl?: string
  order_index: number
}

export interface SkillGroupItem {
  id: string
  title: string
  items: string[]
  order_index: number
}

export interface CertificationItem {
  id: string
  name: string
  issuer: string
  year: string
  url?: string
  order_index: number
}

export interface EducationItem {
  id: string
  school: string
  detail: string
  period: string
  score: string
  order_index: number
}

export interface StudioSettings {
  eyebrow: string
  title: string
  photoUrl: string
  photoAlt: string
  photoCaption: string
  paragraphs: string[]
}

export interface ContactSettings {
  eyebrow: string
  headingPrefix: string
  headingHighlight: string
  email: string
  phone: string
}

export interface SocialLink {
  id: string
  label: string
  href: string
  order_index: number
}

export interface FooterSettings {
  copyright: string
  location: string
}

export interface SiteData {
  header: HeaderSettings
  navLinks: NavLink[]
  profile: ProfileSettings
  experiences: ExperienceItem[]
  projects: ProjectItem[]
  skillGroups: SkillGroupItem[]
  certifications: CertificationItem[]
  education: EducationItem[]
  studio: StudioSettings
  contact: ContactSettings
  socialLinks: SocialLink[]
  footer: FooterSettings
}
