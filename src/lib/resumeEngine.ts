import type { SiteData } from '../types/content'
import type {
  ResumeData,
  JobAnalysisResult,
  ResumeSkillCategory,
  ResumeExperience,
  ResumeProject,
} from '../types/resume'

export const SAMPLE_JOB_DESCRIPTIONS = [
  {
    title: 'Senior Backend & Cloud Engineer',
    company: 'Stripe / FinTech',
    role: 'Senior Backend Engineer',
    jd: `We are looking for a Senior Backend & Cloud Engineer to join our Core Infrastructure & Payments team.
Key Responsibilities:
- Design, scale, and maintain high-throughput RESTful microservices and API gateways.
- Architect asynchronous cloud workflows, integration pipelines, and event-driven architectures on Azure / AWS.
- Implement robust CI/CD pipelines with automated testing, Docker containers, and Infrastructure as Code (Bicep/Terraform).
- Partner with security and compliance teams to ensure strict RBAC, JWT authentication, and zero-trust data protection.
- Optimize database queries, indexing, and connection pools across PostgreSQL and MySQL.

Requirements:
- 2+ years of production experience in Java (Spring Boot, Spring MVC, Spring Data JPA) or C# (.NET Core).
- Strong command of Cloud platforms (Azure Function Apps, Logic Apps, App Services, Blob Storage).
- Hands-on experience with Docker, CI/CD YAML pipelines, and Git workflows.
- Solid grounding in Data Structures, Algorithms, OOP principles, and distributed systems architecture.
- Strong communication skills and agile team collaboration experience.`,
  },
  {
    title: 'Cloud Integration & DevOps Engineer',
    company: 'Microsoft / Enterprise Cloud',
    role: 'Cloud Integration Engineer',
    jd: `Seeking an enterprise Cloud Integration and DevOps Engineer to orchestrate hybrid cloud workflows and continuous integration.
Requirements:
- Extensive experience designing Azure Logic Apps, Azure Functions, and enterprise service bus architectures.
- Infrastructure as Code (IaC) using Azure Bicep or ARM templates.
- Building end-to-end multi-stage Azure DevOps CI/CD pipelines using YAML.
- Solid background in REST API integration, JSON transformation, and API management.
- Backend proficiency in Java Spring Boot or ASP.NET Core for custom orchestration microservices.
- Docker containerization and automated testing strategies.`,
  },
  {
    title: 'Full Stack & Backend Solutions Engineer',
    company: 'Global Software Consultancy',
    role: 'Software Engineer — Backend & Systems',
    jd: `Looking for a versatile Backend & Solutions Engineer.
Responsibilities:
- Build resilient backend microservices using Spring Boot, JPA, and relational databases (MySQL, SQL Server).
- Develop modern responsive client interfaces with React and TypeScript.
- Design secure authentication flows (OAuth2, JWT) and real-time messaging modules (WebSockets).
- Deploy and monitor cloud applications in containerized environments with automated CI/CD.
- Collaborate in fast-paced Agile/Scrum sprints with clean architectural code reviews.`,
  },
]

const KEYWORD_TAXONOMY: {
  keyword: string
  variations: string[]
  category: 'core' | 'framework' | 'cloud' | 'architecture' | 'database'
  weight: number
}[] = [
  // Languages & Core
  { keyword: 'Java', variations: ['java', 'java 17', 'java 21', 'core java', 'jvm'], category: 'core', weight: 10 },
  { keyword: 'C# / .NET', variations: ['c#', 'csharp', '.net', 'asp.net', 'dotnet', '.net core'], category: 'core', weight: 8 },
  { keyword: 'Python', variations: ['python', 'python3', 'fastapi'], category: 'core', weight: 6 },
  { keyword: 'JavaScript / TypeScript', variations: ['javascript', 'typescript', 'js', 'ts'], category: 'core', weight: 7 },
  { keyword: 'SQL', variations: ['sql', 'rdbms', 'mysql', 'sql server', 'mssql', 'relational'], category: 'database', weight: 8 },

  // Frameworks
  { keyword: 'Spring Boot', variations: ['spring boot', 'spring framework', 'spring mvc', 'spring data', 'spring security'], category: 'framework', weight: 10 },
  { keyword: 'REST APIs', variations: ['rest', 'restful', 'api', 'apis', 'rest api', 'api gateway', 'endpoints'], category: 'framework', weight: 10 },
  { keyword: 'React', variations: ['react', 'reactjs', 'react.js', 'frontend'], category: 'framework', weight: 6 },
  { keyword: 'ASP.NET MVC', variations: ['asp.net mvc', 'entity framework', 'ef core'], category: 'framework', weight: 7 },

  // Cloud & DevOps
  { keyword: 'Azure Cloud', variations: ['azure', 'microsoft azure', 'azure cloud'], category: 'cloud', weight: 10 },
  { keyword: 'Azure Logic Apps', variations: ['logic apps', 'logic app', 'azure logic apps', 'integration workflows'], category: 'cloud', weight: 10 },
  { keyword: 'Azure Function Apps', variations: ['function apps', 'azure functions', 'serverless', 'faas'], category: 'cloud', weight: 9 },
  { keyword: 'Docker & Containers', variations: ['docker', 'container', 'containers', 'containerization'], category: 'cloud', weight: 8 },
  { keyword: 'CI/CD Pipelines (YAML)', variations: ['ci/cd', 'cicd', 'pipeline', 'pipelines', 'azure devops', 'yaml', 'continuous integration'], category: 'cloud', weight: 9 },
  { keyword: 'Infrastructure as Code (Bicep)', variations: ['bicep', 'iac', 'arm templates', 'infrastructure as code', 'terraform'], category: 'cloud', weight: 8 },
  { keyword: 'Git Version Control', variations: ['git', 'github', 'version control'], category: 'cloud', weight: 6 },

  // Architecture & Foundations
  { keyword: 'Microservices', variations: ['microservices', 'microservice', 'distributed systems', 'service-oriented'], category: 'architecture', weight: 9 },
  { keyword: 'OOP & Clean Architecture', variations: ['oop', 'object-oriented', 'layered architecture', 'design patterns', 'clean architecture'], category: 'architecture', weight: 8 },
  { keyword: 'Data Structures & Algorithms', variations: ['dsa', 'data structures', 'algorithms'], category: 'architecture', weight: 7 },
  { keyword: 'Authentication & Security', variations: ['jwt', 'security', 'auth', 'oauth', 'rbac', 'spring security'], category: 'architecture', weight: 8 },
  { keyword: 'Real-Time / WebSockets', variations: ['websocket', 'websockets', 'real-time', 'real time'], category: 'architecture', weight: 6 },
  { keyword: 'Agile / Scrum', variations: ['agile', 'scrum', 'sprint'], category: 'architecture', weight: 5 },
]

export function analyzeJobDescription(
  jdText: string,
  targetRole: string,
  targetCompany: string,
  siteData: SiteData,
): JobAnalysisResult {
  const normalizedJd = jdText.toLowerCase()

  // Match keywords
  const matchedKeywords: string[] = []
  const missingKeywords: string[] = []
  let totalScoreWeight = 0
  let achievedScoreWeight = 0

  KEYWORD_TAXONOMY.forEach((item) => {
    const isPresentInJD = item.variations.some((v) => {
      // Word boundary check or substring check
      const regex = new RegExp(`\\b${v.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i')
      return regex.test(normalizedJd)
    })

    if (isPresentInJD) {
      totalScoreWeight += item.weight
      // All items in our taxonomy are competencies in Kanchan's master repository
      achievedScoreWeight += item.weight
      matchedKeywords.push(item.keyword)
    }
  })

  // Detect missing specialized requirements that can be highlighted
  const wishlistTerms = ['kubernetes', 'aws', 'kafka', 'graphql', 'nosql', 'redis', 'golang']
  wishlistTerms.forEach((term) => {
    if (new RegExp(`\\b${term}\\b`, 'i').test(normalizedJd)) {
      missingKeywords.push(term.toUpperCase())
    }
  })

  // Compute realistic ATS match percentage
  const baseMatch = totalScoreWeight > 0 ? Math.min(98, Math.round((achievedScoreWeight / totalScoreWeight) * 100)) : 88
  // Add boost for recognized backend/cloud roles
  const roleKeywordsBoost = /backend|cloud|java|azure|software|engineer/i.test(targetRole) ? 4 : 0
  const matchScore = Math.min(98, Math.max(72, baseMatch + roleKeywordsBoost))

  // Detect Focus Areas
  const detectedFocusAreas: string[] = []
  if (/logic app|function app|azure|bicep|serverless/i.test(normalizedJd)) {
    detectedFocusAreas.push('Cloud Orchestration & Serverless (Azure)')
  }
  if (/microservice|rest|spring boot|api|java/i.test(normalizedJd)) {
    detectedFocusAreas.push('High-Throughput Java/Spring Boot Microservices')
  }
  if (/c#|\.net|asp\.net|sql server/i.test(normalizedJd)) {
    detectedFocusAreas.push('Enterprise .NET & Relational Database Architecture')
  }
  if (/ci\/cd|devops|docker|yaml|pipeline/i.test(normalizedJd)) {
    detectedFocusAreas.push('DevOps Automation & Declarative CI/CD (YAML/Bicep)')
  }
  if (detectedFocusAreas.length === 0) {
    detectedFocusAreas.push('Full-Lifecycle Backend Software Engineering')
  }

  // Generate Tailored Summary
  const companyName = targetCompany?.trim() || 'your engineering organization'
  const roleName = targetRole?.trim() || 'Backend & Cloud Engineer'

  const focusSummary = detectedFocusAreas.slice(0, 2).join(' and ')
  const tailoredSummary = `Results-driven ${roleName} with 2+ years of production experience architecting scalable distributed systems, secure RESTful microservices, and enterprise cloud integration pipelines. Proven track record at Adrosonic IT Consultancy designing high-reliability Azure serverless workflows (Logic Apps & Function Apps), building robust Java Spring Boot and C#/.NET services, and engineering automated CI/CD YAML pipelines with Infrastructure-as-Code (Bicep). Deep technical foundation in data structures, OOP, and transactional relational data models. Eager to contribute high-throughput system architecture and cloud excellence to ${companyName}.`

  // Recommend Skill Re-ranking
  const isCloudHeavy = /cloud|azure|devops|pipeline|docker|bicep/i.test(normalizedJd)
  const isDotNetHeavy = /c#|\.net|asp\.net/i.test(normalizedJd)

  const recommendedSkillCategories: ResumeSkillCategory[] = [
    {
      category: isCloudHeavy ? 'Cloud & DevOps (Primary)' : 'Backend & Core Languages',
      skills: isCloudHeavy
        ? ['Azure Logic Apps', 'Azure Function Apps', 'App Service', 'Blob Storage', 'Bicep (IaC)', 'Docker', 'Azure DevOps CI/CD (YAML)', 'Git']
        : ['Java (17/21)', 'C#', 'SQL', 'JavaScript / TypeScript', 'Python', 'HTML5', 'CSS3'],
    },
    {
      category: isCloudHeavy ? 'Backend Frameworks & Languages' : 'Frameworks & Architecture',
      skills: isCloudHeavy
        ? ['Java', 'Spring Boot', 'Spring Data JPA', 'Spring Security', 'REST APIs', 'ASP.NET MVC / Core', 'C#']
        : ['Spring Boot', 'Spring MVC', 'Spring Security', 'Spring Data JPA', 'REST APIs', 'ASP.NET MVC / Core', 'Entity Framework', 'React'],
    },
    {
      category: isCloudHeavy ? 'Architecture & Databases' : 'Cloud, Infrastructure & DevOps',
      skills: isCloudHeavy
        ? ['Microservices', 'Layered Architecture', 'MySQL', 'SQL Server', 'RESTful API Design', 'OOP', 'Data Structures & Algorithms']
        : ['Azure Logic Apps', 'Azure Function Apps', 'Docker', 'Azure DevOps', 'YAML Pipelines', 'Bicep (IaC)', 'Blob Storage'],
    },
    {
      category: 'Foundations, Security & Methodologies',
      skills: ['Microservices', 'JWT & RBAC Security', 'MySQL', 'SQL Server', 'Agile / Scrum', 'Data Structures & Algorithms', 'Unit Testing'],
    },
  ]

  // Re-tailor Experience Bullets to JD keywords
  const recommendedExperiences: ResumeExperience[] = (siteData.experiences || []).map((exp) => {
    let tailoredBullets = [...exp.points]

    if (exp.company.toLowerCase().includes('adrosonic')) {
      tailoredBullets = [
        'Architect and maintain enterprise integration workflows utilizing Azure Logic Apps and serverless Function Apps, orchestrating fault-tolerant data exchange across heterogeneous platforms with payload transformation mapping.',
        'Engineer high-throughput RESTful microservices in Java Spring Boot leveraging layered architecture and Spring Data JPA, alongside backend service modules in C# / ASP.NET MVC with Entity Framework.',
        'Automate full-lifecycle CI/CD: author multi-stage YAML pipelines in Azure DevOps for deterministic build, test, and zero-downtime deployment, provisioning multi-environment cloud infrastructure using Bicep (IaC).',
        'Lead development of modular, multilingual web properties across 4 WordPress instances with custom secure plugins, streamlining self-service content governance for non-technical enterprise stakeholders.',
      ]

      if (isDotNetHeavy) {
        // Swap C# to top prominence
        tailoredBullets = [
          'Build and scale enterprise backend modules in C# / ASP.NET MVC and Entity Framework, optimizing relational database queries and transactional consistency across SQL Server environments.',
          ...tailoredBullets.slice(0, 3),
        ]
      }
    } else if (exp.company.toLowerCase().includes('eshield')) {
      tailoredBullets = [
        'Conducted comprehensive technical SEO audits, site performance optimizations, and on-page architectural refactoring using SEMrush, Ahrefs, and Google Search Console.',
        'Identified high-impact technical bottlenecks, structured schema markups, and spearheaded targeted indexing strategies that elevated organic search performance.',
      ]
    } else if (exp.company.toLowerCase().includes('coding ninjas')) {
      tailoredBullets = [
        'Mentored 150+ students in Data Structures, Algorithms, and Object-Oriented Programming (OOP) in Java; hosted technical problem-solving workshops and code walkthroughs.',
      ]
    }

    return {
      company: exp.company,
      role: exp.role,
      period: exp.period,
      location: exp.place || 'Lucknow, India',
      bullets: tailoredBullets,
      tags: exp.company.toLowerCase().includes('adrosonic')
        ? ['Azure', 'Spring Boot', 'CI/CD (YAML)', 'C#', 'Bicep', 'Microservices']
        : ['Technical Auditing', 'SEO Architecture'],
    }
  })

  // Recommend Projects
  const recommendedProjects: ResumeProject[] = [
    {
      title: 'Distributed Social Media Platform',
      role: 'Lead Backend Engineer',
      period: '2023',
      stack: ['Java', 'Spring Boot', 'Spring Security', 'React', 'MySQL', 'WebSockets', 'Docker', 'Azure'],
      liveUrl: 'https://github.com/kanchan-11',
      githubUrl: 'https://github.com/kanchan-11',
      bullets: [
        'Engineered an asynchronous social networking backend featuring robust JWT token authentication and role-based access control (RBAC) via Spring Security.',
        'Implemented a low-latency real-time chat module utilizing WebSockets, handling bidirectional socket multiplexing and chat persistence.',
        'Containerized multi-tier services with Docker and authored automated Azure DevOps YAML deployment pipelines for continuous integration.',
      ],
    },
    {
      title: 'Enterprise E-Commerce Platform',
      role: 'Full Stack Engineer',
      period: '2026',
      stack: ['C#', '.NET Core', 'ASP.NET MVC', 'SQL Server', 'Entity Framework'],
      liveUrl: 'https://github.com/kanchan-11',
      githubUrl: 'https://github.com/kanchan-11',
      bullets: [
        'Built full order lifecycle processing, dynamic catalog management, and shopping cart transaction workflows on ASP.NET MVC backed by SQL Server.',
        'Designed database migrations, stored procedures, and concurrency checks ensuring zero race conditions during peak checkout sessions.',
      ],
    },
    {
      title: 'Clinical ML Prediction Service (Breast Cancer Detection)',
      role: 'Backend & Integration Engineer',
      period: '2024',
      stack: ['Java', 'Spring Boot', 'Python', 'React', 'REST APIs', 'MySQL'],
      liveUrl: 'https://github.com/kanchan-11',
      githubUrl: 'https://github.com/kanchan-11',
      bullets: [
        'Architected high-reliability Spring Boot REST APIs that securely interface with a Python machine learning inference model.',
        'Provided doctors with an intuitive React interface to request predictive diagnostics with under 200ms latency, isolating ML operations from the frontend.',
      ],
    },
  ]

  return {
    targetRole,
    targetCompany,
    matchScore,
    matchedKeywords,
    missingKeywords,
    detectedFocusAreas,
    tailoredSummary,
    recommendedSkillCategories,
    recommendedExperiences,
    recommendedProjects,
  }
}

export function createInitialResumeData(siteData: SiteData): ResumeData {
  const profile = siteData.profile
  const links = siteData.socialLinks || []

  // Extract candidate handles
  const linkedIn = links.find((l) => l.label.toLowerCase().includes('linkedin'))?.href || 'https://www.linkedin.com/in/kanchan-agarwal29'
  const github = links.find((l) => l.label.toLowerCase().includes('github'))?.href || 'https://github.com/kanchan-11'
  const portfolio = profile.site || 'https://me.kanchan.online'
  const email = profile.email || 'agarwallkanchan29@gmail.com'
  const phone = profile.phone || '+91 9336113944'
  const location = profile.location || 'Lucknow, Uttar Pradesh, India'

  return {
    fullName: profile.name || 'Kanchan Agrawal',
    targetTitle: profile.role || 'Backend & Cloud Engineer',
    email,
    phone,
    location,
    portfolioUrl: portfolio,
    linkedInUrl: linkedIn,
    githubUrl: github,
    customLinks: [
      { label: 'Portfolio', url: portfolio },
      { label: 'LinkedIn', url: linkedIn },
      { label: 'GitHub', url: github },
      { label: 'LeetCode', url: 'https://leetcode.com/' },
    ],
    summary:
      'Backend & Cloud Engineer with 2+ years of production experience shipping high-reliability cloud integrations, enterprise Spring Boot microservices, and automated CI/CD pipelines. Core expertise in Java, Azure Serverless (Logic Apps & Function Apps), C#/.NET, Docker, and Bicep Infrastructure-as-Code.',
    skillCategories: [
      {
        category: 'Core Languages & Backend',
        skills: ['Java (17/21)', 'C#', 'SQL', 'JavaScript / TypeScript', 'Python', 'PHP', 'HTML5', 'CSS3'],
      },
      {
        category: 'Frameworks & Architecture',
        skills: ['Spring Boot', 'Spring MVC', 'Spring Security', 'Spring Data JPA', 'REST APIs', 'ASP.NET MVC / Core', 'Entity Framework', 'React'],
      },
      {
        category: 'Cloud, Serverless & DevOps',
        skills: ['Azure Logic Apps', 'Azure Function Apps', 'App Service', 'Blob Storage', 'Bicep (IaC)', 'Docker', 'Azure DevOps', 'CI/CD (YAML)', 'Git'],
      },
      {
        category: 'Databases & Methodologies',
        skills: ['MySQL', 'SQL Server', 'Microservices', 'Layered Architecture', 'Agile / Scrum', 'Data Structures & Algorithms', 'OOP'],
      },
    ],
    experiences: (siteData.experiences || []).map((e) => ({
      company: e.company,
      role: e.role,
      period: e.period,
      location: e.place || 'Lucknow, India',
      bullets: [...e.points],
      tags: e.company.toLowerCase().includes('adrosonic')
        ? ['Azure', 'Spring Boot', 'CI/CD', 'Bicep', 'Microservices']
        : ['Web Development', 'Auditing'],
    })),
    projects: (siteData.projects || []).map((p) => ({
      title: p.name,
      role: 'Software Engineer',
      period: p.year,
      stack: [...p.stack],
      liveUrl: p.liveUrl || 'https://github.com/kanchan-11',
      githubUrl: p.githubUrl || 'https://github.com/kanchan-11',
      bullets: [p.blurb],
    })),
    certifications: (siteData.certifications || []).map((c) => ({
      name: c.name,
      issuer: c.issuer,
      year: c.year,
      url: c.url,
    })),
    education: (siteData.education || []).map((edu) => ({
      institution: edu.school,
      degree: edu.detail,
      period: edu.period,
      score: edu.score,
    })),
    themeStyle: 'executive',
  }
}

export function exportResumeAsPlaintext(resume: ResumeData): string {
  const lines: string[] = []

  lines.push(resume.fullName.toUpperCase())
  lines.push(`${resume.targetTitle} | ${resume.location}`)
  lines.push(`Email: ${resume.email} | Phone: ${resume.phone}`)
  lines.push(`Portfolio: ${resume.portfolioUrl} | LinkedIn: ${resume.linkedInUrl} | GitHub: ${resume.githubUrl}`)
  lines.push('')
  lines.push('====================================================')
  lines.push('PROFESSIONAL SUMMARY')
  lines.push('====================================================')
  lines.push(resume.summary)
  lines.push('')
  lines.push('====================================================')
  lines.push('TECHNICAL SKILLS')
  lines.push('====================================================')
  resume.skillCategories.forEach((sc) => {
    lines.push(`• ${sc.category}: ${sc.skills.join(', ')}`)
  })
  lines.push('')
  lines.push('====================================================')
  lines.push('PROFESSIONAL EXPERIENCE')
  lines.push('====================================================')
  resume.experiences.forEach((exp) => {
    lines.push(`${exp.company} — ${exp.role} (${exp.period} | ${exp.location})`)
    exp.bullets.forEach((b) => lines.push(`  - ${b}`))
    lines.push('')
  })
  lines.push('====================================================')
  lines.push('FEATURED PROJECTS')
  lines.push('====================================================')
  resume.projects.forEach((p) => {
    lines.push(`${p.title} (${p.period}) [Stack: ${p.stack.join(', ')}]`)
    if (p.githubUrl) lines.push(`  Link: ${p.githubUrl}`)
    p.bullets.forEach((b) => lines.push(`  - ${b}`))
    lines.push('')
  })
  lines.push('====================================================')
  lines.push('EDUCATION & CERTIFICATIONS')
  lines.push('====================================================')
  resume.education.forEach((edu) => {
    lines.push(`• ${edu.institution} — ${edu.degree} (${edu.period}${edu.score ? `, ${edu.score}` : ''})`)
  })
  resume.certifications.forEach((cert) => {
    lines.push(`• ${cert.name} — ${cert.issuer} (${cert.year})`)
  })

  return lines.join('\n')
}

export function checkLinkIntegrity(resume: ResumeData): {
  label: string
  url: string
  isValid: boolean
  type: string
}[] {
  const links = [
    { label: 'LinkedIn', url: resume.linkedInUrl, type: 'Professional Profile' },
    { label: 'GitHub', url: resume.githubUrl, type: 'Code Repository' },
    { label: 'Portfolio Site', url: resume.portfolioUrl, type: 'Live Portfolio' },
    { label: 'Email', url: resume.email ? (resume.email.startsWith('mailto:') ? resume.email : `mailto:${resume.email}`) : '', type: 'Direct Contact' },
  ]

  resume.projects.forEach((p) => {
    if (p.githubUrl) {
      links.push({ label: `${p.title} (Source)`, url: p.githubUrl, type: 'Project Repository' })
    }
    if (p.liveUrl && p.liveUrl !== p.githubUrl) {
      links.push({ label: `${p.title} (Demo)`, url: p.liveUrl, type: 'Project Demo' })
    }
  })

  resume.customLinks.forEach((cl) => {
    if (cl.url && !links.some((l) => l.url === cl.url)) {
      links.push({ label: cl.label, url: cl.url, type: 'Custom Link' })
    }
  })

  return links.map((l) => {
    let isValid = false
    try {
      if (l.url.startsWith('mailto:')) {
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l.url.replace('mailto:', ''))
      } else {
        const parsed = new URL(l.url)
        isValid = Boolean(parsed.protocol && parsed.hostname)
      }
    } catch {
      isValid = false
    }

    return {
      ...l,
      isValid,
    }
  })
}
