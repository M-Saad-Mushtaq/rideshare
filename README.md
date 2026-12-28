# RideShare

Frontend is built with React + Vite.
Backend is built with Node.js + Express.js + MongoDB + Mongoose.

## Setup

1. Install dependencies

```bash
npm install
```

2. Create env file from 

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rideshare
JWT_SECRET=replace_with_a_long_secret
JWT_EXPIRES_IN=7d
```

## Run

Frontend only:

```bash
npm run dev
```

Backend only:

```bash
npm run server
```

Run both frontend and backend:

```bash
npm run dev:full
```

## Backend Structure

- [server/routes](server/routes)
- [server/controllers](server/controllers)
- [server/models](server/models)

## API Base URL

`/api`

## Authentication APIs

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout` (protected)
- `POST /api/auth/change-password` (protected)

For protected routes, send token in header:

`Authorization: Bearer <token>`

## Ride APIs

- `GET /api/rides` public ride list
- `GET /api/rides/:id` public ride details
- `POST /api/rides` create ride (protected)

Query params for ride search/filter:

- `origin`
- `destination`
- `date`
- `minSeats`
- `maxPrice`
- `vehicleType`
- `status`
- `page`
- `limit`
- `sortBy`
- `order`

Example:

`GET /api/rides?origin=lahore&destination=islamabad&date=2026-04-24&minSeats=1&maxPrice=1000`

## Booking APIs

- `POST /api/bookings` book a ride (protected)
- `GET /api/bookings/me` get logged-in user bookings (protected)

Booking body:

```json
{
	"rideId": "ride_object_id",
	"seats": 1
}
```
