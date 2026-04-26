const { mongoose } = require('../../database/mongoose')

const UserSchema = new mongoose.Schema(
  {
    sName: { type: String, required: true, trim: true },
    sEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sPassword: { type: String, required: true, select: false },
    eStatus: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
)

UserSchema.statics.filterData = function (user) {
  const { sPassword, ...safe } = user.toObject ? user.toObject() : user
  return safe
}

const UserModel = mongoose.model('users', UserSchema)

module.exports = UserModel
