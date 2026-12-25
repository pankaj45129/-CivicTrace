import bcrypt from 'bcrypt'
import { User } from '../models/User.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SALT_ROUNDS = 10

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
