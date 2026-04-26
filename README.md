# Marketplace API

A minimal REST API for a marketplace system — Users, Listings, and Bids.
Built with Express, MongoDB (Mongoose), and JWT auth.

---

## Running locally

```bash
cp .env.example .env      # fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev               # nodemon, or: npm start
```

Server starts at `http://localhost:3000`.

---

## Project structure

```
marketplace/
├── index.js                              Entry point
├── config/
│   └── index.js                          Centralised env config
├── database/
│   └── mongoose.js                       MongoDB connection
├── helper/
│   └── utils.js                          catchError, sendResponse
├── middlewares/
│   ├── index.js                          Global middleware setup (body-parser)
│   ├── middleware.js                     isUserAuthenticated, validate
│   └── routes.js                         Central route registration
└── models-routes-services/
    ├── users/
    │   ├── model.js
    │   ├── validators.js
    │   ├── services.js
    │   └── routes.js
    ├── listings/
    │   ├── model.js
    │   ├── validators.js
    │   ├── services.js
    │   └── routes.js
    └── bids/
        ├── model.js
        ├── validators.js
        ├── services.js
        └── routes.js
```

Each module is fully self-contained: model → service → route. Adding a new
resource means adding a new folder — nothing else changes.

---

## API

### Users

| Method | Path              | Auth | Description      |
|--------|-------------------|------|------------------|
| POST   | /api/user/register | —   | Register         |
| POST   | /api/user/login    | —   | Login, get token |
| GET    | /api/user/profile  | ✓   | Own profile      |

### Listings

| Method | Path                 | Auth | Description           |
|--------|----------------------|------|-----------------------|
| GET    | /api/listing/list    | —    | All active listings   |
| GET    | /api/listing/:id     | —    | Single listing        |
| POST   | /api/listing         | ✓    | Create                |
| PATCH  | /api/listing/:id     | ✓    | Update (owner only)   |
| DELETE | /api/listing/:id     | ✓    | Delete (owner only)   |

### Bids

| Method | Path                    | Auth | Description             |
|--------|-------------------------|------|-------------------------|
| POST   | /api/listing/:id/bid    | ✓    | Place a bid             |
| GET    | /api/listing/:id/bids   | —    | Bids for a listing      |
| GET    | /api/bid/my-bids        | ✓    | My bids                 |

### Auth header

```
Authorization: Bearer <token>
```

---

## Example flow

```bash
# Register
curl -X POST http://localhost:3000/api/user/register \
  -H "Content-Type: application/json" \
  -d '{"sName":"Alice","sEmail":"alice@example.com","sPassword":"secret123"}'

# Login → copy the token
curl -X POST http://localhost:3000/api/user/login \
  -H "Content-Type: application/json" \
  -d '{"sEmail":"alice@example.com","sPassword":"secret123"}'

TOKEN=<token>

# Create a listing
curl -X POST http://localhost:3000/api/listing \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sTitle":"Vintage Camera","sDescription":"Canon AE-1","nStartingPrice":50,"dEndsAt":"2026-12-31T00:00:00Z"}'

# Place a bid (as a different user)
curl -X POST http://localhost:3000/api/listing/<id>/bid \
  -H "Authorization: Bearer $TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{"nAmount":75}'
```

---

## Architecture decisions

### Feature-module layout (`models-routes-services/`)

Each resource owns `model.js`, `validators.js`, `services.js`, and `routes.js`.
The service layer holds all business logic as a class — controllers and routes
stay thin. To add a new resource, drop in a new folder and register it in
`middlewares/routes.js`.

### Validation

`express-validator` chains are defined in `validators.js` and applied as
middleware before the service is reached. The shared `validate` middleware in
`middlewares/middleware.js` surfaces the first error as a 400 response.

### Error handling

Services call `catchError(err, res)` for unexpected errors (logs + 500).
Operational errors return early with `sendResponse(res, statusCode, 0, message)`.
All responses share the same shape: `{ status, message, data }`.

### Auth

Stateless JWT. The `isUserAuthenticated` middleware verifies the token and
attaches `req.user` before the service runs.

### Naming conventions

Field prefixes follow the project convention:
`s` = string, `n` = number, `d` = date, `e` = enum, `i` = ObjectId reference, `b` = boolean.

---

## Payment extension (Stripe pre-authorisation)

The `sPaymentIntentId` field is already on every Bid document. To add holds:

1. **Create `helper/payment.service.js`** — owns all Stripe calls:
   ```js
   const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

   exports.hold = ({ amount, currency }) =>
     stripe.paymentIntents.create({ amount, currency, capture_method: 'manual' })

   exports.capture = (intentId) => stripe.paymentIntents.capture(intentId)
   exports.cancel  = (intentId) => stripe.paymentIntents.cancel(intentId)
   ```

2. **In `bids/services.js → place()`**, after creating the bid:
   ```js
   const intent = await paymentService.hold({ amount: nAmount * 100, currency: 'usd' })
   bid.sPaymentIntentId = intent.id
   await bid.save()
   ```

3. **On auction close** (scheduled job or webhook):
   - Winner → `paymentService.capture(bid.sPaymentIntentId)`
   - Others → `paymentService.cancel(bid.sPaymentIntentId)`

Payment logic stays fully isolated in `helper/payment.service.js`.
The bid service orchestrates the sequence; it never calls Stripe directly.

---

## Extension points

| Feature           | Where                                                      |
|-------------------|------------------------------------------------------------|
| Real DB           | Already using MongoDB — swap URI in `.env`                 |
| Refresh tokens    | `users/services.js` + `middlewares/middleware.js`          |
| Stripe payments   | `helper/payment.service.js`, called from `bids/services.js`|
| Auction close job | New `jobs/closeAuctions.js`, queries listings by `dEndsAt` |
| Admin roles       | Add `eRole` to User model, check in `isUserAuthenticated`  |
| Pagination        | Add `page`/`limit` query params in listing service         |
