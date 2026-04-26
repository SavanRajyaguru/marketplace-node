module.exports = (app) => {
  app.use('/api', require('../models-routes-services/users/routes'))
  app.use('/api', require('../models-routes-services/listings/routes'))
  app.use('/api', require('../models-routes-services/bids/routes'))

  app.use((req, res) => res.status(404).json({ status: 0, message: 'Route not found' }))
}
