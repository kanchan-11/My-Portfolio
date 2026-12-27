export interface ResumeLinkItem {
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

export interface KeywordMatch {
  keyword: string
  foundInJD: boolean
  matchedInProfile: boolean
  category: 'core' | 'framework' | 'cloud' | 'architecture' | 'database'
}

export interface JobAnalysisResult {
  targetRole: string
  targetCompany: string
  matchScore: number
  matchedKeywords: string[]
  missingKeywords: string[]
  detectedFocusAreas: string[]
  tailoredSummary: string
  recommendedSkillCategories: ResumeSkillCategory[]
  recommendedExperiences: ResumeExperience[]
  recommendedProjects: ResumeProject[]
}
