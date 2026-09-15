import bcrypt from 'bcryptjs'
import { db, initDb } from './db.js'

export function seedDatabase(force = false) {
  initDb()

  const existingProfile = db.prepare('SELECT id FROM profile WHERE id = 1').get()
  if (existingProfile && !force) {
    return
  }

  // Clear tables if force reset
  if (force) {
    db.exec(`
      DELETE FROM header_settings;
      DELETE FROM nav_links;
      DELETE FROM profile;
      DELETE FROM experiences;
      DELETE FROM projects;
      DELETE FROM skill_groups;
      DELETE FROM certifications;
      DELETE FROM education;
      DELETE FROM studio_section;
      DELETE FROM contact_section;
      DELETE FROM social_links;
      DELETE FROM footer_settings;
      DELETE FROM admin_users;
    `)
  }

  // 1. Header
  db.prepare(`
    INSERT OR REPLACE INTO header_settings (id, brand_first, brand_last, cta_label, cta_href, show_cta)
    VALUES (1, 'Kanchan', 'Agrawal', 'Draw', '#/draw', 1)
  `).run()

  // 2. Nav links
  const navLinks = [
    { id: 'nav-0', label: 'Home', href: '#/', order_index: 0 },
    { id: 'nav-1', label: 'Work', href: '#/work', order_index: 1 },
    { id: 'nav-2', label: 'Projects', href: '#/projects', order_index: 2 },
    { id: 'nav-3', label: 'Skills', href: '#/skills', order_index: 3 },
    { id: 'nav-4', label: 'Studio', href: '#/studio', order_index: 4 },
    { id: 'nav-5', label: 'Contact', href: '#/contact', order_index: 5 },
  ]
  const insertNav = db.prepare('INSERT OR REPLACE INTO nav_links (id, label, href, order_index) VALUES (?, ?, ?, ?)')
  for (const link of navLinks) {
    insertNav.run(link.id, link.label, link.href, link.order_index)
  }

  // 3. Profile
  db.prepare(`
    INSERT OR REPLACE INTO profile (
      id, name, role, location, email, phone, site, resume, tagline, intro,
      hero_cta1_label, hero_cta1_href, hero_cta2_label, hero_cta2_href
    ) VALUES (
      1,
      'Kanchan Agrawal',
      'Backend & Cloud Engineer',
      'Lucknow, Uttar Pradesh, India',
      'agarwallkanchan29@gmail.com',
      '+91 63869 36152',
      'https://me.kanchan.online',
      '/Kanchan-Agarwal-Resume.pdf',
      'I build the parts nobody sees — the APIs, the pipelines, the workflows that quietly move data at 3am.',
      'Two years of shipping cloud-integrated services at Adrosonic: Java and Spring Boot on one side, Azure Logic Apps and Function Apps on the other, held together by YAML pipelines I have opinions about. Off the clock I draw mandalas — hundreds of tiny repeated strokes that only look like a whole when you step back. It is the same instinct that makes me enjoy backend work.',
      'Explore Work',
      '#/work',
      'Download résumé',
      '/Kanchan-Agarwal-Resume.pdf'
    )
  `).run()

  // 4. Experiences
  const experiences = [
    {
      id: 'exp-1',
      company: 'Adrosonic IT Consultancy',
      role: 'Software Engineer — Backend & Cloud',
      period: 'Jul 2024 — Present',
      place: 'Lucknow',
      points: JSON.stringify([
        'Design Azure Logic App and Function App integration workflows that move data between platforms, with transformation mapping and orchestrators keeping the flow accurate.',
        'Build and maintain RESTful services in Java Spring Boot on a clean layered architecture, plus backend modules in C# / ASP.NET MVC with Entity Framework.',
        'Ship responsive, multilingual sites across 4 WordPress instances — custom plugins and reusable templates that let non-technical teams run content without a developer.',
        'Own the CI/CD: YAML pipelines on Azure DevOps for build, test and deploy across environments, with Bicep provisioning the infrastructure as version-controlled code.',
      ]),
      order_index: 0,
    },
    {
      id: 'exp-2',
      company: 'EshieldIT',
      role: 'Web Development Analyst',
      period: 'Apr 2023 — Nov 2023',
      place: 'Remote',
      points: JSON.stringify([
        'Owned end-to-end SEO for a client WordPress site — technical and on-page audits with SEMrush, Ahrefs and Google Search Console.',
        'Ran keyword research that set content strategy, then implemented the on-page fixes the audits surfaced.',
      ]),
      order_index: 1,
    },
    {
      id: 'exp-3',
      company: 'Coding Ninjas',
      role: 'Campus Ambassador',
      period: 'Jan 2022 — Aug 2022',
      place: 'Lucknow',
      points: JSON.stringify([
        'Ran campus programmes and study groups around DSA for fellow students.',
      ]),
      order_index: 2,
    },
  ]
  const insertExp = db.prepare(`
    INSERT OR REPLACE INTO experiences (id, company, role, period, place, points, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  for (const exp of experiences) {
    insertExp.run(exp.id, exp.company, exp.role, exp.period, exp.place, exp.points, exp.order_index)
  }

  // 5. Projects
  const projects = [
    {
      id: 'proj-1',
      name: 'Social Media Platform',
      year: '2023',
      blurb:
        'A full social app: JWT auth and role-based access with Spring Security, a WebSocket messaging module for real-time chat, and a Dockerised deploy driven by YAML pipelines.',
      stack: JSON.stringify(['Java', 'Spring Boot', 'React', 'MySQL', 'WebSockets', 'Docker', 'Azure']),
      live_url: '',
      github_url: 'https://github.com/',
      order_index: 0,
    },
    {
      id: 'proj-2',
      name: 'Breast Cancer Detection',
      year: '2024',
      blurb:
        'Spring Boot REST APIs wrapping a Python logistic-regression model, so a clinician-facing React frontend can request predictions without touching the ML layer.',
      stack: JSON.stringify(['Java', 'Spring Boot', 'React', 'Python', 'MySQL']),
      live_url: '',
      github_url: 'https://github.com/',
      order_index: 1,
    },
    {
      id: 'proj-3',
      name: 'E-Commerce Platform',
      year: '2026',
      blurb:
        'Product management, cart and checkout built end to end on ASP.NET MVC over SQL Server — the whole order lifecycle, not just the happy path.',
      stack: JSON.stringify(['C#', '.NET', 'ASP.NET MVC', 'SQL Server']),
      live_url: '',
      github_url: 'https://github.com/',
      order_index: 2,
    },
  ]
  const insertProj = db.prepare(`
    INSERT OR REPLACE INTO projects (id, name, year, blurb, stack, live_url, github_url, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const proj of projects) {
    insertProj.run(
      proj.id,
      proj.name,
      proj.year,
      proj.blurb,
      proj.stack,
      proj.live_url,
      proj.github_url,
      proj.order_index,
    )
  }

  // 6. Skill groups
  const skillGroups = [
    {
      id: 'sg-1',
      title: 'Languages',
      items: JSON.stringify(['Java', 'C#', 'JavaScript', 'SQL', 'Python', 'PHP', 'HTML', 'CSS']),
      order_index: 0,
    },
    {
      id: 'sg-2',
      title: 'Frameworks',
      items: JSON.stringify([
        'Spring Boot',
        'Spring MVC',
        'Spring Security',
        'Spring Data JPA',
        'REST APIs',
        'ASP.NET MVC / Core',
        'Entity Framework',
        'React',
      ]),
      order_index: 1,
    },
    {
      id: 'sg-3',
      title: 'Cloud & DevOps',
      items: JSON.stringify([
        'Azure Logic Apps',
        'Azure Function Apps',
        'App Service',
        'Blob Storage',
        'Bicep (IaC)',
        'Docker',
        'Azure DevOps',
        'CI/CD (YAML)',
        'Git',
      ]),
      order_index: 2,
    },
    {
      id: 'sg-4',
      title: 'Foundations',
      items: JSON.stringify([
        'OOP',
        'Data Structures & Algorithms',
        'Microservices',
        'Layered Architecture',
        'RESTful Design',
        'Agile / Scrum',
        'MySQL',
        'SQL Server',
      ]),
      order_index: 3,
    },
  ]
  const insertSg = db.prepare(`
    INSERT OR REPLACE INTO skill_groups (id, title, items, order_index)
    VALUES (?, ?, ?, ?)
  `)
  for (const sg of skillGroups) {
    insertSg.run(sg.id, sg.title, sg.items, sg.order_index)
  }

  // 7. Certifications
  const certs = [
    { id: 'cert-1', name: 'Java Spring Framework, Spring Boot & Spring AI', issuer: 'Udemy', year: '2025', url: '', order_index: 0 },
    { id: 'cert-2', name: '.NET Core MVC — The Complete Guide', issuer: 'Udemy', year: '2026', url: '', order_index: 1 },
    { id: 'cert-3', name: 'C# Classes, Interfaces & OOP', issuer: 'Udemy', year: '2025', url: '', order_index: 2 },
    { id: 'cert-4', name: 'Azure Serverless Functions & Logic Apps', issuer: 'Udemy', year: '2025', url: '', order_index: 3 },
    { id: 'cert-5', name: 'Microsoft Certified: Azure Fundamentals', issuer: 'Microsoft', year: '', url: '', order_index: 4 },
    { id: 'cert-6', name: 'Data Structures & Algorithms with Java', issuer: 'Coding Ninjas', year: '2022', url: '', order_index: 5 },
  ]
  const insertCert = db.prepare(`
    INSERT OR REPLACE INTO certifications (id, name, issuer, year, url, order_index)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  for (const c of certs) {
    insertCert.run(c.id, c.name, c.issuer, c.year, c.url, c.order_index)
  }

  // 8. Education
  const education = [
    {
      id: 'edu-1',
      school: 'Shri Ramswaroop Memorial College of Engineering & Management, AKTU',
      detail: 'B.Tech, Computer Science & Engineering',
      period: '2020 — 2024',
      score: 'CGPA 8.3',
      order_index: 0,
    },
    {
      id: 'edu-2',
      school: "St. Paul's College",
      detail: 'Intermediate — PCM + Computer Science',
      period: '2019 — 2020',
      score: '91%',
      order_index: 1,
    },
  ]
  const insertEdu = db.prepare(`
    INSERT OR REPLACE INTO education (id, school, detail, period, score, order_index)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  for (const e of education) {
    insertEdu.run(e.id, e.school, e.detail, e.period, e.score, e.order_index)
  }

  // 9. Studio
  db.prepare(`
    INSERT OR REPLACE INTO studio_section (
      id, eyebrow, title, photo_url, photo_alt, photo_caption, paragraphs
    ) VALUES (
      1,
      '04 — Studio',
      'The other thing I do with a fine tip',
      '/mandala-art2.png',
      'A hand-drawn mandala in black ink with red centres, filling a sketchbook page, with beaded strands hanging from the lower rim.',
      'Sketchbook · ink on paper',
      ?
    )
  `).run(
    JSON.stringify([
      'A mandala is thousands of small marks that have to agree with each other. No single stroke is interesting. Skip one and the ring is wrong four hours later, and you cannot undo ink.',
      'That is roughly the job description for backend work. Nobody opens an app to admire a service layer. They notice the one place the data went missing. So I build the same way I draw — outside in, one ring finished before the next is started, patient about the parts that will never be looked at.',
      'Two years in, that has meant Spring Boot services, Azure Logic App workflows and YAML pipelines I have opinions about — and a sketchbook that keeps filling up anyway.',
    ]),
  )

  // 10. Contact
  db.prepare(`
    INSERT OR REPLACE INTO contact_section (
      id, eyebrow, heading_prefix, heading_highlight, email, phone
    ) VALUES (
      1,
      '05 — Contact',
      'Open to backend and full-stack roles.',
      'Say hello.',
      'agarwallkanchan29@gmail.com',
      '+91 63869 36152'
    )
  `).run()

  // 11. Social links
  const socialLinks = [
    { id: 'soc-1', label: 'GitHub', href: 'https://github.com/', order_index: 0 },
    { id: 'soc-2', label: 'LinkedIn', href: 'https://www.linkedin.com/in/kanchan-agarwal29', order_index: 1 },
    { id: 'soc-3', label: 'LeetCode', href: 'https://leetcode.com/', order_index: 2 },
    { id: 'soc-4', label: 'Email', href: 'mailto:agarwallkanchan29@gmail.com', order_index: 3 },
  ]
  const insertSoc = db.prepare(`
    INSERT OR REPLACE INTO social_links (id, label, href, order_index)
    VALUES (?, ?, ?, ?)
  `)
  for (const s of socialLinks) {
    insertSoc.run(s.id, s.label, s.href, s.order_index)
  }

  // 12. Footer
  db.prepare(`
    INSERT OR REPLACE INTO footer_settings (id, copyright, location)
    VALUES (1, '© {year} Kanchan Agrawal', 'Lucknow, Uttar Pradesh, India')
  `).run()

  // 13. Admin user (default admin / admin123)
  const salt = bcrypt.genSaltSync(10)
  const hash = bcrypt.hashSync('admin123', salt)
  db.prepare(`
    INSERT OR REPLACE INTO admin_users (id, username, password_hash, created_at)
    VALUES ('admin-1', 'admin', ?, ?)
  `).run(hash, new Date().toISOString())

  console.log('Database seeded successfully!')
}
