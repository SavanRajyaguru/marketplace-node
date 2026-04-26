const { mongoose } = require('../../database/mongoose')

const BidSchema = new mongoose.Schema(
  {
    iListingId: { type: mongoose.Schema.Types.ObjectId, ref: 'listings', required: true },
    iBidderId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    nAmount: { type: Number, required: true, min: 0 },
    eStatus: { type: String, enum: ['pending', 'won', 'lost'], default: 'pending' },
    // Reserved for Stripe pre-authorisation.
    // Set after stripe.paymentIntents.create({ capture_method: 'manual' }) succeeds.
    sPaymentIntentId: { type: String, default: null },
  },
  { timestamps: true }
)

const BidModel = mongoose.model('bids', BidSchema)

module.exports = BidModel
