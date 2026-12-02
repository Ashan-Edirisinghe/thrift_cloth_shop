# Dev 4: Checkout and order API contract

This contract defines the interface between checkout and the product/auth work.
Checkout is simulated; the API must not accept, process, or store card details.

## Shared dependencies

- Authentication middleware protects both routes and exposes the authenticated
  buyer as `req.user.id`. The buyer ID is never accepted from the request body.
- The product model is `Product`. It exposes `name`, `priceMinor` (integer
  minor currency units), `currency`, and `status`, where `Active` is purchasable
  and `Sold` is unavailable.
- A purchase changes product status from `Active` to `Sold`.
- MongoDB must support transactions for the order creation and product updates
  to succeed or fail together.

If the product or auth implementation already uses different names, agree the
mapping with those developers before implementing checkout; do not silently
change their models to match this document.

## Routes

### `POST /api/v1/orders/checkout`

Requires authentication.

Request:

```json
{
  "productIds": ["<product-id>"]
}
```

The server loads products and prices from the database, verifies that every
requested product exists and is `Active`, then atomically marks them `Sold` and
creates a confirmed order. Repeated IDs are invalid.

Successful response (`201`):

```json
{
  "success": true,
  "data": {
    "order": {
      "id": "<order-id>",
      "status": "confirmed",
      "paymentMethod": "simulated",
      "currency": "<currency>",
      "totalMinor": 1250,
      "items": [
        {
          "productId": "<product-id>",
          "name": "<name-at-purchase>",
          "priceMinor": 1250
        }
      ],
      "createdAt": "<ISO-8601 timestamp>"
    }
  }
}
```

Use `400` for malformed or empty product ID lists, `401` for unauthenticated
requests, `404` when a requested product does not exist, and `409` when any
requested product is no longer available. A failed checkout must not leave
products sold or create a partial order.

### `GET /api/v1/orders/my-orders`

Requires authentication. Returns only orders belonging to `req.user.id`.

Successful response (`200`):

```json
{
  "success": true,
  "data": {
    "orders": []
  }
}
```

Each order uses the same shape as the checkout response, including item
snapshots so later product edits do not change the receipt.
