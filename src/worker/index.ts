import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../payload.config'
import { runWorkerOnce } from './process'

const once = process.argv.includes('--once')
const pollMs = Math.max(1000, Number.parseInt(process.env.WORKER_POLL_MS || '5000', 10))

const payload = await getPayload({ config })
let stopping = false
let timer: ReturnType<typeof setTimeout> | null = null

async function tick() {
  if (stopping) return
  try {
    const summary = await runWorkerOnce(payload)
    if (
      summary.notificationsProcessed > 0 ||
      summary.webhooksProcessed > 0
    ) {
      payload.logger.info(summary, 'Worker tick')
    }
  } catch (error) {
    payload.logger.error({ err: error }, 'Worker tick failed')
  } finally {
    if (!stopping && !once) {
      timer = setTimeout(tick, pollMs)
    }
  }
}

function shutdown(signal: string) {
  if (stopping) return
  stopping = true
  if (timer) clearTimeout(timer)
  payload.logger.info({ signal }, 'Worker shutting down')
  setTimeout(() => process.exit(0), 100)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

payload.logger.info({ once, pollMs }, 'Worker started')
await tick()
if (once) {
  await payload.destroy()
  process.exit(0)
}
