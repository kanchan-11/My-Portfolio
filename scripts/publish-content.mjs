import fs from 'node:fs/promises'
import path from 'node:path'

const apiUrl = process.env.PORTFOLIO_API_URL || 'http://localhost:3137/api/site-data'
const outputPath = path.resolve(process.cwd(), 'src', 'content', 'site-data.json')

const response = await fetch(apiUrl)
if (!response.ok) {
  throw new Error(`Could not fetch public site data from ${apiUrl}: ${response.status} ${response.statusText}`)
}

const siteData = await response.json()
await fs.mkdir(path.dirname(outputPath), { recursive: true })
await fs.writeFile(outputPath, `${JSON.stringify(siteData, null, 2)}\n`, 'utf8')

console.log(`Published public site content to ${path.relative(process.cwd(), outputPath)}`)
