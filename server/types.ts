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
}export interface ResumeLinkItem {
  label: string
  url: string
  icon?: string
}

export interface ResumeSkillCategory {
  category: string
  skills: string[]
}

export interface ResumeExperience {
  company: string
  role: string
  period: string
  location: string
  bullets: string[]
  tags?: string[]
}

export interface ResumeProject {
  title: string
  role?: string
  period?: string
  stack: string[]
  liveUrl?: string
  githubUrl?: string
  bullets: string[]
}

export interface ResumeEducation {
  institution: string
  degree: string
  period: string
  score?: string
}

export interface ResumeCertification {
  name: string
  issuer: string
  year: string
  url?: string
}

export interface ResumeData {
  fullName: string
  targetTitle: string
  email: string
  phone: string
  location: string
  portfolioUrl: string
  linkedInUrl: string
  githubUrl: string
  customLinks: ResumeLinkItem[]
  summary: string
  skillCategories: ResumeSkillCategory[]
  experiences: ResumeExperience[]
  projects: ResumeProject[]
  certifications: ResumeCertification[]
  education: ResumeEducation[]
  themeStyle?: 'executive' | 'ivy' | 'tech'
}

export interface ResumeVersionRecord {
  id: string
  version_tag: string
  target_role: string
  target_company: string
  job_description: string
  match_score: number
  resume_data: ResumeData
  status: 'draft' | 'approved' | 'finalized'
  created_at: string
  updated_at: string
}
