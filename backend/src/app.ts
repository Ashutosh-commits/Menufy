import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { allowedOrigins } from './config/env.js'
import { publicRouter } from './routes/public.routes.js'
import { adminRouter } from './routes/admin.routes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export const app = express()

app.use(helmet())

// Only the customer app and admin app origins may call this API. A request
// with no Origin header (e.g. curl, server-to-server) is allowed through
// for public GETs but browsers enforce this for everything else.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error('Not allowed by CORS'))
      }
    },
    credentials: false,
  }),
)

app.use(express.json({ limit: '100kb' }))
app.use(morgan('combined'))

app.get('/health', (_req, res) => res.json({ ok: true }))

app.use('/api', publicRouter)
app.use('/api/admin', adminRouter)

app.use(notFoundHandler)
app.use(errorHandler)
