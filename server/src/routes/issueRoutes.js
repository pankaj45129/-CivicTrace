import { Router } from 'express'
import { createIssue } from '../controllers/issueController.js'
import { requireAuth } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/', requireAuth, createIssue)

export default router
