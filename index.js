require('dotenv').config()
const express = require('express')
const { connectDB } = require('./database/mongoose')
const config = require('./config')

const app = express()

require('./middlewares/index')(app)
require('./middlewares/routes')(app)

connectDB().then(() => {
  app.listen(config.PORT, () => {
    console.log(`Marketplace API running on http://localhost:${config.PORT}`)
  })
})
