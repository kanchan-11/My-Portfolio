import { spawnSync } from 'node:child_process'

const publicSnapshot = 'src/content/site-data.json'
const commitMessage = process.env.PUBLISH_COMMIT_MESSAGE || 'content: publish portfolio update'
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' })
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

console.log('Exporting public content from the local CMS...')
run(npmCommand, ['run', 'publish-content'])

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
run(npmCommand, ['run', 'build'])
run('git', ['add', '--', publicSnapshot])
run('git', ['diff', '--cached', '--check'])
run('git', ['commit', '-m', commitMessage])
run('git', ['push'])

console.log('\nPublished successfully. GitHub Actions will deploy the updated static site.')
