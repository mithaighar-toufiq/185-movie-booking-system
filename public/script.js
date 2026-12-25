'use strict';
/* Movie Booking System - Project #185 - Advanced
   DEMO cinema. Fictional sample movies/theatres, browser-only bookings. */

var STORE_KEY = 'movieBooking185.v1';
var MAX_SEATS = 10;
var ROWS = ['A','B','C','D','E','F','G','H','I','J'];
var COLS = 14;
var CATEGORIES = [
  { name: 'Silver', rows: ['A','B','C'], price: 180 },
  { name: 'Gold', rows: ['D','E','F','G'], price: 260 },
  { name: 'Platinum', rows: ['H','I','J'], price: 380 }
];

var MOVIES = [
  { id: 1, title: 'Monsoon Over Hyderabad', genre: 'Drama', language: 'Telugu', duration: 142, rating: 8.4,
    cert: 'U/A', colour: '#2c6b47', synopsis: 'Sample fictional film. A radio host and a flood-relief volunteer cross paths during one long rainy week in the city.' },
  { id: 2, title: 'The Last Local Train', genre: 'Thriller', language: 'Hindi', duration: 128, rating: 8.1,
    cert: 'U/A', colour: '#8a3324', synopsis: 'Sample fictional film. A night-shift nurse notices the same passenger on the last train every night for a month.' },
  { id: 3, title: 'City of Paper Planes', genre: 'Family', language: 'English', duration: 104, rating: 7.9,
    cert: 'U', colour: '#1e5a7a', synopsis: 'Sample fictional film. Two rival school teams build paper planes for the annual district championship.' },
  { id: 4, title: 'Kaveri', genre: 'Drama', language: 'Tamil', duration: 151, rating: 8.7,
    cert: 'U', colour: '#6b4a1e', synopsis: 'Sample fictional film. Three generations of a farming family reunite when the river returns after a dry decade.' },
  { id: 5, title: 'Zero Gravity Biryani', genre: 'Comedy', language: 'Telugu', duration: 119, rating: 7.6,
    cert: 'U/A', colour: '#7a2c5a', synopsis: 'Sample fictional film. A Hyderabad chef is hired to cook for a space-station crew and nothing goes to plan.' },
  { id: 6, title: 'Midnight Metro', genre: 'Action', language: 'Hindi', duration: 136, rating: 7.8,
    cert: 'A', colour: '#33334d', synopsis: 'Sample fictional film. A metro security officer has one night shift to stop a heist beneath the city.' }
];
var THEATRES = [
  { id: 1, name: 'Galaxy Cinemas, Banjara Hills', city: 'Hyderabad', surcharge: 80, note: 'Premium multiplex (sample)' },
  { id: 2, name: 'Sri Sai Talkies, Tadipatri', city: 'Anantapur', surcharge: 0, note: 'Single screen, AC (sample)' },
  { id: 3, name: 'Metroplex, MG Road', city: 'Bengaluru', surcharge: 40, note: 'Multiplex, 6 screens (sample)' },
  { id: 4, name: 'Marina Screens, Anna Salai', city: 'Chennai', surcharge: 40, note: 'Multiplex, 4 screens (sample)' }
];
/* show template: movieId -> list of {theatreId, time, format} repeated daily */
var SHOW_TEMPLATE = {
  1: [ { t: 1, time: '10:30', format: '2D' }, { t: 1, time: '14:15', format: '2D' },
       { t: 1, time: '19:00', format: 'Large Screen' }, { t: 2, time: '11:00', format: '2D' },
       { t: 2, time: '18:30', format: '2D' }, { t: 3, time: '16:00', format: '2D' } ],
  2: [ { t: 1, time: '13:00', format: '2D' }, { t: 1, time: '21:30', format: '2D' },
       { t: 3, time: '11:30', format: '2D' }, { t: 3, time: '20:00', format: '3D' },
       { t: 4, time: '17:45', format: '2D' } ],
  3: [ { t: 1, time: '09:45', format: '3D' }, { t: 3, time: '10:00', format: '3D' },
       { t: 3, time: '15:30', format: '2D' }, { t: 4, time: '12:15', format: '2D' } ],
  4: [ { t: 4, time: '10:15', format: '2D' }, { t: 4, time: '15:00', format: 'Large Screen' },
       { t: 4, time: '19:30', format: '2D' }, { t: 1, time: '17:00', format: '2D' } ],
  5: [ { t: 2, time: '14:30', format: '2D' }, { t: 2, time: '21:00', format: '2D' },
       { t: 1, time: '12:00', format: '2D' }, { t: 1, time: '18:00', format: '3D' },
       { t: 3, time: '19:15', format: '2D' } ],
  6: [ { t: 3, time: '13:45', format: '2D' }, { t: 3, time: '22:00', format: 'Large Screen' },
       { t: 1, time: '20:15', format: '2D' }, { t: 4, time: '21:00', format: '2D' } ]
};
var FORMAT_ADD = { '2D': 0, '3D': 50, 'Large Screen': 100 };

/* ---------- pure helpers ---------- */
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function money(n) { return 'Rs. ' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
function round2(n) { return Math.round(n * 100) / 100; }
function categoryForRow(row) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].rows.indexOf(row) >= 0) return CATEGORIES[i];
  }
  return CATEGORIES[0];
}
function seatPrice(seatId, theatre, format) {
  var cat = categoryForRow(String(seatId).charAt(0));
  return cat.price + (theatre ? theatre.surcharge : 0) + (FORMAT_ADD[format] || 0);
}
function priceBreakdown(seatIds, theatre, format) {
  var lines = seatIds.map(function (id) {
    return { seat: id, category: categoryForRow(id.charAt(0)).name, price: seatPrice(id, theatre, format) };
  });
  var subtotal = lines.reduce(function (s, l) { return s + l.price; }, 0);
  var fee = seatIds.length * 30;
  var gst = round2(fee * 0.18);
  return { lines: lines, subtotal: subtotal, fee: fee, gst: gst, total: round2(subtotal + fee + gst) };
}
function validateBooking(d) {
  var errors = [];
  if (!d.name || d.name.trim().length < 3) errors.push('Enter your full name (at least 3 characters).');
  if (!/^[6-9]\d{9}$/.test(String(d.mobile || '').trim())) errors.push('Mobile must be 10 digits starting with 6, 7, 8 or 9.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email || '').trim())) errors.push('Enter a valid email address.');
  if (!d.agree) errors.push('Please tick the demo confirmation box.');
  return errors;
}
function hashCode(str) {
  var h = 2166136261;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededRandom(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
/* deterministic sample occupancy for a show, so every visitor sees the same map */
function sampleBookedSeats(showKey) {
  var rng = seededRandom(hashCode(showKey));
  var booked = [];
  ROWS.forEach(function (row) {
    for (var c = 1; c <= COLS; c++) {
      var centreBoost = (c >= 5 && c <= 10) ? 0.12 : 0;
      var goldBoost = (row >= 'D' && row <= 'G') ? 0.08 : 0;
      if (rng() < 0.24 + centreBoost + goldBoost) booked.push(row + c);
    }
  });
  return booked;
}
function allSeatIds() {
  var out = [];
  ROWS.forEach(function (row) { for (var c = 1; c <= COLS; c++) out.push(row + c); });
  return out;
}
function dateForOffset(offset) {
  var d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(0, 0, 0, 0);
  return d;
}
function fmtDate(d) {
  var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  return { day: days[d.getDay()], label: d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear() };
}
function fmtTime(hhmm) {
  var parts = hhmm.split(':'), h = Number(parts[0]), m = parts[1];
  var ampm = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
  return h12 + ':' + m + ' ' + ampm;
}
function showKey(movieId, dateOffset, theatreId, time) {
  return 'm' + movieId + '-d' + dateOffset + '-t' + theatreId + '-' + time;
}
function makeBookingId(existing) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', id, tries = 0;
  do {
    id = 'MOV-';
    for (var i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
    tries++;
  } while (tries < 50 && existing.some(function (b) { return b.id === id; }));
  return id;
}

/* ---------- storage (guarded) ---------- */
var memoryFallback = null;
function loadState() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      var p = JSON.parse(raw);
      if (p && Array.isArray(p.bookings)) return p;
    }
  } catch (e) { /* fall through */ }
  if (memoryFallback) return memoryFallback;
  return { bookings: [] };
}
function saveState() {
  memoryFallback = state;
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* memory only */ }
}

var state = loadState();
var selectedMovieId = 1;
var selectedDateOffset = 0;
var selectedShow = null; /* {key, theatre, time, format} */
var selectedSeats = [];

function $(id) { return document.getElementById(id); }
function movieById(id) { return MOVIES.filter(function (m) { return m.id === id; })[0] || null; }
function theatreById(id) { return THEATRES.filter(function (t) { return t.id === id; })[0] || null; }
function bookedSeatsFor(key) {
  var set = {};
  sampleBookedSeats(key).forEach(function (s) { set[s] = 'sample'; });
  state.bookings.forEach(function (b) {
    if (b.status === 'active' && b.showKey === key) {
      b.seats.forEach(function (s) { set[s] = 'mine'; });
    }
  });
  return set;
}
function showsFor(movieId, dateOffset) {
  var now = new Date();
  return (SHOW_TEMPLATE[movieId] || []).map(function (s) {
    var start = dateForOffset(dateOffset);
    var parts = s.time.split(':');
    start.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
    return { key: showKey(movieId, dateOffset, s.t, s.time), theatre: theatreById(s.t),
      time: s.time, format: s.format, startsAt: start, past: start <= now };
  });
}

/* ---------- rendering ---------- */
function fillFilters() {
  var langs = {}, genres = {};
  MOVIES.forEach(function (m) { langs[m.language] = 1; genres[m.genre] = 1; });
  function fill(sel, values, label) {
    var cur = sel.value;
    sel.innerHTML = '<option value="">' + escapeHtml(label) + '</option>' +
      Object.keys(values).sort().map(function (v) {
        return '<option value="' + escapeHtml(v) + '">' + escapeHtml(v) + '</option>';
      }).join('');
    sel.value = values[cur] ? cur : '';
  }
  fill($('filterLanguage'), langs, 'All languages');
  fill($('filterGenre'), genres, 'All genres');
}
function visibleMovies() {
  var q = $('search').value.trim().toLowerCase();
  var lang = $('filterLanguage').value, genre = $('filterGenre').value;
  return MOVIES.filter(function (m) {
    if (lang && m.language !== lang) return false;
    if (genre && m.genre !== genre) return false;
    if (q && m.title.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}
function renderStats() {
  var active = state.bookings.filter(function (b) { return b.status === 'active'; });
  $('statMovies').textContent = MOVIES.length;
  $('statBookings').textContent = active.length;
  $('statSeats').textContent = active.reduce(function (s, b) { return s + b.seats.length; }, 0);
  $('statSpent').textContent = money(active.reduce(function (s, b) { return s + b.total; }, 0));
  $('bookingCount').textContent = active.length + ' active';
}
function initials(title) {
  return title.split(' ').filter(function (w) { return /^[A-Za-z]/.test(w); })
    .slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
}
function renderMovies() {
  var list = visibleMovies();
  $('resultCount').textContent = 'Showing ' + list.length + ' of ' + MOVIES.length + ' sample movies.';
  $('movieEmpty').hidden = list.length > 0;
  $('movieList').innerHTML = list.map(function (m) {
    return '<button type="button" class="movie' + (m.id === selectedMovieId ? ' selected' : '') + '" data-movie="' + m.id + '">' +
      '<span class="poster" style="background:' + m.colour + '">' + escapeHtml(initials(m.title)) + '</span>' +
      '<span><span class="mtitle">' + escapeHtml(m.title) + '</span>' +
      '<span class="mmeta">' + escapeHtml(m.language) + ' | ' + escapeHtml(m.genre) + ' | ' + m.duration + ' min | ' + m.cert + '</span>' +
      '<span class="mmeta">Audience rating <span class="rating">' + m.rating.toFixed(1) + '/10</span> (sample)</span></span></button>';
  }).join('');
  Array.prototype.forEach.call($('movieList').querySelectorAll('[data-movie]'), function (btn) {
    btn.addEventListener('click', function () { selectMovie(Number(btn.getAttribute('data-movie'))); });
  });
}
function renderMovieDetail() {
  var m = movieById(selectedMovieId);
  if (!m) return;
  $('mKicker').textContent = m.language + ' | ' + m.genre + ' | Sample listing';
  $('mTitle').textContent = m.title;
  $('mMeta').textContent = m.duration + ' minutes | Certificate ' + m.cert +
    ' | Audience rating ' + m.rating.toFixed(1) + '/10 (sample)';
  $('mSynopsis').textContent = m.synopsis;
}
function renderDates() {
  var html = '';
  for (var i = 0; i < 5; i++) {
    var d = dateForOffset(i), f = fmtDate(d);
    html += '<button type="button" class="date-btn' + (i === selectedDateOffset ? ' selected' : '') +
      '" data-date="' + i + '" role="radio" aria-checked="' + (i === selectedDateOffset) + '">' +
      '<span>' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : f.day) + '</span><strong>' +
      f.label.split(' ')[0] + ' ' + f.label.split(' ')[1] + '</strong></button>';
  }
  $('dateRow').innerHTML = html;
  Array.prototype.forEach.call($('dateRow').querySelectorAll('[data-date]'), function (btn) {
    btn.addEventListener('click', function () {
      selectedDateOffset = Number(btn.getAttribute('data-date'));
      selectedShow = null; selectedSeats = [];
      renderDates(); renderShows(); renderSeatMap();
    });
  });
}
function renderShows() {
  var shows = showsFor(selectedMovieId, selectedDateOffset);
  $('showEmpty').hidden = shows.length > 0;
  var byTheatre = {};
  shows.forEach(function (s) {
    if (!byTheatre[s.theatre.id]) byTheatre[s.theatre.id] = { theatre: s.theatre, shows: [] };
    byTheatre[s.theatre.id].shows.push(s);
  });
  $('showList').innerHTML = Object.keys(byTheatre).map(function (tid) {
    var group = byTheatre[tid], t = group.theatre;
    var times = group.shows.map(function (s) {
      var left = ROWS.length * COLS - Object.keys(bookedSeatsFor(s.key)).length;
      return '<button type="button" class="time-btn' + (selectedShow && selectedShow.key === s.key ? ' selected' : '') +
        '" data-show="' + escapeHtml(s.key) + '"' + (s.past ? ' disabled title="Show already started"' : '') + '>' +
        fmtTime(s.time) + '<small>' + escapeHtml(s.format) + (s.past ? ' | started' : ' | ' + left + ' seats left') + '</small></button>';
    }).join('');
    return '<div class="theatre"><h4>' + escapeHtml(t.name) + '</h4>' +
      '<p class="tmeta">' + escapeHtml(t.city) + ' | ' + escapeHtml(t.note) +
      (t.surcharge ? ' | Surcharge ' + money(t.surcharge) + ' per seat' : ' | No surcharge') + '</p>' +
      '<div class="times">' + times + '</div></div>';
  }).join('');
  Array.prototype.forEach.call($('showList').querySelectorAll('[data-show]'), function (btn) {
    btn.addEventListener('click', function () { selectShow(btn.getAttribute('data-show')); });
  });
}
function renderSeatMap() {
  var map = $('seatMap');
  if (!selectedShow) {
    $('showSummary').textContent = 'No show selected';
    map.innerHTML = '<p class="muted" style="text-align:center">Pick a theatre and showtime above to see the seat map.</p>';
    renderBill();
    return;
  }
  var m = movieById(selectedMovieId);
  var f = fmtDate(dateForOffset(selectedDateOffset));
  $('showSummary').textContent = m.title + ' | ' + f.day + ' ' + f.label + ' | ' +
    fmtTime(selectedShow.time) + ' | ' + selectedShow.format;
  var booked = bookedSeatsFor(selectedShow.key);
  var html = '';
  ROWS.forEach(function (row, ri) {
    if (ri === 3 || ri === 7) html += '<div class="cat-gap"></div>';
    html += '<div class="seat-row"><span class="row-label">' + row + '</span>';
    for (var c = 1; c <= COLS; c++) {
      if (c === 8) html += '<span class="aisle"></span>';
      var id = row + c;
      var isBooked = !!booked[id];
      var isSel = selectedSeats.indexOf(id) >= 0;
      var cat = categoryForRow(row);
      html += '<button type="button" class="seat' + (cat.name === 'Platinum' ? ' platinum' : '') +
        (isBooked ? ' booked' : '') + (isSel ? ' selected' : '') + '" data-seat="' + id + '"' +
        (isBooked ? ' disabled' : '') + ' aria-label="Seat ' + id + ', ' + cat.name + ', ' +
        money(seatPrice(id, selectedShow.theatre, selectedShow.format)) + (isBooked ? ', booked' : '') + '">' + c + '</button>';
    }
    html += '<span class="row-label">' + row + '</span></div>';
  });
  map.innerHTML = html;
  Array.prototype.forEach.call(map.querySelectorAll('[data-seat]'), function (btn) {
    btn.addEventListener('click', function () { toggleSeat(btn.getAttribute('data-seat')); });
  });
  renderBill();
}
function renderBill() {
  if (!selectedShow || selectedSeats.length === 0) {
    $('bill').innerHTML = '<table><tr><td>' +
      (selectedShow ? 'No seats selected yet. Tap seats on the map (maximum 10).' : 'Select a show and seats to see the price.') +
      '</td><td></td></tr></table>';
    $('btnBook').disabled = true;
    $('btnBook').textContent = 'Select seats to continue';
    return;
  }
  var sorted = selectedSeats.slice().sort(function (a, b) {
    return a.charAt(0).localeCompare(b.charAt(0)) || Number(a.slice(1)) - Number(b.slice(1));
  });
  var b = priceBreakdown(sorted, selectedShow.theatre, selectedShow.format);
  var byCat = {};
  b.lines.forEach(function (l) {
    if (!byCat[l.category]) byCat[l.category] = { count: 0, sum: 0, each: l.price };
    byCat[l.category].count++; byCat[l.category].sum += l.price;
  });
  var rows = '<tr><td>Seats: <strong>' + escapeHtml(sorted.join(', ')) + '</strong></td><td></td></tr>';
  Object.keys(byCat).forEach(function (cat) {
    var g = byCat[cat];
    rows += '<tr><td>' + cat + ' x ' + g.count + ' at ' + money(g.each) + '</td><td>' + money(g.sum) + '</td></tr>';
  });
  rows += '<tr><td>Convenience fee (' + money(30) + ' x ' + sorted.length + ')</td><td>' + money(b.fee) + '</td></tr>';
  rows += '<tr><td>GST on fee (18 percent)</td><td>' + money(b.gst) + '</td></tr>';
  rows += '<tr class="total"><td>Total (demo, nothing charged)</td><td>' + money(b.total) + '</td></tr>';
  $('bill').innerHTML = '<table>' + rows + '</table>';
  $('btnBook').disabled = false;
  $('btnBook').textContent = 'Confirm demo booking - ' + money(b.total);
}
function renderBookings() {
  var list = state.bookings.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
  $('bookingEmpty').hidden = list.length > 0;
  $('bookingList').innerHTML = list.map(function (b) {
    return '<div class="booking' + (b.status === 'cancelled' ? ' cancelled' : '') + '">' +
      '<h3>' + escapeHtml(b.movieTitle) + '</h3>' +
      '<p class="meta">Booking ID <strong>' + escapeHtml(b.id) + '</strong><br>' +
      escapeHtml(b.theatreName) + '<br>' + escapeHtml(b.dateLabel) + ' at ' + escapeHtml(b.timeLabel) +
      ' | ' + escapeHtml(b.format) + '<br>Seats: <strong>' + escapeHtml(b.seats.join(', ')) + '</strong>' +
      ' | Booked for ' + escapeHtml(b.name) + '</p>' +
      '<div class="row"><span><strong>' + money(b.total) + '</strong> demo total' +
      (b.status === 'cancelled' ? ' | Full demo refund shown' : '') + '</span>' +
      '<span class="status ' + b.status + '">' + b.status + '</span></div>' +
      (b.status === 'active'
        ? '<div class="row"><span class="muted small">Cancelling frees these seats.</span>' +
          '<button type="button" class="btn danger small-btn" data-cancel="' + escapeHtml(b.id) + '">Cancel booking</button></div>'
        : '') +
      '</div>';
  }).join('');
  Array.prototype.forEach.call($('bookingList').querySelectorAll('[data-cancel]'), function (btn) {
    btn.addEventListener('click', function () { cancelBooking(btn.getAttribute('data-cancel')); });
  });
}
function renderAll() {
  fillFilters(); renderStats(); renderMovies(); renderMovieDetail();
  renderDates(); renderShows(); renderSeatMap(); renderBookings();
}

/* ---------- actions ---------- */
function selectMovie(id) {
  selectedMovieId = id;
  selectedShow = null; selectedSeats = [];
  $('confirmBox').hidden = true; $('formError').textContent = ''; $('seatMsg').textContent = '';
  renderMovies(); renderMovieDetail(); renderShows(); renderSeatMap();
}
function selectShow(key) {
  var shows = showsFor(selectedMovieId, selectedDateOffset);
  var found = null;
  shows.forEach(function (s) { if (s.key === key) found = s; });
  if (!found || found.past) return null;
  selectedShow = found;
  selectedSeats = [];
  $('seatMsg').textContent = '';
  $('confirmBox').hidden = true;
  renderShows(); renderSeatMap();
  return found;
}
function toggleSeat(seatId) {
  if (!selectedShow) return false;
  var booked = bookedSeatsFor(selectedShow.key);
  if (booked[seatId]) { $('seatMsg').textContent = 'Seat ' + seatId + ' is already booked.'; return false; }
  var idx = selectedSeats.indexOf(seatId);
  if (idx >= 0) {
    selectedSeats.splice(idx, 1);
    $('seatMsg').textContent = '';
  } else {
    if (selectedSeats.length >= MAX_SEATS) {
      $('seatMsg').textContent = 'Maximum ' + MAX_SEATS + ' seats per booking. Deselect a seat first.';
      $('seatMsg').className = 'msg error';
      return false;
    }
    selectedSeats.push(seatId);
    $('seatMsg').textContent = '';
    $('seatMsg').className = 'msg';
  }
  renderSeatMap();
  return true;
}
function confirmBooking() {
  if (!selectedShow) { $('formError').textContent = 'Pick a theatre and showtime first.'; return null; }
  if (selectedSeats.length === 0) { $('formError').textContent = 'Select at least one seat.'; return null; }
  var data = { name: $('fName').value.trim(), mobile: $('fMobile').value.trim(),
    email: $('fEmail').value.trim(), agree: $('fAgree').checked };
  var errors = validateBooking(data);
  var booked = bookedSeatsFor(selectedShow.key);
  var clash = selectedSeats.filter(function (s) { return booked[s]; });
  if (clash.length) errors.push('Seat(s) ' + clash.join(', ') + ' just got booked. Pick different seats.');
  if (errors.length) { $('formError').textContent = errors.join(' '); return null; }
  $('formError').textContent = '';
  var m = movieById(selectedMovieId);
  var sorted = selectedSeats.slice().sort(function (a, b) {
    return a.charAt(0).localeCompare(b.charAt(0)) || Number(a.slice(1)) - Number(b.slice(1));
  });
  var bill = priceBreakdown(sorted, selectedShow.theatre, selectedShow.format);
  var f = fmtDate(dateForOffset(selectedDateOffset));
  var booking = {
    id: makeBookingId(state.bookings), showKey: selectedShow.key,
    movieId: m.id, movieTitle: m.title,
    theatreName: selectedShow.theatre.name, city: selectedShow.theatre.city,
    dateLabel: f.day + ', ' + f.label, timeLabel: fmtTime(selectedShow.time),
    format: selectedShow.format, seats: sorted,
    subtotal: bill.subtotal, fee: bill.fee, gst: bill.gst, total: bill.total,
    name: data.name, mobile: data.mobile, email: data.email,
    status: 'active', createdAt: Date.now()
  };
  state.bookings.push(booking);
  selectedSeats = [];
  saveState(); renderAll();
  $('confirmBox').hidden = false;
  $('confirmBox').innerHTML = '<h3>Demo booking confirmed</h3>' +
    '<p class="bid">' + escapeHtml(booking.id) + '</p>' +
    '<p>' + escapeHtml(booking.movieTitle) + '<br>' + escapeHtml(booking.theatreName) + '<br>' +
    escapeHtml(booking.dateLabel) + ' at ' + escapeHtml(booking.timeLabel) + ' | ' + escapeHtml(booking.format) +
    '<br>Seats: <strong>' + escapeHtml(booking.seats.join(', ')) + '</strong></p>' +
    '<p>Demo total <strong>' + money(booking.total) + '</strong>. This is not a real ticket and nothing was charged. ' +
    'Find it under My bookings to cancel.</p>';
  return booking;
}
function cancelBooking(id) {
  var booking = null;
  state.bookings.forEach(function (b) { if (b.id === id) booking = b; });
  if (!booking || booking.status !== 'active') return null;
  if (!window.confirm('Cancel demo booking ' + booking.id + '? Seats ' + booking.seats.join(', ') + ' will be freed.')) return null;
  booking.status = 'cancelled';
  booking.cancelledAt = Date.now();
  saveState(); renderAll();
  return booking;
}

/* ---------- wiring ---------- */
['search', 'filterLanguage', 'filterGenre'].forEach(function (id) {
  $(id).addEventListener('input', renderMovies);
  $(id).addEventListener('change', renderMovies);
});
$('bookingForm').addEventListener('submit', function (e) { e.preventDefault(); confirmBooking(); });

renderAll();

window.App185 = {
  state: function () { return state; },
  escapeHtml: escapeHtml, money: money, categoryForRow: categoryForRow,
  seatPrice: seatPrice, priceBreakdown: priceBreakdown, validateBooking: validateBooking,
  sampleBookedSeats: sampleBookedSeats, bookedSeatsFor: bookedSeatsFor, allSeatIds: allSeatIds,
  showsFor: showsFor, selectMovie: selectMovie, selectShow: selectShow, toggleSeat: toggleSeat,
  confirmBooking: confirmBooking, cancelBooking: cancelBooking,
  selectedSeats: function () { return selectedSeats.slice(); },
  selectedShow: function () { return selectedShow; },
  setDateOffset: function (n) { selectedDateOffset = n; selectedShow = null; selectedSeats = []; renderDates(); renderShows(); renderSeatMap(); },
  saveState: saveState, loadState: loadState, movies: MOVIES, theatres: THEATRES
};
