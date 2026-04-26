const express = require('express')

module.exports = (app) => {
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  app.get('/health', (req, res) => res.json({ status: 1, message: 'Server is running' }))
}
