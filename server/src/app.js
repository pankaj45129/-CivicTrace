import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import authRoutes from './routes/authRoutes.js'
import issueRoutes from './routes/issueRoutes.js'

const app = express()

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., Postman, curl) and configured frontend origins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
        return
      }
      callback(null, false)
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  }),
)

app.use(express.json())

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'CivicTrace API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

// Auth routes
app.use('/api/auth', authRoutes)

// Civic issue routes
app.use('/api/issues', issueRoutes)

// Unknown API route fallback
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found.' })
})

// Error handler (catches invalid JSON and unexpected server errors)
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' })
  }

  console.error('Unhandled server error:', err)
  if (res.headersSent) {
    return next(err)
  }
  return res.status(500).json({ message: 'Internal server error.' })
})

export default app
