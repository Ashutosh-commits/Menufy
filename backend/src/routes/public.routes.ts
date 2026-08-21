import { Router } from 'express'
import { publicReadLimiter } from '../middleware/rateLimiters.js'
import * as publicController from '../controllers/public.controller.js'

export const publicRouter = Router()

publicRouter.use(publicReadLimiter)
publicRouter.get('/menu', publicController.getMenu)
publicRouter.get('/menu/version', publicController.getVersion)
