import { config } from 'dotenv'
import { startScheduler } from './scheduler.js'
import { runSync } from './sync.js'

config({ path: new URL('../../../.env', import.meta.url) })

const runOnce = process.argv.includes('--once')

if (runOnce) {
  runSync()
    .then(({ itemsProcessed }) => {
      console.log(`Sync complete: ${itemsProcessed} stock snapshots recorded`)
      process.exit(0)
    })
    .catch((error) => {
      console.error('Sync failed:', error.message)
      process.exit(1)
    })
} else {
  startScheduler()
  runSync().catch((error) => console.error('Initial sync failed:', error.message))
}
