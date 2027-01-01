// Fixture data for the prototype. Hotels, photos, coordinates and walking routes are real.
// Prices, ratings, room details, sellers, read time and the circle recommendation are fixture data.
import data from "./fixture-data.json";

export type PhotoRec = {
  f: string; alt: string; what: string; by: string; year: string; lic: string; licUrl: string;
  src: string; title: string; hotel?: string; place?: string; change: string; pos?: string;
};
export const PHOTOS = data.photos as unknown as Record<string, PhotoRec>;
export const ROUTES = data.routes as unknown as Record<string, { m: number; min: number; line: [number, number][] }>;
export const IMG = "/shells/img/";

export type AnchorId = "dam" | "centraal" | "rijks";
export const ANCHORS: Record<AnchorId, { name: string; lat: number; lng: number; photo: string }> = {
  dam: { name: "Dam Square", lat: 52.3731, lng: 4.8932, photo: "place-dam-square" },
  centraal: { name: "Amsterdam Centraal", lat: 52.3791, lng: 4.9003, photo: "place-centraal" },
  rijks: { name: "Rijksmuseum", lat: 52.36, lng: 4.8852, photo: "place-rijksmuseum" },
};

export type Room = {
  id: string;                  // "_" marks a price whose room the seller did not name
  name?: string;               // the seller's own room name, kept only as a source line
  bed: string;                 // what the seller states, in plain words
  queen: boolean | null;       // queen bed or larger: true, false, or null when the seller does not state the size
  bath: "private" | "shared" | null; // null: not stated
  sleeps: number | null;       // null: not stated
  m2: number | null;
  from?: string;               // live: the seller whose page stated these facts, when it is not Booking.com
  kitchen?: "own" | "shared" | "no" | null;   // live: what the seller states for this room; null or absent: not stated
  kitchenWords?: string;       // live: the seller's own word for it, such as Kitchenette
};
export type Offer = {
  seller: string;              // the site
  via?: string;                // the underlying seller when the site is a comparison site
  sellerRoom?: string;         // the seller's own room name, kept only as a source line
  room?: string;               // Room id
  base3?: number;              // fixture: total for three weekday nights, one room
  total?: number;              // live: the whole-stay total the seller gave for one room, in US dollars
  taxIn?: boolean | null;      // true: taxes in, false: taxes not included, null: not stated
  checked?: boolean;           // room details read on the seller's room page
  free?: boolean | null;       // free cancellation; null: not stated
  pricedFor?: number | null;   // live: the number of guests the seller priced this rate for
  perRoom?: boolean;           // live: the seller priced one room; the traveller asked for more than one
  left?: number | null;        // live: how many of this room the seller shows as left, when it says
  url?: string;                // live: the seller's page for this price
  go?: string;                 // live: Roam's click token for that page, issued by the server with the price
  goUntil?: number;            // live: when the token ends, in seconds since 1970
  notes?: string[];
  status: "ok" | "noreply" | "notsold";
};
export type Stay = {
  id: string; name: string; area: string; lat: number; lng: number;
  rating: number | null; scale?: 5 | 10; reviews?: number | null;
  photo?: string;              // a licensed photograph held in the library
  image?: string;              // live: the seller's own photo address, linked and never copied
  rooms: Room[]; offers: Offer[];
  circle?: { name: string; how: string; who: string };
  live?: boolean;
  type?: "hotel" | "rental";   // live: from the seller's own word for the property; a hotel when the seller gave none
  quoted?: "rooms" | "full" | "failed";      // live: whether the rooms were read at the seller
  quoteNote?: string;
  kitchenBy?: string[];                       // live: sellers that list a kitchen at this stay, by their own filter or words
  readAt?: string;                            // live: when every seller's price for this stay was last read again
  ref?: { bid: number | null; bbt: number | null; aid?: string };   // the sellers' own numbers for this stay: Booking.com property, its search price, Airbnb listing
};

export const SELLERS = ["Booking.com", "Expedia", "Hotels.com", "Agoda", "Trivago", "Airbnb"];
export const READ_TIME = "10:46 am";

export const STAYS: Stay[] = [
  {
    id: "tire", name: "Conscious Hotel The Tire Station", area: "Oud-West", lat: 52.357161, lng: 4.855356, rating: 8.6,
    photo: "tire-station-room",
    rooms: [
      { id: "q", bed: "Queen bed", queen: true, bath: "private", sleeps: 2, m2: 17 },
      { id: "s", bed: "Double bed, size not stated", queen: null, bath: "private", sleeps: 2, m2: 14 },
      { id: "f", bed: "1 queen bed and 2 single beds", queen: true, bath: "private", sleeps: 4, m2: 26 },
    ],
    offers: [
      { seller: "Booking.com", sellerRoom: "Double room", room: "q", base3: 412, taxIn: true, checked: true, free: false, status: "ok" },
      { seller: "Expedia", sellerRoom: "Standard double", room: "q", base3: 419, taxIn: true, checked: true, free: false, status: "ok" },
      { seller: "Hotels.com", sellerRoom: "Standard double", room: "q", base3: 419, taxIn: true, checked: false, free: false, status: "ok" },
      { seller: "Agoda", sellerRoom: "Small double", room: "s", base3: 389, taxIn: true, checked: false, free: false, status: "ok" },
      { seller: "Trivago", via: "the hotel's own site", sellerRoom: "Double room", room: "q", base3: 424, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Booking.com", sellerRoom: "Family room", room: "f", base3: 598, taxIn: true, checked: true, free: false, status: "ok" },
      { seller: "Expedia", sellerRoom: "Family room", room: "f", base3: 612, taxIn: true, checked: false, free: false, status: "ok" },
      { seller: "Airbnb", status: "notsold" },
    ],
  },
  {
    id: "pulitzer", name: "Pulitzer Amsterdam", area: "Canal belt", lat: 52.3728089, lng: 4.8834291, rating: 9.2,
    photo: "pulitzer-room",
    circle: { name: "Anika", how: "with partner, May 2026", who: "couple" },
    rooms: [
      { id: "k", bed: "King bed", queen: true, bath: "private", sleeps: 2, m2: 28 },
      { id: "fs", bed: "1 king bed and 1 double sofa bed", queen: true, bath: "private", sleeps: 4, m2: 52 },
    ],
    offers: [
      { seller: "Expedia", sellerRoom: "King room", room: "k", base3: 1140, taxIn: true, checked: true, free: true, status: "ok" },
      { seller: "Hotels.com", sellerRoom: "King room", room: "k", base3: 1149, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Booking.com", sellerRoom: "Classic king", room: "k", base3: 1162, taxIn: true, checked: true, free: true, status: "ok" },
      { seller: "Agoda", sellerRoom: "Classic room", room: "k", base3: 1175, taxIn: null, checked: false, free: true, status: "ok" },
      { seller: "Trivago", via: "the hotel's own site", sellerRoom: "King room", room: "k", base3: 1198, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Booking.com", sellerRoom: "Family suite", room: "fs", base3: 1890, taxIn: true, checked: true, free: true, status: "ok" },
      { seller: "Expedia", sellerRoom: "Family suite", room: "fs", base3: 1905, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Airbnb", status: "notsold" },
    ],
  },
  {
    id: "dylan", name: "The Dylan Amsterdam", area: "Nine Streets", lat: 52.3692835, lng: 4.8840074, rating: 9.4,
    photo: "dylan-loft-suite",
    rooms: [{ id: "l", bed: "King bed", queen: true, bath: "private", sleeps: 3, m2: 45 }],
    offers: [
      { seller: "Booking.com", sellerRoom: "Loft suite", room: "l", base3: 1560, taxIn: null, checked: true, free: true, status: "ok" },
      { seller: "Agoda", sellerRoom: "Loft suite", room: "l", base3: 1588, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Hotels.com", sellerRoom: "Loft suite", room: "l", base3: 1604, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Expedia", status: "noreply" },
      { seller: "Trivago", via: "Booking.com", sellerRoom: "Loft suite", room: "l", base3: 1560, taxIn: null, checked: false, free: true, status: "ok" },
      { seller: "Airbnb", status: "notsold" },
    ],
  },
  {
    id: "generator", name: "Generator Amsterdam", area: "Oost", lat: 52.3609599, lng: 4.9187035, rating: 8.1,
    photo: "generator-twin-room",
    rooms: [
      { id: "t", bed: "2 single beds", queen: false, bath: "private", sleeps: 2, m2: 14 },
      { id: "ts", bed: "2 single beds", queen: false, bath: "shared", sleeps: 2, m2: 12 },
      { id: "qd", bed: "4 single beds", queen: false, bath: null, sleeps: 4, m2: 20 },
    ],
    offers: [
      { seller: "Booking.com", sellerRoom: "Private twin room", room: "t", base3: 318, taxIn: true, checked: true, free: true, status: "ok" },
      { seller: "Agoda", sellerRoom: "Twin private", room: "t", base3: 322, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Trivago", via: "Agoda", sellerRoom: "Twin private", room: "t", base3: 325, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Expedia", sellerRoom: "Twin room", room: "t", base3: 331, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Hotels.com", sellerRoom: "Twin room", room: "t", base3: 331, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Booking.com", sellerRoom: "Twin room, shared bathroom", room: "ts", base3: 246, taxIn: true, checked: true, free: true, status: "ok" },
      { seller: "Booking.com", sellerRoom: "Private quad room", room: "qd", base3: 486, taxIn: true, checked: false, free: true, status: "ok" },
      { seller: "Airbnb", status: "notsold" },
    ],
  },
];

export const STAY = Object.fromEntries(STAYS.map((s) => [s.id, s])) as Record<string, Stay>;

// The example trip offered as a Resume card after Load example. Nothing here fills a field until the traveller taps Resume.
export const EXAMPLE = {
  place: "Amsterdam", checkIn: "2026-12-21", checkOut: "2026-12-24", adults: 2, children: 0, rooms: 1,
  want: ["queen", "bath", "r8"] as const, anchor: "dam" as const,
};

export const MEMBERSHIPS = [
  "Chase Travel", "Capital One Travel", "Amex Travel", "Expedia member", "Booking.com Genius",
  "Marriott Bonvoy", "Hilton Honors", "Costco Travel", "AAA or CAA",
];
