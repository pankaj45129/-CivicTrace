import path from 'node:path'
import multer from 'multer'

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const isMimeAllowed = ALLOWED_MIME_TYPES.has(file.mimetype)
    const isExtAllowed = ALLOWED_EXTENSIONS.has(ext)

    if (!isMimeAllowed || !isExtAllowed) {
      const err = new Error('Only JPEG, PNG, and WebP images are allowed.')
      err.code = 'INVALID_FILE_TYPE'
      callback(err)
      return
    }

    callback(null, true)
  },
})

export function detectImageTypeFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg'
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png'
  }

  // WebP: "RIFF" at 0..3 and "WEBP" at 8..11
  const riff = buffer.subarray(0, 4).toString('ascii')
  const webp = buffer.subarray(8, 12).toString('ascii')
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp'
  }

  return null
}

export function handleIssueImageUpload(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (!error) {
      return next()
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Image file is too large. Maximum allowed size is 5 MB.',
        errors: {
          image: 'Image must be 5 MB or smaller.',
        },
      })
    }

    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        message: 'Unexpected upload field. Only a single "image" file is allowed.',
        errors: {
          image: 'Please upload a single image using the "image" field.',
        },
      })
    }

    if (error.code === 'INVALID_FILE_TYPE') {
      return res.status(400).json({
        message: error.message,
        errors: {
          image: error.message,
        },
      })
    }

    console.error('Upload middleware error:', error)
    return res.status(400).json({
      message: 'Unable to process the uploaded image file.',
      errors: {
        image: 'Unable to process the uploaded image file.',
      },
    })
  })
}
