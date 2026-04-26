const catchError = (err, res) => {
  console.error(err)
  return res.status(500).json({ status: 0, message: err.message || 'Internal server error' })
}

const sendResponse = (res, statusCode, status, message, data = {}) => {
  return res.status(statusCode).json({ status, message, data })
}

module.exports = { catchError, sendResponse }
