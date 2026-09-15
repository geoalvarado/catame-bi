import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { router as apiRouter } from './routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')

const app = express()
app.use(cors())
app.use(morgan('dev'))

app.use('/api', apiRouter)

// In production this Express server also serves the built SPA (see CLAUDE.md).
app.use(express.static(distDir))
app.get('/*splat', (req, res, next) => {
  if (req.path.startsWith('/api')) return next()
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next()
  })
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`Dashboard BFF listening on http://localhost:${port}`)
})
