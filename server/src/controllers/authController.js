import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SALT_ROUNDS = 10
const ONE_DAY_MS = 24 * 60 * 60 * 1000
const SEVEN_DAYS_MS = 7 * ONE_DAY_MS

export async function registerUser(req, res) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { name, email, password } = body

    const errors = {}

    // Validate name
    const cleanName = typeof name === 'string' ? name.trim() : ''
    if (!cleanName) {
      errors.name = 'Please enter your full name.'
    } else if (cleanName.length < 2) {
      errors.name = 'Full name must be at least 2 characters.'
    } else if (cleanName.length > 100) {
      errors.name = 'Full name must be 100 characters or fewer.'
    }

    // Validate and normalize email
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!cleanEmail) {
      errors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    // Validate password (do not trim password so intentional spaces stay intact)
    if (typeof password !== 'string' || !password.trim()) {
      errors.password = 'Please create a password.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    } else if (Buffer.byteLength(password, 'utf8') > 72) {
      errors.password = 'Password must be 72 bytes or fewer.'
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      })
    }

    // Check if email is already registered
    const existingUser = await User.findOne({ email: cleanEmail }).lean()
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: {
          email: 'An account with this email already exists.',
        },
      })
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

    // Always force role to "citizen" for public registration
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: 'citizen',
    })

    return res.status(201).json({
      message: 'Account created successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error) {
    // Handle duplicate email race condition from MongoDB unique index
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: {
          email: 'An account with this email already exists.',
        },
      })
    }

    // Handle Mongoose validation errors
    if (error?.name === 'ValidationError') {
      const errors = {}
      for (const [field, detail] of Object.entries(error.errors)) {
        errors[field] = detail.message
      }
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      })
    }

    console.error('Registration error:', error)
    return res.status(500).json({
      message: 'Server error while creating account. Please try again later.',
    })
  }
}

export async function loginUser(req, res) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { email, password, rememberMe } = body

    const errors = {}

    // Validate and normalize email consistently with registration
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!cleanEmail) {
      errors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    // Validate password presence (do not enforce registration strength rules on login)
    if (typeof password !== 'string' || !password.trim()) {
      errors.password = 'Please enter your password.'
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      })
    }

    // Explicitly select password because User schema sets select: false
    const user = await User.findOne({ email: cleanEmail }).select('+password')
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    // Compare entered password against the stored bcrypt hash
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      console.error('Login error: JWT_SECRET is missing in server/.env')
      return res.status(500).json({
        message: 'Server authentication configuration error. Please try again later.',
      })
    }

    const isRemembered = rememberMe === true
    const token = jwt.sign(
      {
        sub: user._id.toString(),
        role: user.role,
      },
      jwtSecret,
      {
        expiresIn: isRemembered ? '7d' : '1d',
      },
    )

    const isProduction = process.env.NODE_ENV === 'production'
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: isRemembered ? SEVEN_DAYS_MS : ONE_DAY_MS,
    })

    return res.status(200).json({
      message: 'Login successful.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({
      message: 'Server error while signing in. Please try again later.',
    })
  }
}

export function getCurrentUser(req, res) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required. Please sign in to continue.',
    })
  }

  return res.status(200).json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  })
}
