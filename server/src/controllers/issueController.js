import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from '../config/cloudinary.js'
import { detectImageTypeFromBuffer } from '../middleware/uploadMiddleware.js'
import { ISSUE_CATEGORIES, Issue } from '../models/Issue.js'

function isEmptyCoordinate(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
}

function parseFiniteCoordinate(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function parseAndValidateCoordinates(latitudeRaw, longitudeRaw) {
  const latEmpty = isEmptyCoordinate(latitudeRaw)
  const lngEmpty = isEmptyCoordinate(longitudeRaw)

  if (latEmpty && lngEmpty) {
    return { geoPoint: undefined, error: null }
  }

  if (latEmpty || lngEmpty) {
    return {
      geoPoint: undefined,
      error: 'Both latitude and longitude are required when selecting a map location.',
    }
  }

  const lat = parseFiniteCoordinate(latitudeRaw)
  const lng = parseFiniteCoordinate(longitudeRaw)

  if (lat === null || lng === null) {
    return {
      geoPoint: undefined,
      error: 'Latitude and longitude must be valid numbers.',
    }
  }

  if (lat < -90 || lat > 90) {
    return {
      geoPoint: undefined,
      error: 'Latitude must be between -90 and 90.',
    }
  }

  if (lng < -180 || lng > 180) {
    return {
      geoPoint: undefined,
      error: 'Longitude must be between -180 and 180.',
    }
  }

  return {
    geoPoint: {
      type: 'Point',
      // MongoDB GeoJSON requires [longitude, latitude] order
      coordinates: [lng, lat],
    },
    error: null,
  }
}

export async function createIssue(req, res) {
  let uploadedImage = null

  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required. Please sign in to submit an issue.',
      })
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { title, description, category, location, latitude, longitude } = body

    const errors = {}

    // Validate title
    const cleanTitle = typeof title === 'string' ? title.trim() : ''
    if (!cleanTitle) {
      errors.title = 'Please enter a short title for the issue.'
    } else if (cleanTitle.length < 5) {
      errors.title = 'Issue title must be at least 5 characters.'
    } else if (cleanTitle.length > 120) {
      errors.title = 'Issue title must be 120 characters or fewer.'
    }

    // Validate category
    const cleanCategory = typeof category === 'string' ? category.trim() : ''
    if (!cleanCategory) {
      errors.category = 'Please select a category.'
    } else if (!ISSUE_CATEGORIES.includes(cleanCategory)) {
      errors.category = 'Please select a valid issue category.'
    }

    // Validate description
    const cleanDescription = typeof description === 'string' ? description.trim() : ''
    if (!cleanDescription) {
      errors.description = 'Please describe the issue.'
    } else if (cleanDescription.length < 10) {
      errors.description = 'Description must be at least 10 characters.'
    } else if (cleanDescription.length > 2000) {
      errors.description = 'Description must be 2000 characters or fewer.'
    }

    // Validate location
    const cleanLocation = typeof location === 'string' ? location.trim() : ''
    if (!cleanLocation) {
      errors.location = 'Please enter the issue location.'
    } else if (cleanLocation.length < 3) {
      errors.location = 'Location must be at least 3 characters.'
    } else if (cleanLocation.length > 200) {
      errors.location = 'Location must be 200 characters or fewer.'
    }

    // Validate optional latitude & longitude (accepts FormData strings or JSON numbers)
    const { geoPoint, error: coordinateError } = parseAndValidateCoordinates(latitude, longitude)
    if (coordinateError) {
      errors.coordinates = coordinateError
    }

    // Validate actual image file content (magic bytes) if an image was attached
    if (req.file) {
      const detectedType = detectImageTypeFromBuffer(req.file.buffer)
      if (!detectedType) {
        errors.image = 'Uploaded file is not a valid JPEG, PNG, or WebP image.'
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      })
    }

    // Upload optional image to Cloudinary only after validations pass
    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          message:
            'Image upload is not configured on the server yet. Submit without an image or add Cloudinary credentials to server/.env.',
          errors: {
            image: 'Image upload service is not configured yet.',
          },
        })
      }

      try {
        uploadedImage = await uploadImageToCloudinary(req.file.buffer)
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError)
        return res.status(502).json({
          message: 'Failed to upload the image. Please try again or submit without an image.',
          errors: {
            image: 'Could not upload image to storage.',
          },
        })
      }
    }

    // Assign reportedBy and status strictly on the backend
    const issueData = {
      title: cleanTitle,
      description: cleanDescription,
      category: cleanCategory,
      location: cleanLocation,
      imageUrl: uploadedImage?.url || null,
      imagePublicId: uploadedImage?.publicId || null,
      reportedBy: req.user.id,
      status: 'OPEN',
    }

    if (geoPoint) {
      issueData.coordinates = geoPoint
    }

    const issue = await Issue.create(issueData)

    return res.status(201).json({
      message: 'Issue reported successfully.',
      issue: {
        id: issue._id,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        location: issue.location,
        coordinates: issue.coordinates
          ? {
              type: issue.coordinates.type,
              coordinates: issue.coordinates.coordinates,
            }
          : null,
        imageUrl: issue.imageUrl,
        imagePublicId: issue.imagePublicId,
        reportedBy: issue.reportedBy,
        status: issue.status,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
      },
    })
  } catch (error) {
    // Clean up newly uploaded Cloudinary image if saving to MongoDB failed
    if (uploadedImage?.publicId) {
      try {
        await deleteImageFromCloudinary(uploadedImage.publicId)
      } catch (cleanupError) {
        console.error('Cloudinary cleanup error after DB failure:', cleanupError)
      }
    }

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

    if (error?.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid data format in issue submission.',
      })
    }

    console.error('Create issue error:', error)
    return res.status(500).json({
      message: 'Server error while submitting your issue. Please try again later.',
    })
  }
}
