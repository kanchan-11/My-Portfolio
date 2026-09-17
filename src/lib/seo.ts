import { useEffect } from 'react'
import type { SiteData } from '../../server/types'

export interface PageMetadata {
  title: string
  description: string
  canonicalUrl: string
  noIndex?: boolean
}

export const BASE_SITE_URL = 'https://me.kanchan.online'

export function getPageMetadata(path: string, siteData?: Partial<SiteData>): PageMetadata {
  const name = siteData?.profile?.name || 'Kanchan Agrawal'
  const role = siteData?.profile?.role || 'Backend & Cloud Engineer'
  const siteUrl = (siteData?.profile?.site || BASE_SITE_URL).replace(/\/$/, '')

  const cleanPath = path.split('?')[0].split('#')[0].replace(/\/$/, '') || '/'

  switch (cleanPath) {
    case '/work':
      return {
        title: `Work & Experience — ${name} | ${role}`,
        description: `Explore the software engineering career of ${name}. Production experience in Java Spring Boot, Azure Logic Apps, cloud workflows, and DevOps CI/CD automation.`,
        canonicalUrl: `${siteUrl}/work`,
      }
    case '/projects':
      return {
        title: `Featured Projects & Architecture — ${name}`,
        description: `Explore full-stack backend systems, Spring Boot microservices, real-time messaging, and cloud deployments engineered by ${name}.`,
        canonicalUrl: `${siteUrl}/projects`,
      }
    case '/skills':
      return {
        title: `Skills, Tech Stack & Credentials — ${name}`,
        description: `Comprehensive technical proficiencies in Java, Spring Boot, Azure Cloud, C#/.NET, SQL databases, alongside accredited industry certifications and education.`,
        canonicalUrl: `${siteUrl}/skills`,
      }
    case '/studio':
      return {
        title: `Studio & Mandala Essay — ${name}`,
        description: `Hand-drawn pen-and-ink mandala artwork and visual geometry essays by ${name}. The intersection of disciplined software engineering and concentric art.`,
        canonicalUrl: `${siteUrl}/studio`,
      }
    case '/contact':
      return {
        title: `Contact & Connect — ${name}`,
        description: `Direct contact channels, social networks, and verified engineering profiles for ${name}. Available for backend and cloud opportunities.`,
        canonicalUrl: `${siteUrl}/contact`,
      }
    case '/draw':
      return {
        title: `Mandala Studio Canvas — ${name}`,
        description: `Interactive radial geometry drawing canvas. Create, manipulate, and export symmetric pen-and-ink mandala patterns directly in the browser.`,
        canonicalUrl: `${siteUrl}/draw`,
      }
    case '/sitemap':
      return {
        title: `Site Map & Page Directory — ${name}`,
        description: `Complete structured sitemap and searchable page index for ${name}'s portfolio, covering work experience, software architecture, technical skills, art essays, and interactive canvas.`,
        canonicalUrl: `${siteUrl}/sitemap`,
      }
    case '/admin':
      return {
        title: `Content Management System — ${name}`,
        description: `Administrative management dashboard.`,
        canonicalUrl: `${siteUrl}/admin`,
        noIndex: true,
      }
    case '/':
    default:
      return {
        title: `${name} — ${role}`,
        description: siteData?.profile?.intro ||
          'Backend-focused software engineer working in Java, Spring Boot and Microsoft Azure. Draws mandalas when the compiler is quiet.',
        canonicalUrl: `${siteUrl}/`,
      }
  }
}

/**
 * Hook to dynamically sync page title, meta description, canonical URLs,
 * and structured JSON-LD data with each client-side route navigation.
 */
export function usePageSeo(path: string, siteData?: Partial<SiteData>) {
  useEffect(() => {
    if (typeof document === 'undefined') return

    const meta = getPageMetadata(path, siteData)

    // 1. Update Document Title
    document.title = meta.title

    // Helper to set or create meta tag
    const setMetaTag = (attributeName: string, attributeValue: string, content: string) => {
      let el = document.querySelector(`meta[${attributeName}="${attributeValue}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attributeName, attributeValue)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    // 2. Meta description
    setMetaTag('name', 'description', meta.description)

    // 3. Robots indexation directives
    if (meta.noIndex) {
      setMetaTag('name', 'robots', 'noindex, nofollow')
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1')
    }

    // 4. OpenGraph tags
    setMetaTag('property', 'og:title', meta.title)
    setMetaTag('property', 'og:description', meta.description)
    setMetaTag('property', 'og:url', meta.canonicalUrl)
    setMetaTag('property', 'og:type', 'website')
    setMetaTag('property', 'og:site_name', siteData?.profile?.name || 'Kanchan Agrawal')

    // 5. Twitter tags
    setMetaTag('name', 'twitter:card', 'summary_large_image')
    setMetaTag('name', 'twitter:title', meta.title)
    setMetaTag('name', 'twitter:description', meta.description)

    // 6. Canonical link element
    let linkCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!linkCanonical) {
      linkCanonical = document.createElement('link')
      linkCanonical.setAttribute('rel', 'canonical')
      document.head.appendChild(linkCanonical)
    }
    linkCanonical.setAttribute('href', meta.canonicalUrl)

    // 7. Inject JSON-LD Schema
    const schemaId = 'dynamic-seo-jsonld'
    let scriptTag = document.getElementById(schemaId) as HTMLScriptElement | null
    if (!scriptTag) {
      scriptTag = document.createElement('script')
      scriptTag.id = schemaId
      scriptTag.type = 'application/ld+json'
      document.head.appendChild(scriptTag)
    }

    const personName = siteData?.profile?.name || 'Kanchan Agrawal'
    const role = siteData?.profile?.role || 'Backend & Cloud Engineer'
    const siteUrl = (siteData?.profile?.site || BASE_SITE_URL).replace(/\/$/, '')

    const schemaData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: `${personName} Portfolio`,
          description: meta.description,
          inLanguage: 'en-US',
        },
        {
          '@type': 'Person',
          '@id': `${siteUrl}/#person`,
          name: personName,
          jobTitle: role,
          url: siteUrl,
          email: siteData?.profile?.email || 'agarwallkanchan29@gmail.com',
          sameAs: [
            'https://www.linkedin.com/in/kanchan-agarwal29',
            'https://github.com/',
            'https://leetcode.com/',
          ],
        },
        {
          '@type': 'WebPage',
          '@id': `${meta.canonicalUrl}#webpage`,
          url: meta.canonicalUrl,
          name: meta.title,
          description: meta.description,
          isPartOf: {
            '@id': `${siteUrl}/#website`,
          },
        },
      ],
    }

    scriptTag.textContent = JSON.stringify(schemaData)
  }, [path, siteData])
}
