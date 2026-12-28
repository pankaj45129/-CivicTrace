import mongoose from 'mongoose'

export const ISSUE_CATEGORIES = [
  'Roads & Potholes',
  'Street Lighting',
  'Water & Drainage',
  'Garbage & Sanitation',
  'Parks & Public Spaces',
  'Other',
]

export const ISSUE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Issue title is required.'],
      trim: true,
      minlength: [5, 'Issue title must be at least 5 characters.'],
      maxlength: [120, 'Issue title must be 120 characters or fewer.'],
    },
    description: {
      type: String,
      required: [true, 'Issue description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters.'],
      maxlength: [2000, 'Description must be 2000 characters or fewer.'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category.'],
      enum: {
        values: ISSUE_CATEGORIES,
        message: 'Please select a valid issue category.',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
      trim: true,
      minlength: [3, 'Location must be at least 3 characters.'],
      maxlength: [200, 'Location must be 200 characters or fewer.'],
    },
    imageUrl: {
      type: String,
      default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Authenticated reporter is required.'],
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'OPEN',
    },
  },
  {
    timestamps: true,
  },
)

export const Issue = mongoose.model('Issue', issueSchema)
