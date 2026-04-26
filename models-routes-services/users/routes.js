const router = require('express').Router()
const { isUserAuthenticated, validate } = require('../../middlewares/middleware')
const validators = require('./validators')
const services = require('./services')

router.post('/user/register', validators.register, validate, services.register.bind(services))
router.post('/user/login', validators.login, validate, services.login.bind(services))
router.get('/user/profile', isUserAuthenticated, services.getProfile.bind(services))

module.exports = router
