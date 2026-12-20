import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import scoreRoutes from './routes/score.js'

const app = express()

// Standard security headers.
app.use(helmet())

// 60 requests per minute for each visitor, to stop the endpoint being abused.
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a minute and try again.' },
  }),
)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/score', scoreRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

// Plain error messages. Details stay in the server log, not in the reply.
// The four parameters are what tell Express this is an error handler.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'The photo is larger than 10 MB.' })
  }
  if (error.name === 'MulterError') {
    return res.status(400).json({ error: 'The upload could not be read.' })
  }
  console.error(error.message)
  res.status(500).json({ error: 'Something went wrong.' })
})

export default app