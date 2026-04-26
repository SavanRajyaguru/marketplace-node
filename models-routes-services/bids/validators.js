const { body } = require('express-validator')

const place = [
  body('nAmount').isFloat({ gt: 0 }).withMessage('Bid amount must be a positive number'),
]

module.exports = { place }
