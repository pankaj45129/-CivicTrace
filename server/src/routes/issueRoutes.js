import { Router } from 'express'
import { createIssue } from '../controllers/issueController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { handleIssueImageUpload } from '../middleware/uploadMiddleware.js'

const router = Router()

router.post('/', requireAuth, handleIssueImageUpload, createIssue)

export default router
