import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { User } from '../models/User.js'

function getTokenFromCookieHeader(cookieHeader) {
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return null
  }

  const cookies = cookieHeader.split(';')
  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf('=')
    if (separatorIndex === -1) continue

    const name = cookie.slice(0, separatorIndex).trim()
    if (name !== 'token') continue

    const rawValue = cookie.slice(separatorIndex + 1).trim()
    try {
      return decodeURIComponent(rawValue)
    } catch {
      return null
    }
  }

  return null
}

export async function requireAuth(req, res, next) {
  try {
    const token = getTokenFromCookieHeader(req.headers.cookie)
    if (!token) {
      return res.status(401).json({
        message: 'Authentication required. Please sign in to continue.',
      })
    }

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      console.error('Auth middleware error: JWT_SECRET is missing in server/.env')
      return res.status(500).json({
        message: 'Server authentication configuration error. Please try again later.',
      })
    }

    const payload = jwt.verify(token, jwtSecret)
    const userId = payload?.sub

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: 'Invalid authentication token. Please sign in again.',
      })
    }

    const user = await User.findById(userId).select('name email role').lean()
    if (!user) {
      return res.status(401).json({
        message: 'User account not found. Please sign in again.',
      })
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    }

    return next()
  } catch (error) {
    if (error?.name === 'TokenExpiredError' || error?.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Your session is invalid or expired. Please sign in again.',
      })
    }

    console.error('Auth middleware error:', error)
    return res.status(500).json({
      message: 'Server error while verifying authentication.',
    })
  }
}
