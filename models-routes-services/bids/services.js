const BidModel = require('./model')
const ListingModel = require('../listings/model')
const { catchError, sendResponse } = require('../../helper/utils')

// ---------------------------------------------------------------------------
// PAYMENT EXTENSION POINT — Stripe pre-authorisation
//
// To add payment holds on each bid, create helper/payment.service.js and:
//
//   const paymentService = require('../../helper/payment.service')
//
//   In place():
//     const intent = await paymentService.hold({ userId, amount, currency: 'usd' })
//     bid.sPaymentIntentId = intent.id
//     await bid.save()
//
// On auction close (a scheduled job or webhook):
//   - Winning bid  → paymentService.capture(bid.sPaymentIntentId)
//   - Losing bids  → paymentService.cancel(bid.sPaymentIntentId)
//
// The sPaymentIntentId field is already defined on the Bid model for this.
// ---------------------------------------------------------------------------

class BidService {
  async place(req, res) {
    try {
      const { id: listingId } = req.params
      const { nAmount } = req.body
      const bidderId = req.user.id

      const listing = await ListingModel.findById(listingId)
      if (!listing) return sendResponse(res, 404, 0, 'Listing not found')
      if (listing.eStatus !== 'active') return sendResponse(res, 400, 0, 'Listing is not active')
      if (String(listing.iSellerId) === bidderId) {
        return sendResponse(res, 400, 0, 'Sellers cannot bid on their own listing')
      }
      if (nAmount <= listing.nStartingPrice) {
        return sendResponse(res, 400, 0, `Bid must be above the starting price of ${listing.nStartingPrice}`)
      }

      const topBid = await BidModel.findOne({ iListingId: listingId }).sort({ nAmount: -1 })
      if (topBid && nAmount <= topBid.nAmount) {
        return sendResponse(res, 400, 0, `Bid must be above the current highest bid of ${topBid.nAmount}`)
      }

      const bid = await BidModel.create({ iListingId: listingId, iBidderId: bidderId, nAmount })

      // PAYMENT HOOK: hold funds here via paymentService.hold(...)
      // bid.sPaymentIntentId = intent.id  → await bid.save()

      return sendResponse(res, 201, 1, 'Bid placed', bid)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async getForListing(req, res) {
    try {
      const listing = await ListingModel.findById(req.params.id)
      if (!listing) return sendResponse(res, 404, 0, 'Listing not found')

      const bids = await BidModel.find({ iListingId: req.params.id })
        .populate('iBidderId', 'sName sEmail')
        .sort({ nAmount: -1 })

      return sendResponse(res, 200, 1, 'Bids fetched', bids)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async myBids(req, res) {
    try {
      const bids = await BidModel.find({ iBidderId: req.user.id })
        .populate('iListingId', 'sTitle nStartingPrice eStatus')
        .sort({ createdAt: -1 })
      return sendResponse(res, 200, 1, 'My bids fetched', bids)
    } catch (err) {
      return catchError(err, res)
    }
  }
}

module.exports = new BidService()
