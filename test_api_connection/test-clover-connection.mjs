// Verifies CLOVER_API_TOKEN / CLOVER_MERCHANT_ID / CLOVER_API_BASE in .env can reach the
// real Clover API. Does not touch PostgreSQL — see services/ingestion for the full sync.
//
// Run from the project root:
//   node --env-file=.env test_api_connection/test-clover-connection.mjs

import { createCloverClient } from '../services/ingestion/src/clover/client.js'

const required = ['CLOVER_API_BASE', 'CLOVER_API_TOKEN', 'CLOVER_MERCHANT_ID']
const missing = required.filter((key) => !process.env[key] || process.env[key].startsWith('your_'))

if (missing.length > 0) {
  console.error(`Missing or still-placeholder values in .env: ${missing.join(', ')}`)
  process.exit(1)
}

try {
  const client = createCloverClient()
  const page = await client.ping()
  const sample = page.elements?.[0]

  console.log('Connected to Clover successfully.')
  console.log(`Merchant ID: ${process.env.CLOVER_MERCHANT_ID}`)
  console.log(sample ? `Sample item: ${sample.name} (${sample.id})` : 'Merchant has no items yet.')
  process.exit(0)
} catch (error) {
  console.error('Clover connection failed:', error.message)
  process.exit(1)
}
