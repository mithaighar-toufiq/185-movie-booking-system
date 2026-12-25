# 185-movie-booking-system - Movie Booking System

Real Node.js backend for movies, theatres, shows and seat booking with conflict checks. Express serves the frontend from `public/`
and a REST API backed by a JSON file store (`data.json`, auto-created with
seed data on first start). Sample seed data is demo data only; bookings made
through the API are stored locally in `data.json`, no real payment is taken.

Built by MITHAIGHAR TOUFIQ

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.
Set a different port with the `PORT` environment variable, for example
`PORT=4000 npm start`.

## API endpoints

- GET /health
- GET /api/movies (filters: language, genre, q)
- GET /api/movies/:id
- POST /api/movies
- PUT /api/movies/:id
- DELETE /api/movies/:id
- GET /api/theatres
- GET /api/shows (filters: movieId, theatreId, date)
- GET /api/shows/:id
- GET /api/shows/:id/seats
- GET /api/bookings (filters: showId, status)
- POST /api/bookings (seats like D5, rows A-J, columns 1-14; 409 if a seat is taken)
- DELETE /api/bookings/:id (cancels and frees seats)

Validation errors return HTTP 400, missing records return 404, and conflicts
(duplicate records, sold-out tiers, taken seats, fully booked rooms) return 409.

## Example requests

```bash
curl http://localhost:3000/api/movies
curl -X POST http://localhost:3000/api/bookings -H "Content-Type: application/json" -d '{"showId":1,"seats":["D5","D6"],"customerName":"Toufiq","email":"toufiq@example.com"}'
```

## Notes

- Data is stored in `data.json` next to `server.js`. Delete that file to reset
  back to the seed data. It is listed in `.gitignore`, along with `node_modules`.
- The frontend in `public/` is the original project UI.
