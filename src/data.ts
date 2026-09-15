/** Everything the site says about Kanchan lives here, so copy edits never touch layout. */

export const profile = {
  name: 'Kanchan Agrawal',
  role: 'Backend & Cloud Engineer',
  location: 'Lucknow, Uttar Pradesh, India',
  email: 'agarwallkanchan29@gmail.com',
  phone: '+91 63869 36152',
  site: 'https://me.kanchan.online',
  resume: '/Kanchan-Agarwal-Resume.pdf',
  tagline:
    'I build the parts nobody sees — the APIs, the pipelines, the workflows that quietly move data at 3am.',
  intro:
    'Two years of shipping cloud-integrated services at Adrosonic: Java and Spring Boot on one side, Azure Logic Apps and Function Apps on the other, held together by YAML pipelines I have opinions about. Off the clock I draw mandalas — hundreds of tiny repeated strokes that only look like a whole when you step back. It is the same instinct that makes me enjoy backend work.',
} as const

export const links = [
  { label: 'GitHub', href: 'https://github.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kanchan-agarwal29' },
  { label: 'LeetCode', href: 'https://leetcode.com/' },
  { label: 'Email', href: 'mailto:agarwallkanchan29@gmail.com' },
] as const

export const skillGroups = [
  {
    title: 'Languages',
    items: ['Java', 'C#', 'JavaScript', 'SQL', 'Python', 'PHP', 'HTML', 'CSS'],
  },
  {
    title: 'Frameworks',
    items: [
      'Spring Boot',
      'Spring MVC',
      'Spring Security',
      'Spring Data JPA',
      'REST APIs',
      'ASP.NET MVC / Core',
      'Entity Framework',
      'React',
    ],
  },
  {
    title: 'Cloud & DevOps',
    items: [
      'Azure Logic Apps',
      'Azure Function Apps',
      'App Service',
      'Blob Storage',
      'Bicep (IaC)',
      'Docker',
      'Azure DevOps',
      'CI/CD (YAML)',
      'Git',
    ],
  },
  {
    title: 'Foundations',
    items: [
      'OOP',
      'Data Structures & Algorithms',
      'Microservices',
      'Layered Architecture',
      'RESTful Design',
      'Agile / Scrum',
      'MySQL',
      'SQL Server',
    ],
  },
] as const

export const experience = [
  {
    company: 'Adrosonic IT Consultancy',
    role: 'Software Engineer — Backend & Cloud',
    period: 'Jul 2024 — Present',
    place: 'Lucknow',
    points: [
      'Design Azure Logic App and Function App integration workflows that move data between platforms, with transformation mapping and orchestrators keeping the flow accurate.',
      'Build and maintain RESTful services in Java Spring Boot on a clean layered architecture, plus backend modules in C# / ASP.NET MVC with Entity Framework.',
      'Ship responsive, multilingual sites across 4 WordPress instances — custom plugins and reusable templates that let non-technical teams run content without a developer.',
      'Own the CI/CD: YAML pipelines on Azure DevOps for build, test and deploy across environments, with Bicep provisioning the infrastructure as version-controlled code.',
    ],
  },
  {
    company: 'EshieldIT',
    role: 'Web Development Analyst',
    period: 'Apr 2023 — Nov 2023',
    place: 'Remote',
    points: [
      'Owned end-to-end SEO for a client WordPress site — technical and on-page audits with SEMrush, Ahrefs and Google Search Console.',
      'Ran keyword research that set content strategy, then implemented the on-page fixes the audits surfaced.',
    ],
  },
  {
    company: 'Coding Ninjas',
    role: 'Campus Ambassador',
    period: 'Jan 2022 — Aug 2022',
    place: 'Lucknow',
    points: ['Ran campus programmes and study groups around DSA for fellow students.'],
  },
] as const

export const projects = [
  {
    name: 'Social Media Platform',
    year: '2023',
    blurb:
      'A full social app: JWT auth and role-based access with Spring Security, a WebSocket messaging module for real-time chat, and a Dockerised deploy driven by YAML pipelines.',
    stack: ['Java', 'Spring Boot', 'React', 'MySQL', 'WebSockets', 'Docker', 'Azure'],
  },
  {
    name: 'Breast Cancer Detection',
    year: '2024',
    blurb:
      'Spring Boot REST APIs wrapping a Python logistic-regression model, so a clinician-facing React frontend can request predictions without touching the ML layer.',
    stack: ['Java', 'Spring Boot', 'React', 'Python', 'MySQL'],
  },
  {
    name: 'E-Commerce Platform',
    year: '2026',
    blurb:
      'Product management, cart and checkout built end to end on ASP.NET MVC over SQL Server — the whole order lifecycle, not just the happy path.',
    stack: ['C#', '.NET', 'ASP.NET MVC', 'SQL Server'],
  },
] as const

export const certifications = [
  { name: 'Java Spring Framework, Spring Boot & Spring AI', issuer: 'Udemy', year: '2025' },
  { name: '.NET Core MVC — The Complete Guide', issuer: 'Udemy', year: '2026' },
  { name: 'C# Classes, Interfaces & OOP', issuer: 'Udemy', year: '2025' },
  { name: 'Azure Serverless Functions & Logic Apps', issuer: 'Udemy', year: '2025' },
  { name: 'Microsoft Certified: Azure Fundamentals', issuer: 'Microsoft', year: '' },
  { name: 'Data Structures & Algorithms with Java', issuer: 'Coding Ninjas', year: '2022' },
] as const

export const education = [
  {
    school: 'Shri Ramswaroop Memorial College of Engineering & Management, AKTU',
    detail: 'B.Tech, Computer Science & Engineering',
    period: '2020 — 2024',
    score: 'CGPA 8.3',
  },
  {
    school: "St. Paul's College",
    detail: 'Intermediate — PCM + Computer Science',
    period: '2019 — 2020',
    score: '91%',
  },
]

export const sections = [
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'studio', label: 'Studio' },
  { id: 'contact', label: 'Contact' },
] as const
