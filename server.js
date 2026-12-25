const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const MAX_SEATS = 10;
const ROW_PRICES = { A: 180, B: 180, C: 180, D: 260, E: 260, F: 260, G: 260, H: 380, I: 380, J: 380 };
const FORMAT_ADD = { '2D': 0, '3D': 50, 'Large Screen': 100 };

function dateOffset(days) { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }
function seed() {
  const movies = [
    { id: 1, title: 'Monsoon Over Hyderabad', genre: 'Drama', language: 'Telugu', duration: 142, rating: 8.4, cert: 'U/A', synopsis: 'Sample fictional film.' },
    { id: 2, title: 'The Last Local Train', genre: 'Thriller', language: 'Hindi', duration: 128, rating: 8.1, cert: 'U/A', synopsis: 'Sample fictional film.' },
    { id: 3, title: 'City of Paper Planes', genre: 'Family', language: 'English', duration: 104, rating: 7.9, cert: 'U', synopsis: 'Sample fictional film.' },
    { id: 4, title: 'Kaveri', genre: 'Drama', language: 'Tamil', duration: 151, rating: 8.7, cert: 'U', synopsis: 'Sample fictional film.' },
    { id: 5, title: 'Zero Gravity Biryani', genre: 'Comedy', language: 'Telugu', duration: 119, rating: 7.6, cert: 'U/A', synopsis: 'Sample fictional film.' },
    { id: 6, title: 'Midnight Metro', genre: 'Action', language: 'Hindi', duration: 136, rating: 7.8, cert: 'A', synopsis: 'Sample fictional film.' }
  ];
  const theatres = [
    { id: 1, name: 'Galaxy Cinemas, Banjara Hills', city: 'Hyderabad', surcharge: 80 },
    { id: 2, name: 'Sri Sai Talkies, Tadipatri', city: 'Anantapur', surcharge: 0 },
    { id: 3, name: 'Metroplex, MG Road', city: 'Bengaluru', surcharge: 40 },
    { id: 4, name: 'Marina Screens, Anna Salai', city: 'Chennai', surcharge: 40 }
  ];
  const template = [
    [1, 1, '10:30', '2D'], [1, 1, '19:00', 'Large Screen'], [1, 2, '18:30', '2D'],
    [2, 1, '21:30', '2D'], [2, 3, '20:00', '3D'], [3, 1, '09:45', '3D'],
    [4, 4, '19:30', '2D'], [5, 2, '21:00', '2D'], [5, 1, '18:00', '3D'], [6, 3, '22:00', 'Large Screen']
  ];
  const shows = [];
  let sid = 1;
  for (let day = 0; day < 5; day++) for (const t of template) shows.push({ id: sid++, movieId: t[0], theatreId: t[1], date: dateOffset(day), time: t[2], format: t[3] });
  return { nextId: 1000, movies, theatres, shows, bookings: [] };
}
let db;
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { db = seed(); save(); }
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
function nextId() { return db.nextId++; }
const clean = v => (typeof v === 'string' ? v.trim() : '');
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
const isSeat = s => /^[A-J]([1-9]|1[0-4])$/.test(String(s || '').toUpperCase());

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (req, res) => res.json({ status: 'ok', project: '185-movie-booking-system', timestamp: new Date().toISOString() }));

function validateMovie(b) {
  if (!clean(b.title)) return 'title is required';
  if (!clean(b.genre)) return 'genre is required';
  if (!clean(b.language)) return 'language is required';
  if (!(Number(b.duration) >= 1 && Number(b.duration) <= 600)) return 'duration must be 1-600 minutes';
  if (b.rating !== undefined && !(Number(b.rating) >= 0 && Number(b.rating) <= 10)) return 'rating must be 0-10';
  return null;
}
app.get('/api/movies', (req, res) => {
  let list = db.movies;
  if (req.query.language) list = list.filter(m => m.language.toLowerCase() === String(req.query.language).toLowerCase());
  if (req.query.genre) list = list.filter(m => m.genre.toLowerCase() === String(req.query.genre).toLowerCase());
  if (req.query.q) list = list.filter(m => m.title.toLowerCase().includes(String(req.query.q).toLowerCase()));
  res.json(list);
});
app.get('/api/movies/:id', (req, res) => {
  const m = db.movies.find(x => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ error: 'movie not found' });
  res.json(m);
});
app.post('/api/movies', (req, res) => {
  const b = req.body || {}; const err = validateMovie(b);
  if (err) return res.status(400).json({ error: err });
  if (db.movies.some(m => m.title.toLowerCase() === clean(b.title).toLowerCase()))
    return res.status(409).json({ error: 'movie with this title already exists' });
  const m = { id: nextId(), title: clean(b.title), genre: clean(b.genre), language: clean(b.language), duration: Number(b.duration), rating: Number(b.rating) || 0, cert: clean(b.cert) || 'U', synopsis: clean(b.synopsis) };
  db.movies.push(m); save(); res.status(201).json(m);
});
app.put('/api/movies/:id', (req, res) => {
  const m = db.movies.find(x => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ error: 'movie not found' });
  const merged = { ...m, ...(req.body || {}) }; const err = validateMovie(merged);
  if (err) return res.status(400).json({ error: err });
  if (db.movies.some(x => x.id !== m.id && x.title.toLowerCase() === clean(merged.title).toLowerCase()))
    return res.status(409).json({ error: 'movie with this title already exists' });
  Object.assign(m, { title: clean(merged.title), genre: clean(merged.genre), language: clean(merged.language), duration: Number(merged.duration), rating: Number(merged.rating) || 0, cert: clean(merged.cert) || 'U', synopsis: clean(merged.synopsis) });
  save(); res.json(m);
});
app.delete('/api/movies/:id', (req, res) => {
  const i = db.movies.findIndex(x => x.id === Number(req.params.id));
  if (i < 0) return res.status(404).json({ error: 'movie not found' });
  const [removed] = db.movies.splice(i, 1); save(); res.json({ deleted: true, movie: removed });
});

app.get('/api/theatres', (req, res) => res.json(db.theatres));
function showView(s) {
  const movie = db.movies.find(m => m.id === s.movieId);
  const theatre = db.theatres.find(t => t.id === s.theatreId);
  const bookedSeats = db.bookings.filter(b => b.showId === s.id && b.status === 'confirmed').flatMap(b => b.seats);
  return { ...s, movieTitle: movie ? movie.title : null, theatreName: theatre ? theatre.name : null, city: theatre ? theatre.city : null, bookedSeats };
}
app.get('/api/shows', (req, res) => {
  let list = db.shows;
  if (req.query.movieId) list = list.filter(s => s.movieId === Number(req.query.movieId));
  if (req.query.theatreId) list = list.filter(s => s.theatreId === Number(req.query.theatreId));
  if (req.query.date) list = list.filter(s => s.date === req.query.date);
  res.json(list.map(showView));
});
app.get('/api/shows/:id', (req, res) => {
  const s = db.shows.find(x => x.id === Number(req.params.id));
  if (!s) return res.status(404).json({ error: 'show not found' });
  res.json(showView(s));
});
app.get('/api/shows/:id/seats', (req, res) => {
  const s = db.shows.find(x => x.id === Number(req.params.id));
  if (!s) return res.status(404).json({ error: 'show not found' });
  const theatre = db.theatres.find(t => t.id === s.theatreId);
  const booked = new Set(db.bookings.filter(b => b.showId === s.id && b.status === 'confirmed').flatMap(b => b.seats));
  const seats = [];
  for (const row of Object.keys(ROW_PRICES)) for (let col = 1; col <= 14; col++) {
    const seat = row + col;
    seats.push({ seat, row, price: ROW_PRICES[row] + (theatre ? theatre.surcharge : 0) + (FORMAT_ADD[s.format] || 0), booked: booked.has(seat) });
  }
  res.json({ showId: s.id, seats });
});

app.get('/api/bookings', (req, res) => {
  let list = db.bookings;
  if (req.query.showId) list = list.filter(b => b.showId === Number(req.query.showId));
  if (req.query.status) list = list.filter(b => b.status === req.query.status);
  res.json(list);
});
app.post('/api/bookings', (req, res) => {
  const b = req.body || {};
  if (!b.showId) return res.status(400).json({ error: 'showId is required' });
  if (!Array.isArray(b.seats) || b.seats.length === 0) return res.status(400).json({ error: 'seats array is required' });
  if (b.seats.length > MAX_SEATS) return res.status(400).json({ error: 'maximum ' + MAX_SEATS + ' seats per booking' });
  const seats = b.seats.map(s => String(s).toUpperCase().trim());
  if (seats.some(s => !isSeat(s))) return res.status(400).json({ error: 'invalid seat format, use rows A-J and columns 1-14, e.g. D5' });
  if (new Set(seats).size !== seats.length) return res.status(400).json({ error: 'duplicate seats in request' });
  if (!clean(b.customerName)) return res.status(400).json({ error: 'customerName is required' });
  if (!validEmail(b.email)) return res.status(400).json({ error: 'valid email is required' });
  const show = db.shows.find(s => s.id === Number(b.showId));
  if (!show) return res.status(404).json({ error: 'show not found' });
  const taken = new Set(db.bookings.filter(x => x.showId === show.id && x.status === 'confirmed').flatMap(x => x.seats));
  const conflict = seats.filter(s => taken.has(s));
  if (conflict.length) return res.status(409).json({ error: 'seats already booked', seats: conflict });
  const theatre = db.theatres.find(t => t.id === show.theatreId);
  const perSeat = seats.map(s => ({ seat: s, price: ROW_PRICES[s[0]] + (theatre ? theatre.surcharge : 0) + (FORMAT_ADD[show.format] || 0) }));
  const total = perSeat.reduce((sum, x) => sum + x.price, 0);
  const movie = db.movies.find(m => m.id === show.movieId);
  const booking = { id: nextId(), showId: show.id, movieTitle: movie ? movie.title : null, theatreName: theatre ? theatre.name : null, date: show.date, time: show.time, format: show.format, seats, perSeat, total, currency: 'INR', customerName: clean(b.customerName), email: clean(b.email), status: 'confirmed', createdAt: new Date().toISOString() };
  db.bookings.push(booking); save(); res.status(201).json(booking);
});
app.delete('/api/bookings/:id', (req, res) => {
  const booking = db.bookings.find(x => x.id === Number(req.params.id));
  if (!booking) return res.status(404).json({ error: 'booking not found' });
  if (booking.status === 'cancelled') return res.status(409).json({ error: 'booking already cancelled' });
  booking.status = 'cancelled'; booking.cancelledAt = new Date().toISOString(); save();
  res.json({ cancelled: true, booking });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'route not found' }));
app.use((err, req, res, next) => res.status(400).json({ error: 'invalid JSON body' }));
app.listen(PORT, () => console.log('185-movie-booking-system listening on port ' + PORT));
