'use strict';
// The party a traveller searches for: adults, the age of each child, and the rooms they want.
//
// Every seller is asked for this party, so the price, the availability and the link it returns are for the people
// who are travelling. What each seller accepts was read from its own tool on 1 January 2027:
//   Trivago, Tripadvisor and Booking.com's search take adults, children's ages and rooms, and price all the rooms together.
//   Booking.com's room list prices one room at a time, whatever number of rooms is asked.
//   Expedia takes the guests of one room and has no rooms field, so with more than one room it prices one room.
//   Airbnb is one place for the whole party.
// A price for one room is marked per_room and is never presented as the price of the stay.

function int(v) { return Math.round(Number(v)); }

// Reads the party from a request. "guests" alone still works: it is taken as adults in one room.
function readParty(b) {
  b = b || {};
  const adults = int(b.adults === undefined ? (b.guests === undefined ? 2 : b.guests) : b.adults);
  const raw = b.children_ages === undefined || b.children_ages === null ? [] : b.children_ages;
  const rooms = int(b.rooms === undefined ? 1 : b.rooms);
  if (!(adults >= 1 && adults <= 16)) return { error: b.adults === undefined ? 'guests must be 1 to 16.' : 'adults must be 1 to 16.' };
  if (!Array.isArray(raw) || raw.length > 8 || raw.some(function (a) { return typeof a !== 'number' || !(int(a) >= 0 && int(a) <= 17); })) return { error: 'children_ages may hold up to 8 ages, each a number from 0 to 17.' };
  if (!(rooms >= 1 && rooms <= 6)) return { error: 'rooms must be 1 to 6.' };
  if (rooms > adults) return { error: 'rooms cannot be more than adults: each room needs an adult.' };
  const ages = raw.map(int);
  if (adults + ages.length > 16) return { error: 'The party may hold up to 16 guests.' };
  return fill({ adults: adults, ages: ages, rooms: rooms });
}

// Completes a query. guests is what one room must hold: the whole party in one room, or its share when there are more.
function fill(q) {
  const adults = q.adults >= 1 ? q.adults : (q.guests >= 1 ? q.guests : 2);
  const ages = Array.isArray(q.ages) ? q.ages : [];
  const rooms = q.rooms >= 1 ? q.rooms : 1;
  const party = adults + ages.length;
  return Object.assign({}, q, { adults: adults, ages: ages, rooms: rooms, party: party, guests: Math.ceil(party / rooms) });
}

// What each seller is sent.
function trivago(q) { return Object.assign({ adults: q.adults, rooms: q.rooms }, q.ages.length ? { children: q.ages.length, children_ages: q.ages.join('-') } : {}); }
function booking(q) { return Object.assign({ number_of_adults: q.adults, number_of_rooms: q.rooms }, q.ages.length ? { children_ages: q.ages.slice() } : {}); }
function tripadvisor(q) { return Object.assign({ guests: q.adults, rooms: q.rooms }, q.ages.length ? { childrenAges: q.ages.slice() } : {}); }
// Expedia prices one room. With one room it is the party. With more, it is the guests one room must hold, asked as adults.
function expediaRoom(q) { return q.rooms > 1 ? { adult_count: q.guests } : expediaPlace(q); }
// A vacation rental is one place for everyone.
function expediaPlace(q) { return Object.assign({ adult_count: q.adults }, q.ages.length ? { children_age_list: q.ages.slice() } : {}); }
// Airbnb counts a child under 2 as an infant.
function airbnb(q) {
  const kids = q.ages.filter(function (a) { return a >= 2; }).length, infants = q.ages.length - kids;
  return 'adults=' + q.adults + (kids ? '&children=' + kids : '') + (infants ? '&infants=' + infants : '');
}
// The party as the answer states it, so the page can say what each price is for.
function stated(q) { return { adults: q.adults, children_ages: q.ages.slice(), rooms: q.rooms, guests: q.party, guests_per_room: q.guests }; }

module.exports = { readParty: readParty, fill: fill, trivago: trivago, booking: booking, tripadvisor: tripadvisor, expediaRoom: expediaRoom, expediaPlace: expediaPlace, airbnb: airbnb, stated: stated };
