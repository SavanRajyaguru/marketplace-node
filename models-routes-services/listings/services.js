const ListingModel = require('./model')
const { catchError, sendResponse } = require('../../helper/utils')

class ListingService {
  async list(req, res) {
    try {
      const listings = await ListingModel.find({ eStatus: 'active' })
        .populate('iSellerId', 'sName sEmail')
        .sort({ createdAt: -1 })
      return sendResponse(res, 200, 1, 'Listings fetched', listings)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async getOne(req, res) {
    try {
      const listing = await ListingModel.findById(req.params.id).populate('iSellerId', 'sName sEmail')
      if (!listing) return sendResponse(res, 404, 0, 'Listing not found')
      return sendResponse(res, 200, 1, 'Listing fetched', listing)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async create(req, res) {
    try {
      const { sTitle, sDescription, nStartingPrice, dEndsAt } = req.body
      const listing = await ListingModel.create({
        iSellerId: req.user.id,
        sTitle,
        sDescription,
        nStartingPrice,
        dEndsAt,
      })
      return sendResponse(res, 201, 1, 'Listing created', listing)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async update(req, res) {
    try {
      const listing = await ListingModel.findById(req.params.id)
      if (!listing) return sendResponse(res, 404, 0, 'Listing not found')
      if (String(listing.iSellerId) !== req.user.id) return sendResponse(res, 403, 0, 'Forbidden')

      const updated = await ListingModel.findByIdAndUpdate(req.params.id, req.body, { new: true })
      return sendResponse(res, 200, 1, 'Listing updated', updated)
    } catch (err) {
      return catchError(err, res)
    }
  }

  async remove(req, res) {
    try {
      const listing = await ListingModel.findById(req.params.id)
      if (!listing) return sendResponse(res, 404, 0, 'Listing not found')
      if (String(listing.iSellerId) !== req.user.id) return sendResponse(res, 403, 0, 'Forbidden')

      await ListingModel.findByIdAndDelete(req.params.id)
      return sendResponse(res, 200, 1, 'Listing deleted')
    } catch (err) {
      return catchError(err, res)
    }
  }
}

module.exports = new ListingService()
