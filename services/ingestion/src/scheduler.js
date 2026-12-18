import cron from 'node-cron'
import { runSync } from './sync.js'

export function startScheduler(cronExpression = process.env.SYNC_CRON_INTERVAL ?? '0 */6 * * *') {
  cron.schedule(cronExpression, () => {
    runSync().catch((error) => console.error('Scheduled sync failed:', error.message))
  })
  console.log(`Ingestion scheduler started (${cronExpression})`)
}
