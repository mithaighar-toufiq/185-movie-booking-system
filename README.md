# #185 Movie Booking System - Advanced

A complete offline demo cinema: pick a movie, date, theatre and showtime, choose seats on an interactive seat map, see exact price math, book, and cancel to free the seats. Part of Boss's 280-project plan (Advanced #153-200).

Built by MITHAIGHAR TOUFIQ

## How to run

Double-click `index.html`. It works fully offline from `file://` - no server, no internet, no build step.

## Demo honesty

- All 6 movie titles are **fictional sample films**, and the 4 theatres, showtimes, ratings and seat availability are sample data.
- A confirmed booking is **not a real ticket**. Nothing is charged, no email or SMS is sent, and the booking exists only in this browser.
- The form asks you to tick a box confirming you understand it is a demo before booking.
- Sample "already booked" seats are generated deterministically from the show ID, so the same show always shows the same map. Your own bookings are stored on top of that.

## Features

- 6 sample movies (Telugu, Hindi, Tamil, English) with genre, duration, certificate and sample audience rating; search by title and filter by language or genre.
- Date picker for today plus the next 4 days; shows that have already started today are disabled.
- 4 sample theatres (Hyderabad, Anantapur/Tadipatri, Bengaluru, Chennai) with per-seat surcharges; showtimes grouped by theatre with format (2D / 3D / Large Screen) and live seats-left count.
- Interactive seat map: 10 rows (A-J) x 14 seats with a centre aisle, screen indicator, legend, and three categories - Silver rows A-C Rs. 180, Gold rows D-G Rs. 260, Platinum rows H-J Rs. 380.
- Seat selection with a 10-seat maximum, booked seats disabled, selected seats highlighted, and a clear message when the limit is hit.
- Transparent price math in INR: category price plus theatre surcharge (Rs. 0/40/80) plus format add-on (3D Rs. 50, Large Screen Rs. 100), convenience fee Rs. 30 per seat, GST 18 percent on the fee only, grand total with a per-category bill breakdown.
- Booking form validation: full name, 10-digit Indian mobile starting 6-9, email format, demo confirmation checkbox. A final clash check re-verifies seats are still free before confirming.
- Unique booking ID (MOV-XXXXXX), confirmation panel, My bookings history with active / cancelled status, header stats.
- Cancelling a booking frees its seats on the map immediately and shows a full demo refund note.
- All user text is HTML-escaped before rendering.
- Persistence in `localStorage`, guarded with try/catch for `file://` and private mode (in-memory fallback).

## Architecture

- `index.html` - layout, inline SVG film-strip logo, no external assets.
- `style.css` - dark cinema theme (charcoal, crimson, gold), responsive single column under 980px, horizontally scrollable seat map on small screens.
- `script.js` - vanilla JavaScript, no libraries. Pure helpers (`seatPrice`, `priceBreakdown`, `validateBooking`, `sampleBookedSeats`) are separated from DOM code and exposed as `window.App185` for automated checks.

## Honest limits

- No real shows, payment gateway, e-ticket, QR code or entry scanning - this is a front-end demo of the booking flow, seat map and math.
- Seat availability is shared only within this browser; another device will not see your bookings.
- Showtimes repeat the same daily template for 5 days; there is no real schedule feed.
- Clearing browser data deletes bookings and frees every seat you held.
