const { body } = require('express-validator')

const register = [
  body('sName').trim().notEmpty().withMessage('Name is required'),
  body('sEmail').isEmail().withMessage('Valid email is required'),
  body('sPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
]

const login = [
  body('sEmail').isEmail().withMessage('Valid email is required'),
  body('sPassword').notEmpty().withMessage('Password is required'),
]

module.exports = { register, login }
