# uTaxi — Cab Booking App

A full-stack, production-ready ride-hailing web application built with **Next.js 16**, featuring real-time ride updates, Stripe payments, interactive maps, and dual dashboards for both riders and drivers.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Security](#security)
- [Pages & Routes](#pages--routes)

---

## Overview

uTaxi is a modern cab booking platform where **riders** can request rides and **drivers** can accept them in real time. Once a driver accepts a ride, the rider is prompted to pay via Stripe Checkout. After payment, riders can view a printable receipt and leave a star rating and written review.

---

## Features

### Rider
- Sign in with Clerk authentication
- Book rides by entering pickup and drop-off locations
- View an interactive Leaflet map on the booking page
- Track ride status in real time (`requested` → `accepted` → `paid`)
- Pay for accepted rides via Stripe Checkout
- View and print/email official receipts
- Rate and review completed rides (1–5 stars + optional written review)

### Driver
- See all incoming ride requests in real time
- Accept available rides with a single click
- View a feedback history of all rated trips

### General
- Real-time updates via Supabase Realtime (Postgres changes)
- Skeleton loading states for improved UX
- Toast notifications for all actions (success, error, loading)
- Fully responsive layout for mobile and desktop
- Built-in API test suite at `/test`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Authentication | [Clerk](https://clerk.com/) |
| Database & Realtime | [Supabase](https://supabase.com/) (PostgreSQL + Realtime) |
| Payments | [Stripe](https://stripe.com/) (Checkout Sessions) |
| Maps | [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Notifications | [React Hot Toast](https://react-hot-toast.com/) |

---

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── checkout/route.ts     # Stripe payment session
│   │   └── rides/
│   │       ├── route.ts          # GET, POST, PUT rides
│   │       └── [id]/route.ts     # GET single ride
│   ├── book/
│   │   ├── Map.tsx               # Leaflet map component
│   │   └── page.tsx              # Ride booking page
│   ├── dashboard/page.tsx        # Rider dashboard
│   ├── driver/page.tsx           # Driver dashboard
│   ├── receipt/[id]/page.tsx     # Printable receipt page
│   ├── success/page.tsx          # Post-payment confirmation
│   ├── test/page.tsx             # API test suite
│   ├── layout.tsx                # Root layout with Clerk + Toaster
│   ├── page.tsx                  # Home / landing page
│   └── globals.css
├── lib/
│   └── supabase.ts               # Supabase client
├── proxy.ts                      # Clerk middleware (Next.js 16)
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20.9.0`
- A [Supabase](https://supabase.com/) project
- A [Clerk](https://clerk.com/) application
- A [Stripe](https://stripe.com/) account

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/utaxi-cab-booking-app.git
cd utaxi-cab-booking-app

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Environment Variables

Create a `.env.local` file in the root of the project and add the following:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Stripe
STRIPE_SECRET_KEY=sk_test_...

# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## Database Schema

Run the following SQL in your Supabase SQL editor to set up the required tables.

### `users` table

```sql
create table users (
  id text primary key,
  name text,
  email text
);
```

### `rides` table

```sql
create table rides (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  pickup_location text not null,
  dropoff_location text not null,
  status text not null default 'requested',
  rating integer,
  review text,
  created_at timestamptz default now()
);
```

> Enable **Realtime** on the `rides` table in your Supabase dashboard under **Database → Replication** to activate live updates.

---

## API Reference

All API routes are protected and require an authenticated Clerk session.

### `POST /api/rides`
Book a new ride.

**Body:**
```json
{
  "pickup_location": "Connaught Place, Delhi",
  "dropoff_location": "Indira Gandhi Airport, Delhi"
}
```

---

### `GET /api/rides`
Fetch rides for the authenticated user.

**Query Params:**
- `?role=driver` — Returns all rides (for the driver view)
- *(no param)* — Returns rides belonging to the current user

---

### `PUT /api/rides`
Update a ride's status, rating, or review.

**Body:**
```json
{
  "rideId": "uuid",
  "status": "accepted",
  "rating": 5,
  "review": "Smooth ride, very punctual!"
}
```

---

### `GET /api/rides/[id]`
Fetch a single ride by its ID. Used for the receipt page.

---

### `POST /api/checkout`
Create a Stripe Checkout session for a ride.

**Body:**
```json
{
  "rideId": "uuid",
  "fareAmount": 250
}
```

Returns a Stripe-hosted `url` to redirect the user to for payment.

---

## Security

The following security measures are implemented across the API layer:

- **Authentication** — All routes verify the Clerk session before processing any request.
- **IDOR Protection** — The checkout route verifies that the `user_id` on the ride matches the authenticated user before creating a payment session.
- **Input Validation** — Pickup/drop-off fields are validated for type and non-empty values before database insertion.
- **Status Allowlisting** — Only predefined statuses (`requested`, `accepted`, `paid`, `completed`) are accepted on ride updates.
- **Rating Bounds Check** — Ratings are validated to be a number strictly between 1 and 5.
- **Review Length Cap** — Review text is trimmed and capped at 500 characters to prevent database bloat.
- **Duplicate Payment Guard** — Rides already marked as `paid` cannot be checked out again.
- **Performance Limits** — Driver queries are capped at 100 results; rider history at 50 results to prevent oversized payloads.

---

## Pages & Routes

| Path | Description |
|---|---|
| `/` | Landing page — sign in or navigate to dashboards |
| `/book` | Booking page with map and ride request form |
| `/dashboard` | Rider dashboard — ride history, payment, ratings |
| `/driver` | Driver dashboard — incoming requests and feedback |
| `/receipt/[id]` | Printable and email-ready receipt for paid rides |
| `/success` | Post-payment confirmation page |
| `/test` | Built-in API unit test suite |

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## License

This project is a **Labmentix** internal project. All rights reserved.
