import rateLimit from 'express-rate-limit'

/** Generous limit for public, read-only menu browsing. */
export const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
})

/** Tight limit on admin login to blunt brute-force/credential-stuffing. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
})

/** Moderate limit on admin writes — plenty for real usage, tight enough to slow abuse. */
export const adminWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
})
