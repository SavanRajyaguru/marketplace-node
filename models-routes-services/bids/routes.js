const router = require('express').Router()
const { isUserAuthenticated, validate } = require('../../middlewares/middleware')
const validators = require('./validators')
const services = require('./services')

router.post('/listing/:id/bid', isUserAuthenticated, validators.place, validate, services.place.bind(services))
router.get('/listing/:id/bids', services.getForListing.bind(services))
router.get('/bid/my-bids', isUserAuthenticated, services.myBids.bind(services))

module.exports = router
