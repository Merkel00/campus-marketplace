# Campus Marketplace

Campus Marketplace is a student-to-student marketplace MVP for buying, selling, and messaging inside a campus community. It is built for a simple academic/demo workflow: students can register, verify their campus email, browse listings, create listings, and contact sellers to arrange offline transactions.

Payments, delivery, and real email sending are intentionally outside the MVP scope.

## Features

- Registration and login
- JWT authentication
- `@astanait.edu.kz` email-only registration
- Password validation
- Demo email verification code shown in the backend terminal
- Listings page with recent items
- Category blocks
- Search and category filtering
- Direct URL filtering, for example `/listings?category=electronics`
- Create, edit, and delete own listings
- Custom listing categories
- Product image URL support
- Listing details page
- Listing-scoped messaging
- Profile page
- Light/dark theme toggle stored in localStorage
- Admin role
- Admin can delete any listing
- Normal users can delete only their own listings
- Seed data with demo users, demo listings, and image URLs

## MVP Scope And Limitations

This project is intentionally limited to a clean marketplace MVP.

Not included:

- Online payment
- Delivery tracking
- Real email sending
- Real file upload
- Real-time chat
- Full admin dashboard

Transactions are arranged offline between students.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Authentication: JWT
- Styling: custom CSS
- Language: JavaScript

## Project Structure

```text
.
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── styles/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── sql/
│   │   └── schema.sql
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── db/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── app.js
│       └── index.js
├── package.json
└── README.md
```

## Setup

Install dependencies from the project root:

```bash
npm install --workspaces
```

The backend reads database and app settings from environment variables. If no `DATABASE_URL` is provided, it uses these local defaults:

```env
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=campus_marketplace
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=dev_jwt_secret_for_local_only
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

The frontend API default is:

```env
VITE_API_BASE_URL=http://localhost:5001/api
```

## Database Setup

Make sure PostgreSQL is running locally. Then initialize the database:

```bash
npm run db:init --workspace server
```

This command:

- creates the `campus_marketplace` database if needed
- recreates the schema
- loads demo seed data

The schema is located at:

```text
server/sql/schema.sql
```

Database config is located at:

```text
server/src/config/env.js
```

## Seed Data

To reset and seed demo data:

```bash
npm run seed --workspace server
```

The seed command recreates the demo tables and inserts demo users, listings, product image URLs, profiles, and sample messages.

## Run The Backend

Start the API server:

```bash
npm run dev --workspace server
```

Default backend URL:

```text
http://localhost:5001
```

Health endpoint:

```text
GET http://localhost:5001/api/health
```

## Run The Frontend

In a second terminal:

```bash
npm run dev --workspace client
```

Default frontend URL:

```text
http://localhost:5173
```

You can also start both apps from the root:

```bash
npm run dev
```

## Demo Accounts

Admin account:

```text
Email: admin@astanait.edu.kz
Password: Admin123
```

Seeded student accounts use:

```text
Password: password123
```

Examples:

```text
marlen@student.edu
arsen@student.edu
aida@student.edu
```

## Demo Email Verification

Registration is limited to `@astanait.edu.kz` email addresses.

For the MVP demo, the app does not send a real email. After registration, the backend prints a 6-digit verification code in the terminal:

```text
Verification code for student@astanait.edu.kz: 123456
```

Enter that code on the Verify Email page to complete registration. Verification codes are stored temporarily in server memory for local demo use.

## Main MVP Workflow

1. Register with an `@astanait.edu.kz` email.
2. Check the backend terminal for the verification code.
3. Enter the code on the Verify Email page.
4. Login.
5. Browse categories.
6. Search or filter listings.
7. Open a listing details page.
8. Create a listing with an optional product image URL.
9. Contact a seller through listing messages.

## Useful Database Commands

Open the default local PostgreSQL database:

```bash
PGPASSWORD=postgres psql -h 127.0.0.1 -p 5432 -U postgres -d campus_marketplace
```

If you use `DATABASE_URL`:

```bash
psql "$DATABASE_URL"
```

View users:

```sql
SELECT id, full_name, email, role, created_at
FROM users
ORDER BY id;
```

View listings:

```sql
SELECT id, title, category, price, item_condition, image_url, seller_id, created_at
FROM listings
ORDER BY created_at DESC;
```

View categories:

```sql
SELECT category, COUNT(*) AS count
FROM listings
GROUP BY category
ORDER BY count DESC, category ASC;
```

View messages:

```sql
SELECT
  m.id,
  l.title AS listing,
  sender.email AS sender,
  receiver.email AS receiver,
  m.content,
  m.created_at
FROM messages m
JOIN listings l ON l.id = m.listing_id
JOIN users sender ON sender.id = m.sender_id
JOIN users receiver ON receiver.id = m.receiver_id
ORDER BY m.created_at DESC;
```

Delete demo listings and related messages:

```sql
TRUNCATE messages, listings RESTART IDENTITY CASCADE;
```

## API Overview

Auth:

- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/login`
- `GET /api/auth/me`

Listings:

- `GET /api/listings`
- `GET /api/listings?query=book`
- `GET /api/listings?category=electronics`
- `GET /api/listings/:id`
- `POST /api/listings`
- `PUT /api/listings/:id`
- `DELETE /api/listings/:id`

Profile:

- `GET /api/profile`
- `PUT /api/profile`

Messages:

- `GET /api/messages/:listingId`
- `POST /api/messages`

## Authors

- Marlen Nuraly
- Arsen Ospanov
