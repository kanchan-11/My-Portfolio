import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { SiteData } from '../types/content'
import publishedSiteData from '../content/site-data.json'
import {
  profile as fallbackProfile,
  links as fallbackLinks,
  skillGroups as fallbackSkillGroups,
  experience as fallbackExperience,
  projects as fallbackProjects,
  certifications as fallbackCertifications,
  education as fallbackEducation,
} from '../data'
import { withSiteBasePath } from '../lib/sitePath'

const fallbackSiteData: SiteData = {
  header: {
    brandFirst: 'Kanchan',
    brandLast: 'Agrawal',
    ctaLabel: 'Draw',
    ctaHref: '/draw',
    showCta: true,
  },
  navLinks: [
    { id: 'nav-0', label: 'Home', href: '/', order_index: 0 },
    { id: 'nav-1', label: 'Work', href: '/work', order_index: 1 },
    { id: 'nav-2', label: 'Projects', href: '/projects', order_index: 2 },
    { id: 'nav-3', label: 'Skills', href: '/skills', order_index: 3 },
    { id: 'nav-4', label: 'Studio', href: '/studio', order_index: 4 },
    { id: 'nav-5', label: 'Contact', href: '/contact', order_index: 5 },
  ],
  profile: {
    ...fallbackProfile,
    resume: withSiteBasePath(fallbackProfile.resume),
    heroCta1Label: 'Explore Work',
    heroCta1Href: '/work',
    heroCta2Label: 'Download résumé',
    heroCta2Href: withSiteBasePath(fallbackProfile.resume),
  },
  experiences: fallbackExperience.map((e, i) => ({
    id: `exp-${i}`,
    ...e,
    points: [...e.points],
    order_index: i,
  })),
  projects: fallbackProjects.map((p, i) => ({
    id: `proj-${i}`,
    ...p,
    stack: [...p.stack],
    order_index: i,
  })),
  skillGroups: fallbackSkillGroups.map((sg, i) => ({
    id: `sg-${i}`,
    title: sg.title,
    items: [...sg.items],
    order_index: i,
  })),
  certifications: fallbackCertifications.map((c, i) => ({
    id: `cert-${i}`,
    ...c,
    order_index: i,
  })),
  education: fallbackEducation.map((e, i) => ({
    id: `edu-${i}`,
    ...e,
    order_index: i,
  })),
  studio: {
    eyebrow: '04 — Studio',
    title: 'The other thing I do with a fine tip',
    photoUrl: withSiteBasePath('/mandala-art2.png'),
    photoAlt: 'A hand-drawn mandala in black ink with red centres, filling a sketchbook page, with beaded strands hanging from the lower rim.',
    photoCaption: 'Sketchbook · ink on paper',
    paragraphs: [
      'A mandala is thousands of small marks that have to agree with each other. No single stroke is interesting. Skip one and the ring is wrong four hours later, and you cannot undo ink.',
      'That is roughly the job description for backend work. Nobody opens an app to admire a service layer. They notice the one place the data went missing. So I build the same way I draw — outside in, one ring finished before the next is started, patient about the parts that will never be looked at.',
      'Two years in, that has meant Spring Boot services, Azure Logic App workflows and YAML pipelines I have opinions about — and a sketchbook that keeps filling up anyway.',
    ],
  },
  contact: {
    eyebrow: '05 — Contact',
    headingPrefix: 'Open to backend and full-stack roles.',
    headingHighlight: 'Say hello.',
    email: fallbackProfile.email,
    phone: fallbackProfile.phone,
  },
  socialLinks: fallbackLinks.map((l, i) => ({
    id: `soc-${i}`,
    label: l.label,
    href: l.href,
    order_index: i,
  })),
  footer: {
    copyright: '© {year} Kanchan Agrawal',
    location: fallbackProfile.location,
  },
}

const defaultSiteData: SiteData = {
  ...fallbackSiteData,
  ...publishedSiteData,
  profile: {
    ...fallbackSiteData.profile,
    ...publishedSiteData.profile,
    resume: withSiteBasePath(publishedSiteData.profile?.resume || fallbackSiteData.profile.resume),
    heroCta2Href: withSiteBasePath(
      publishedSiteData.profile?.heroCta2Href || publishedSiteData.profile?.resume || fallbackSiteData.profile.heroCta2Href,
    ),
  },
  studio: {
    ...fallbackSiteData.studio,
    ...publishedSiteData.studio,
    photoUrl: withSiteBasePath(publishedSiteData.studio?.photoUrl || fallbackSiteData.studio.photoUrl),
  },
}

interface SiteDataContextType {
  siteData: SiteData
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const SiteDataContext = createContext<SiteDataContextType>({
  siteData: defaultSiteData,
  loading: false,
  error: null,
  refresh: async () => {},
})

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [siteData, setSiteData] = useState<SiteData>(defaultSiteData)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSiteData = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/site-data')
      if (!res.ok) {
        throw new Error(`Failed to fetch site data: ${res.statusText}`)
      }
      const data = await res.json()
      if (data.navLinks) {
        data.navLinks = data.navLinks.map((nl: any) => ({
          ...nl,
          href: nl.href ? nl.href.replace(/^#\//, '/') : '/',
        }))
      }
      if (data.header?.ctaHref) {
        data.header.ctaHref = data.header.ctaHref.replace(/^#\//, '/')
      }
      if (data.profile?.heroCta1Href) {
        data.profile.heroCta1Href = data.profile.heroCta1Href.replace(/^#\//, '/')
      }
      setSiteData(data)
      setError(null)
    } catch (err: any) {
      console.warn('Could not load dynamic data from API, using fallback:', err.message)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSiteData()
  }, [fetchSiteData])

  return (
    <SiteDataContext.Provider value={{ siteData, loading, error, refresh: fetchSiteData }}>
      {children}
    </SiteDataContext.Provider>
  )
}

export function useSiteData() {
  const context = useContext(SiteDataContext)
  return context
}
