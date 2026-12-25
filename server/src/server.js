import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing in server/.env')
    }

    await connectDB()
    app.listen(PORT, () => {
      console.log(`CivicTrace server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
