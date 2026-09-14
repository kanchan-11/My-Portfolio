import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { initDb } from './db.js'
import { seedDatabase } from './seed.js'
import { apiRouter } from './api.js'

const app = express()
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001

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

// In production, serve dist static files if they exist
const DIST_DIR = path.resolve(process.cwd(), 'dist')
if (fs.existsSync(DIST_DIR) && process.env.NODE_ENV === 'production') {
  app.use(express.static(DIST_DIR))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio CMS Server running at http://localhost:${PORT}`)
  console.log(`📦 SQLite database ready (server/data/portfolio.db)`)
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/site-data\n`)
})
