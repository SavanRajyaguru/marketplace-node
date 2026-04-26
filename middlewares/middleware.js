const jwt = require('jsonwebtoken')
const { validationResult } = require('express-validator')
const config = require('../config')

const isUserAuthenticated = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ status: 0, message: 'Unauthorized: missing token' })
  }

  const token = header.slice(7)
  try {
    req.user = jwt.verify(token, config.JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ status: 0, message: 'Unauthorized: invalid or expired token' })
  }
}

const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ status: 0, message: errors.array()[0].msg })
  }
  next()
}

module.exports = { isUserAuthenticated, validate }
