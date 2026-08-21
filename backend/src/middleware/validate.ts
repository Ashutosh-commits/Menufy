import type { NextFunction, Request, Response } from 'express'
import type { ZodSchema } from 'zod'
import { AppError } from '../utils/AppError.js'

export const validateBody = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    const message = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ')
    throw new AppError(400, `Invalid request body — ${message}`)
  }
  // Replace body with the parsed (and thus stripped/coerced) data so
  // controllers only ever see validated, well-typed fields.
  req.body = result.data
  next()
}

export const validateParams = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.params)
  if (!result.success) {
    const message = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ')
    throw new AppError(400, `Invalid request params — ${message}`)
  }
  req.params = result.data as typeof req.params
  next()
}
