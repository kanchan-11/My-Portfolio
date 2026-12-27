import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { initDb } from './db.ts'
import { seedDatabase } from './seed.ts'
import { apiRouter } from './api.ts'

const app = express()
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3137

// Initialize and auto-seed database
initDb()
seedDatabase(false)

// Middlewares
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Serve uploaded files
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads')
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}
app.use('/uploads', express.static(UPLOADS_DIR))

// Mount API
app.use('/api', apiRouter)

// Direct SEO crawler endpoints
app.get('/sitemap.xml', (_req, res) => {
  const sitemapDist = path.resolve(process.cwd(), 'dist', 'sitemap.xml')
  const sitemapPublic = path.resolve(process.cwd(), 'public', 'sitemap.xml')
  const fileToServe = fs.existsSync(sitemapDist) ? sitemapDist : sitemapPublic
  res.type('application/xml').sendFile(fileToServe)
})

app.get('/robots.txt', (_req, res) => {
  const robotsDist = path.resolve(process.cwd(), 'dist', 'robots.txt')
  const robotsPublic = path.resolve(process.cwd(), 'public', 'robots.txt')
  const fileToServe = fs.existsSync(robotsDist) ? robotsDist : robotsPublic
  res.type('text/plain').sendFile(fileToServe)
})

// In production, serve dist static files if they exist
const DIST_DIR = path.resolve(process.cwd(), 'dist')
if (fs.existsSync(DIST_DIR) && process.env.NODE_ENV === 'production') {
  app.use(express.static(DIST_DIR))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio CMS Server running at http://localhost:${PORT}`)
  console.log(`📦 SQLite database ready (server/data/portfolio.db)`)
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/site-data\n`)
})

server.on('error', (error) => {
  console.error('Portfolio CMS server error:', error)
  process.exitCode = 1
})

process.once('SIGINT', () => server.close())
process.once('SIGTERM', () => server.close())
