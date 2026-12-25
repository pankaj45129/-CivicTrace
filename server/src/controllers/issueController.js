import { ISSUE_CATEGORIES, Issue } from '../models/Issue.js'

export async function createIssue(req, res) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required. Please sign in to submit an issue.',
      })
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { title, description, category, location } = body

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

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Please fix the highlighted fields and try again.',
        errors,
      })
    }

    // Assign reportedBy, status, and image strictly on the backend
    const issue = await Issue.create({
      title: cleanTitle,
      description: cleanDescription,
      category: cleanCategory,
      location: cleanLocation,
      image: null,
      reportedBy: req.user.id,
      status: 'OPEN',
    })

    return res.status(201).json({
      message: 'Issue reported successfully.',
      issue: {
        id: issue._id,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        location: issue.location,
        image: issue.image,
        reportedBy: issue.reportedBy,
        status: issue.status,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
      },
    })
  } catch (error) {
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
