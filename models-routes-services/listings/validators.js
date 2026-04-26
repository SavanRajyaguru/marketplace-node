const { body } = require('express-validator')

const create = [
  body('sTitle').trim().notEmpty().withMessage('Title is required'),
  body('sDescription').trim().notEmpty().withMessage('Description is required'),
  body('nStartingPrice').isFloat({ gt: 0 }).withMessage('Starting price must be a positive number'),
  body('dEndsAt').isISO8601().toDate().withMessage('Valid end date is required')
    .custom((val) => {
      if (new Date(val) <= new Date()) throw new Error('End date must be in the future')
      return true
    }),
]

const update = [
  body('sTitle').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('sDescription').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('eStatus').optional().isIn(['active', 'closed']).withMessage('Invalid status'),
]

module.exports = { create, update }
