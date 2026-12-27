import { spawn } from 'node:child_process'

const server = spawn(process.execPath, ['--experimental-strip-types', 'server/index.ts'], {
  stdio: 'inherit',
  windowsHide: true,
})

let shuttingDown = false

const shutdown = (signal) => {
  shuttingDown = true
  if (!server.killed) server.kill(signal)
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))

server.once('exit', (code, signal) => {
  if (shuttingDown) process.exit(0)
  if (signal) process.kill(process.pid, signal)
  else process.exit(code ?? 1)
})
