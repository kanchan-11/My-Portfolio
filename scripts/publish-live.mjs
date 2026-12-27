import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'

const publicSnapshot = 'src/content/site-data.json'
const commitMessage = process.env.PUBLISH_COMMIT_MESSAGE || 'content: publish portfolio update'
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const nodeCommand = process.execPath

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' })
  if (result.status !== 0) {
    process.exit(result.status || 1)
  }
}

function gitOutput(args) {
  const result = spawnSync('git', args, { encoding: 'utf8', shell: process.platform === 'win32' })
  if (result.status !== 0) {
    process.stderr.write(result.stderr || '')
    process.exit(result.status || 1)
  }
  return result.stdout
}

async function startCmsIfNeeded() {
  try {
    const response = await fetch('http://localhost:3001/api/site-data', { signal: AbortSignal.timeout(1000) })
    if (response.ok) return null
  } catch {
    // The local CMS is not running yet; start it below.
  }

  console.log('Starting the local CMS server for publishing...')
  const server = spawn(npmCommand, ['run', 'server'], {
    stdio: 'ignore',
    windowsHide: true,
    shell: process.platform === 'win32',
  })

  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch('http://localhost:3001/api/site-data', { signal: AbortSignal.timeout(1000) })
      if (response.ok) return server
    } catch {
      await wait(500)
    }
  }

  server.kill()
  throw new Error('The local CMS server did not become ready on http://localhost:3001')
}

const temporaryServer = await startCmsIfNeeded()
try {
  console.log('Exporting public content from the local CMS...')
  run(nodeCommand, ['scripts/publish-content.mjs'])

  const changedFiles = gitOutput(['status', '--porcelain'])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.slice(2).trimStart().split(' -> ').pop())

  const unrelatedFiles = changedFiles.filter((file) => file !== publicSnapshot)
  if (unrelatedFiles.length > 0) {
    console.error('\nPublish stopped: unrelated working-tree changes were found:')
    unrelatedFiles.forEach((file) => console.error(`- ${file}`))
    console.error(`\nCommit or stash those changes, then run npm run publish-live again.`)
    process.exit(1)
  }

  if (!changedFiles.includes(publicSnapshot)) {
    console.log('No public content changes found. Nothing to publish.')
    process.exit(0)
  }

  console.log('Validating the production build...')
  run(nodeCommand, ['node_modules/typescript/bin/tsc', '-b'])
  run(nodeCommand, ['node_modules/vite/bin/vite.js', 'build'])
  run('git', ['add', '--', publicSnapshot])
  run('git', ['diff', '--cached', '--check'])
  run('git', ['commit', '-m', commitMessage])
  run('git', ['push'])

  console.log('\nPublished successfully. GitHub Actions will deploy the updated static site.')
} finally {
  if (temporaryServer) temporaryServer.kill()
}
