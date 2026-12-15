# ShopScout API Reference & Integration Examples

Base URL (local): `http://localhost:5000/api`

All endpoints return JSON unless noted otherwise.

---

## 1. Conventions

### Response envelope

Successful responses always have `success: true`:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

`meta` is only included on paginated product lists.

Errors always have `success: false`:

```json
{
  "success": false,
  "message": "Please check the highlighted fields and try again.",
  "errors": [{ "field": "makroUrl", "message": "Makro links must point to makro.co.za" }]
}
```

| Status | Meaning |
| --- | --- |
| `200` | Success |
| `201` | Resource created / images uploaded |
| `204` | Tracking event recorded (no body) |
| `400` | Bad request (e.g. clicking a store with no link) |
| `401` | Not signed in / expired session |
| `403` | Signed in but not an administrator |
| `404` | Resource or route not found |
| `409` | Duplicate email, username, category or product conflict |
| `413` | Request body or uploaded file too large |
| `422` | Validation error (see `errors[]`) |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error (details hidden in production) |

### Authentication

ShopScout uses a **JWT stored in an HTTP-only cookie** named `shopscout_token`.
Login and registration set the cookie automatically. Browser clients must send
credentials with requests:

```js
// Same-origin (default setup) — cookies are sent automatically
axios.create({ baseURL: '/api', withCredentials: true });
```

For cross-origin deployments, use `withCredentials: true` and `credentials: 'include'`
on `fetch`, and configure `CLIENT_ORIGIN` on the server.

A second, readable cookie `shopscout_logged_in=1` is a non-sensitive hint used by
the React app to skip the `/auth/me` request for anonymous visitors. It grants no
access on its own.

With `curl`, store and send cookies with `-c` / `-b`:

```bash
# Sign in as the seeded administrator
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@shopscout.local","password":"Admin@12345"}'

# Use the cookie on protected endpoints
curl -b cookies.txt http://localhost:5000/api/auth/me
```

### Roles

- `USER` — created by `POST /api/auth/register`. Can browse, view products and click store links. **Cannot** access admin endpoints or analytics.
- `ADMIN` — created/updated by the seed script from `ADMIN_*` environment variables. Can manage products, categories, uploads and view analytics.

Roles are always read from the database on the server. The client never decides permissions.

---

## 2. Endpoint overview

| Area | Method & path | Access |
| --- | --- | --- |
| Health | `GET /api/health` | Public |
| Auth | `POST /api/auth/register` | Public (rate limited) |
| Auth | `POST /api/auth/login` | Public (rate limited) |
| Auth | `POST /api/auth/logout` | Public |
| Auth | `GET /api/auth/me` | Authenticated |
| Products | `GET /api/products` | Public |
| Products | `GET /api/products/:idOrSlug` | Public |
| Products | `POST /api/products` | Admin |
| Products | `PUT /api/products/:id` | Admin |
| Products | `DELETE /api/products/:id` | Admin |
| Categories | `GET /api/categories` | Public |
| Categories | `POST /api/categories` | Admin |
| Uploads | `POST /api/uploads/images` | Admin |
| Tracking | `POST /api/products/:id/view` | Public (rate limited) |
| Tracking | `POST /api/products/:id/click` | Public (rate limited) |
| Analytics | `GET /api/analytics/summary` | Admin |
| Analytics | `GET /api/analytics/clicks` | Admin |
| Analytics | `GET /api/analytics/views` | Admin |
| SEO | `GET /sitemap.xml`, `GET /robots.txt` | Public |

---

## 3. Authentication

### `POST /api/auth/register`

Creates a standard `USER` account and signs the user in. Any attempt to send a
`role` field is rejected by strict validation.

```bash
curl -c cookies.txt -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"thandi_diy","email":"thandi@example.co.za","password":"MyPassword123"}'
```

**Body**

| Field | Type | Rules |
| --- | --- | --- |
| `username` | string | 3–30 chars; letters, numbers, `.`, `_`, `-` |
| `email` | string | valid email, stored lowercase |
| `password` | string | 8–72 chars, at least one letter and one number |

**`201 Created`**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 2,
      "username": "thandi_diy",
      "email": "thandi@example.co.za",
      "role": "USER",
      "createdAt": "2026-12-14T10:15:00.000Z"
    }
  }
}
```

### `POST /api/auth/login`

```bash
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@shopscout.local","password":"Admin@12345"}'
```

Returns the same user shape as registration. Wrong email and wrong password both
return `401` with `"Invalid email or password."` after rate limiting (30 attempts
per 15 minutes per IP by default).

### `POST /api/auth/logout`

Clears both cookies.

```json
{ "success": true, "message": "You have been signed out." }
```

### `GET /api/auth/me`

Requires a valid cookie. Returns `{ "success": true, "data": { "user": { ... } } }`.

---

## 4. Products

### Product object

```json
{
  "id": 4,
  "name": "Bosch Drill",
  "slug": "bosch-drill",
  "shortDescription": "Compact, powerful cordless drill for drilling, driving and DIY projects around the house.",
  "description": "Get precise results in wood, metal and masonry...",
  "price": 1499,
  "image": "/images/seed/bosch-drill-1.svg",
  "categoryId": 2,
  "makroUrl": "https://www.makro.co.za/search?text=bosch%20drill",
  "leroyMerlinUrl": "https://leroymerlin.co.za/bosch-pro-gsb600-13mm-600w-impact-drill-81493659",
  "featured": true,
  "rating": 4.8,
  "specs": [{ "label": "Voltage", "value": "18 V" }],
  "galleryImages": ["/images/seed/bosch-drill-2.svg", "/images/seed/bosch-drill-3.svg"],
  "viewCount": 16,
  "clickCount": 6,
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-14T09:00:00.000Z",
  "category": { "id": 2, "name": "Tools", "slug": "tools", "icon": "wrench" }
}
```

- `price` and `rating` are numbers in responses.
- `galleryImages` is an ordered list of gallery URLs (main image excluded).
- `viewCount` and `clickCount` are totals across all time.
- A `null` store URL means that store's button must be disabled.

### `GET /api/products`

Public catalogue with server-side search, filters, sorting and pagination.

| Query parameter | Type | Notes |
| --- | --- | --- |
| `search` | string | Case-insensitive match on name, short description, description and category name |
| `category` | string | Category **slug** (e.g. `tools`) |
| `minPrice` / `maxPrice` | number | Inclusive ZAR bounds; `minPrice` cannot exceed `maxPrice` |
| `store` | enum | `makro`, `leroy` or `both` |
| `featured` | boolean | `true` or `false` |
| `sort` | enum | `newest` (default), `oldest`, `price_asc`, `price_desc`, `popular`, `rating`, `name` |
| `page` | integer | Default `1` |
| `limit` | integer | Default `12`, max `100` |

`popular` sorts by total product views, then clicks, then newest.

```bash
curl "http://localhost:5000/api/products?category=tools&sort=price_asc&page=1&limit=12"
```

**`200 OK`**

```json
{
  "success": true,
  "data": [{ "id": 5, "name": "Hammer Set", "price": 449 }],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 3,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### `GET /api/products/:idOrSlug`

Accepts either the numeric ID (`/api/products/4`) or the slug (`/api/products/bosch-drill`).
Returns `{ "success": true, "data": Product }` or `404`.

### `POST /api/products` *(Admin)*

Creates a product. The slug is generated from the name and made unique automatically.

```bash
curl -b cookies.txt -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bosch Cordless Drill Kit",
    "shortDescription": "A compact 18V drill kit for everyday DIY.",
    "description": "A full description of at least twenty characters with the key features and who it is for.",
    "price": 1499.00,
    "categoryId": 2,
    "image": "/uploads/1734170000000-example.jpg",
    "galleryImages": ["/uploads/1734170000001-example.jpg"],
    "makroUrl": "https://www.makro.co.za/search?text=bosch%20drill",
    "leroyMerlinUrl": "https://leroymerlin.co.za/bosch-pro-gsb600-13mm-600w-impact-drill-81493659",
    "featured": true,
    "rating": 4.8,
    "specs": [
      { "label": "Voltage", "value": "18 V" },
      { "label": "Chuck", "value": "13 mm keyless" }
    ]
  }'
```

**Body rules**

| Field | Rules |
| --- | --- |
| `name` | 2–160 characters |
| `shortDescription` | optional, max 220 chars; auto-generated from the description when blank |
| `description` | 20–10,000 characters; use blank lines for paragraphs |
| `price` | number > 0, max 2 decimal places |
| `categoryId` | ID of an existing category |
| `image` | required; `/uploads/...`, `/images/...` or an `https://` URL |
| `galleryImages` | optional array of up to 6 image references |
| `makroUrl` | optional, but must be a full `https://` URL on `makro.co.za` (or a subdomain) |
| `leroyMerlinUrl` | optional, but must be a full `https://` URL on `leroymerlin.co.za` (or a subdomain) |
| both store URLs | **at least one is required**; each can be set independently |
| `featured` | boolean |
| `rating` | 0–5 with at most one decimal place (default `0`) |
| `specs` | optional array of `{ label, value }`, max 20 rows |

Unknown fields are rejected. On success returns `201` with the created product.

### `PUT /api/products/:id` *(Admin)*

A **full replacement** using the same body rules as `POST /api/products`. The slug
is preserved when the product is renamed so existing links keep working. Gallery
images are replaced by the `galleryImages` array. Uploaded files that are no longer
referenced by any product are deleted safely from disk.

### `DELETE /api/products/:id` *(Admin)*

Deletes the product and cascades its gallery, view and click records. Unreferenced
uploaded files are removed.

```json
{ "success": true, "message": "Product deleted successfully." }
```

---

## 5. Categories

### `GET /api/categories`

```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Electronics", "slug": "electronics", "icon": "tv", "createdAt": "2026-12-14T09:00:00.000Z", "productCount": 3 }
  ]
}
```

Allowed icon keys: `grid`, `tv`, `laptop`, `wrench`, `hammer`, `sofa`, `armchair`, `chef-hat`, `microwave`, `cup-soda`, `sprout`, `trees`, `shirt`, `package`.

### `POST /api/categories` *(Admin)*

```bash
curl -b cookies.txt -X POST http://localhost:5000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name":"Outdoor Living","icon":"trees"}'
```

- `name`: 2–80 characters, unique case-insensitively.
- `icon`: one of the allowed icon keys (defaults to `grid`).
- Slug is generated automatically. Duplicate names return `409`.

---

## 6. Image uploads *(Admin)*

### `POST /api/uploads/images`

`multipart/form-data` with files in the **`images`** field. Maximum 6 files per
request, each up to 5 MB (configurable with `MAX_FILE_SIZE_MB` / `MAX_GALLERY_IMAGES`).

Allowed formats: JPEG, PNG and WebP. The server checks both the declared MIME type
and the file's magic bytes. SVG uploads are rejected. Files are stored under
`server/uploads` with random names and served from `/uploads/<filename>`.

```bash
curl -b cookies.txt -X POST http://localhost:5000/api/uploads/images \
  -F "images=@photo-1.jpg" \
  -F "images=@photo-2.png"
```

**`201 Created`**

```json
{
  "success": true,
  "data": {
    "files": [
      { "url": "/uploads/1734170000000-0f5c2d83-....jpg", "filename": "1734170000000-0f5c2d83-....jpg", "size": 84211, "mimetype": "image/jpeg", "originalName": "photo-1.jpg" }
    ]
  }
}
```

Upload first, then include the returned `url` values in `image` / `galleryImages`
when creating or updating a product.

---

## 7. Engagement tracking

These endpoints are called by the public site and never block the shopper's
navigation to a partner store. They return `204 No Content` with an empty body.

### `POST /api/products/:id/view`

```js
navigator.sendBeacon(
  '/api/products/4/view',
  new Blob(['{}'], { type: 'application/json' }),
);
```

The React client records at most one view per product per browser session using
`sessionStorage`, so refreshes do not inflate counts.

### `POST /api/products/:id/click`

```json
{ "store": "MAKRO" }
```

- `store` must be `MAKRO` or `LEROY_MERLIN`.
- If the product has no URL for that store, the API returns `400` and does not
  record a click. The UI already disables those buttons.

```js
navigator.sendBeacon(
  '/api/products/4/click',
  new Blob([JSON.stringify({ store: 'LEROY_MERLIN' })], { type: 'application/json' }),
);
```

---

## 8. Analytics *(Admin)*

### Date range parameters (clicks & views)

| Parameter | Type | Notes |
| --- | --- | --- |
| `days` | integer | 1–365, default `30`. Range ends now and starts `days` ago. |
| `from` / `to` | ISO 8601 datetime with offset | Optional explicit range; cannot exceed 366 days; `from` must be before `to`. When provided they override `days`. |

### `GET /api/analytics/summary`

All-time totals for the dashboard.

```json
{
  "success": true,
  "data": {
    "totalProducts": 15,
    "totalCategories": 5,
    "totalClicks": 71,
    "totalViews": 170,
    "clicksByStore": [
      { "storeName": "MAKRO", "count": 55 },
      { "storeName": "LEROY_MERLIN", "count": 16 }
    ],
    "topViewedProducts": [{ "product": { "id": 1, "name": "Samsung 55\" Smart TV", "slug": "samsung-55-smart-tv", "image": "/images/seed/samsung-55-smart-tv-1.svg", "category": { "id": 1, "name": "Electronics", "slug": "electronics" } }, "views": 18 }],
    "latestProducts": [{ "id": 1, "name": "Samsung 55\" Smart TV", "price": 8999 }]
  }
}
```

### `GET /api/analytics/clicks?days=30`

```json
{
  "success": true,
  "data": {
    "range": { "from": "2026-11-14T10:00:00.000Z", "to": "2026-12-14T10:00:00.000Z", "days": 30 },
    "total": 71,
    "byStore": [
      { "storeName": "MAKRO", "count": 55 },
      { "storeName": "LEROY_MERLIN", "count": 16 }
    ],
    "topProducts": [
      {
        "product": { "id": 10, "name": "Air Fryer", "slug": "air-fryer", "image": "/images/seed/air-fryer-1.svg", "category": { "id": 4, "name": "Kitchen", "slug": "kitchen" } },
        "clicks": 9,
        "makroClicks": 5,
        "leroyMerlinClicks": 4
      }
    ],
    "topCategories": [{ "category": { "id": 1, "name": "Electronics", "slug": "electronics" }, "clicks": 20 }],
    "daily": [{ "date": "2026-11-14", "count": 2 }],
    "recent": [{ "id": 71, "storeName": "MAKRO", "clickedAt": "2026-12-14T09:59:00.000Z", "product": { "id": 4, "name": "Bosch Drill", "slug": "bosch-drill" } }]
  }
}
```

`topProducts` and `topCategories` contain up to 10 rows, sorted by clicks descending.

### `GET /api/analytics/views?days=30`

Same range handling. Returns `total`, `topProducts` (`{ product, views }`),
`topCategories` (`{ category, views }`), `daily` and `recent` views.

---

## 9. Other endpoints

- `GET /api/health` → `{ "success": true, "data": { "status": "ok", "uptime": 123 } }`; returns `503` if the database is unreachable.
- `GET /sitemap.xml` → XML sitemap with static pages, category listings and every product URL.
- `GET /robots.txt` → disallows `/admin`, `/api`, `/login`, `/register` and references the sitemap.
- In production the Express server also serves the built React app. Product and
  category pages receive server-injected title, description, canonical, Open
  Graph, Twitter and JSON-LD tags for crawlers that do not run JavaScript;
  unknown product slugs return HTTP `404` with `noindex`.

---

## 10. Frontend integration examples

The codebase already implements these patterns in `client/src/api/`.

### Axios instance (`client/src/api/client.js`)

```js
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});
```

### React Query hooks (`client/src/api/queries.js`)

```js
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { productsApi } from './services';

export function useProducts(params = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productsApi.list(params),
    placeholderData: keepPreviousData,
  });
}
```

### Fetch with cookie auth (cross-origin aware)

```js
const response = await fetch(`${API_URL}/products`, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});
const result = await response.json();
if (!response.ok) console.error(result.message, result.errors);
```

### Optimistic UI after admin mutations

```js
const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: (id) => productsApi.remove(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  },
});
```

### Error helpers

```js
import { getFieldErrors, getErrorMessage } from './client';

try {
  await productsApi.create(payload);
} catch (error) {
  setErrors(getFieldErrors(error));          // { name: '…', makroUrl: '…' }
  setFormError(getErrorMessage(error));      // human-readable banner message
}
```

### Fire-and-forget click tracking

```js
function trackClick(productId, store) {
  const body = new Blob([JSON.stringify({ store })], { type: 'application/json' });
  if (!navigator.sendBeacon(`/api/products/${productId}/click`, body)) {
    fetch(`/api/products/${productId}/click`, {
      method: 'POST',
      credentials: 'include',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ store }),
    }).catch(() => {});
  }
}
```
