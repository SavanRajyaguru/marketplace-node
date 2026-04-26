const router = require('express').Router()
const { isUserAuthenticated, validate } = require('../../middlewares/middleware')
const validators = require('./validators')
const services = require('./services')

router.get('/listing/list', services.list.bind(services))
router.get('/listing/:id', services.getOne.bind(services))
router.post('/listing', isUserAuthenticated, validators.create, validate, services.create.bind(services))
router.patch('/listing/:id', isUserAuthenticated, validators.update, validate, services.update.bind(services))
router.delete('/listing/:id', isUserAuthenticated, services.remove.bind(services))

module.exports = router
