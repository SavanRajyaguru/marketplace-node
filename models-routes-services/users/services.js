const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const UserModel = require('./model')
const config = require('../../config')
const { catchError, sendResponse } = require('../../helper/utils')

class UserService {
  async register(req, res) {
    try {
      const { sName, sEmail, sPassword } = req.body

      const existing = await UserModel.findOne({ sEmail })
      if (existing) return sendResponse(res, 409, 0, 'Email already registered')

      const sHashedPassword = await bcrypt.hash(sPassword, 10)
      const user = await UserModel.create({ sName, sEmail, sPassword: sHashedPassword })

      return sendResponse(res, 201, 1, 'Registered successfully', UserModel.filterData(user))
    } catch (err) {
      return catchError(err, res)
    }
  }

  async login(req, res) {
    try {
      const { sEmail, sPassword } = req.body

      const user = await UserModel.findOne({ sEmail }).select('+sPassword')
      if (!user) return sendResponse(res, 401, 0, 'Invalid credentials')

      const isMatch = await bcrypt.compare(sPassword, user.sPassword)
      if (!isMatch) return sendResponse(res, 401, 0, 'Invalid credentials')

      const sToken = jwt.sign({ id: user._id, sEmail: user.sEmail }, config.JWT_SECRET, {
        expiresIn: config.JWT_EXPIRE,
      })

      return sendResponse(res, 200, 1, 'Login successful', { sToken, user: UserModel.filterData(user) })
    } catch (err) {
      return catchError(err, res)
    }
  }

  async getProfile(req, res) {
    try {
      const user = await UserModel.findById(req.user.id)
      if (!user) return sendResponse(res, 404, 0, 'User not found')
      return sendResponse(res, 200, 1, 'Profile fetched', UserModel.filterData(user))
    } catch (err) {
      return catchError(err, res)
    }
  }
}

module.exports = new UserService()
