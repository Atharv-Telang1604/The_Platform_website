export const SITE = {
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMBER || '918149301031',
  phone: import.meta.env.VITE_PHONE || '+91 81493 01031',
  email: import.meta.env.VITE_EMAIL || 'hello@theplatform.studio',
  instagram: import.meta.env.VITE_INSTAGRAM || 'https://www.instagram.com/theoddeven.media?igsh=b2JrN3QwcDJic3lt',
  address: 'The Platform, Kothrud & DP Road, Pune, Maharashtra, India',
  locationLabel: 'Kothrud · DP Road · Pune',
  hours: 'Mon – Sun · 9 AM – 11 PM',
  hoursNote: '24/7 access for monthly members',
  mapEmbed: 'https://maps.google.com/maps?q=The+Platform+Kothrud+Pune&hl=en&z=15&output=embed',
  directionsUrl: import.meta.env.VITE_MAPS_URL || 'https://share.google/cHbliCzyiVqEVVBh1',
  calendlyUrl: import.meta.env.VITE_CALENDLY_URL || '',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
};

export const whatsappLink = (message = 'Hi! I want to book a space at The Platform.') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;

export const GALLERY_IMAGES = [
  { src: '/gallery/gallery-1.jpg', title: 'Live Musical Performance', alt: 'Live harmonium and vocals music performance at The Platform studio stage' },
  { src: '/gallery/gallery-2.jpg', title: 'Audience & Creator Vibe', alt: 'Packed house audience enjoying a live studio performance event' },
  { src: '/gallery/gallery-3.jpg', title: 'Acoustic Trio Recording', alt: 'Acoustic musical trio performance with tabla and keyboard stage recording' },
  { src: '/gallery/gallery-4.jpg', title: 'Community Event Gathering', alt: 'Vibrant creator audience seated during an interactive studio evening' },
  { src: '/gallery/gallery-5.jpg', title: 'Stage Lighting & Vocals', alt: 'Solo classical vocals performance under vibrant blue stage lighting' },
];

export const TIME_SLOTS = [
  { label: '09:00 - 11:00', start: '09:00', end: '11:00' },
  { label: '11:00 - 13:00', start: '11:00', end: '13:00' },
  { label: '13:00 - 15:00', start: '13:00', end: '15:00' },
  { label: '15:00 - 17:00', start: '15:00', end: '17:00' },
  { label: '17:00 - 19:00', start: '17:00', end: '19:00' },
  { label: '19:00 - 21:00', start: '19:00', end: '21:00' },
];

export const INITIAL_SPACES_PRICING = [
  {
    id: 'space_performance',
    name: 'Performance',
    tagline: 'Performance-ready production space.',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    basePricePerHour: 1166,
    capacity: 15,
    description: 'Performance space with lighting, audio, and stage-ready facilities.',
    images: ['https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800'],
  },
  {
    id: 'space_podcast',
    name: 'Podcast Studio',
    tagline: 'Professional podcast studio.',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    basePricePerHour: 1166,
    capacity: 6,
    description: 'Podcast studio with soundproofing, professional mics, and recording gear.',
    images: ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'],
  },
  {
    id: 'space_coworking',
    name: 'Coworking Desk',
    tagline: 'Flexible desk access for creators.',
    duration: '2 Hours',
    price: 999,
    originalPrice: 2000,
    basePricePerHour: 499,
    capacity: 20,
    description: 'Coworking desk with fast internet, power outlets, and creative workspace.',
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
  },
  {
    id: 'space_meeting',
    name: 'Meeting Room',
    tagline: 'Private meeting room with presentation support.',
    duration: '2 Hours',
    price: 1499,
    originalPrice: 3000,
    basePricePerHour: 750,
    capacity: 8,
    description: 'Meeting room with display, conferencing, and whiteboard facilities.',
    images: ['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'],
  },
];

export const PRICING_ROWS = [
  { space: 'Performance', duration: '6 Hours', price: 6999, originalPrice: 10000 },
  { space: 'Podcast Studio', duration: '6 Hours', price: 6999, originalPrice: 10000 },
  { space: 'Coworking Desk', duration: '2 Hours', price: 999, originalPrice: 2000 },
  { space: 'Meeting Room', duration: '2 Hours', price: 1499, originalPrice: 3000 },
];

export const PRICING_PLANS = [
  {
    id: 'performance_6h',
    title: 'Performance',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    badge: 'Popular Choice',
    features: ['6 Hours full stage access', 'Stage lighting & audio tech', 'Live multi-track audio', 'RAW video delivery'],
  },
  {
    id: 'podcast_6h',
    title: 'Podcast Studio',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    badge: 'Save ₹3,001',
    features: ['6 Hours studio session', 'Full engineer support', 'Multi-cam raw 4K video', 'Beverages & Snacks'],
  },
  {
    id: 'coworking_2h',
    title: 'Coworking Desk',
    duration: '2 Hours',
    price: 999,
    originalPrice: 2000,
    badge: 'Save ₹1,001',
    features: ['2 Hours high-speed desk', 'Ultra-fast fiber internet', 'Coffee bar access', 'Quiet phone booth'],
  },
  {
    id: 'meeting_2h',
    title: 'Meeting Room',
    duration: '2 Hours',
    price: 1499,
    originalPrice: 3000,
    badge: 'Save ₹1,501',
    features: ['2 Hours private room', '4K Presentation display', 'Video conference setup', 'Whiteboard & Markers'],
  },
];

export const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    role: 'Podcast Host',
    text: 'The Platform made our audio episodes sound studio-grade, and the team helped us with every step of the recording process.',
  },
  {
    name: 'Mira Sen',
    role: 'Event Producer',
    text: 'Booking was effortless, and the stage setup was exactly what we needed for our launch event.',
  },
  {
    name: 'Rohit Kulkarni',
    role: 'Creative Entrepreneur',
    text: 'The coworking desk and meeting room are both polished and affordable. Great vibe, great service.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Where is The Platform located?',
    a: 'We operate two studios in Pune — Kothrud (Podcast, Shoots & Coworking) and DP Road (Events & Entertainment).',
  },
  {
    q: 'Do you provide editors and engineers?',
    a: 'Yes. Every podcast & performance recording session includes on-site audio/video engineer support.',
  },
  {
    q: "What's the cancellation policy?",
    a: 'Cancel or reschedule up to 24 hours before your slot for a full refund.',
  },
  {
    q: 'Can I book multiple dates at once?',
    a: 'Yes! Select multiple dates on our booking calendar and the total price automatically updates.',
  },
];
