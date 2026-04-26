const { mongoose } = require('../../database/mongoose')

const ListingSchema = new mongoose.Schema(
  {
    iSellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    sTitle: { type: String, required: true, trim: true },
    sDescription: { type: String, required: true, trim: true },
    nStartingPrice: { type: Number, required: true, min: 0 },
    dEndsAt: { type: Date, required: true },
    eStatus: { type: String, enum: ['active', 'closed'], default: 'active' },
  },
  { timestamps: true }
)

const ListingModel = mongoose.model('listings', ListingSchema)

module.exports = ListingModel
