/**
 * AZUMASAMA — Central Demo Data File
 * Swap any text, image path, video URL, track, show date, or booking contact here.
 */

export const artistData = {
  name: 'Azumasama',
  brandParts: {
    first: 'Azuma',
    second: 'sama',
  },
  tagline: 'Midnight frequencies. Unfiltered sound.',
  logo: '/logo.png',

  // Drop your own looping .mp4 into `public/hero-video.mp4` and it plays automatically!
  // Until then, the atmospheric stage backdrop + `hero-poster.jpg` runs seamlessly.
  hero: {
    videoSrc: '/hero-video.mp4',
    posterImage: '/images/hero-poster.jpg',
    topLeftLink: { label: 'MUSIC', to: '/#music' },
    topRightLink: { label: 'SHOP', to: '/shop' },
  },

  // Fullscreen menu triggered by clicking the bottom-center Azumasama Logo Button
  menuLinks: [
    { label: 'HOME', to: '/' },
    { label: 'MUSIC', to: '/#music' },
    { label: 'VIDEOS', to: '/#latest' },
    { label: 'SHOWS', to: '/#shows' },
    { label: 'GALLERY', to: '/#gallery' },
    { label: 'SHOP', to: '/shop' },
    { label: 'BOOKINGS', to: '/bookings' },
  ],

  // Section 2 — Featured / Latest Release (Kweku Smoke layout)
  latestRelease: {
    kicker: 'LATEST RELEASE',
    titleFirst: 'Cold',
    titleAccent: 'Horizon',
    meta: 'Official music video · Out everywhere now',
    description:
      'Shot after midnight across rain-slicked rooftops — the lead visual from the upcoming Cold Season project.',
    thumbnail: '/images/latest-video-thumb.jpg',
    // Replace with your real YouTube embed URL (e.g. 'https://www.youtube.com/embed/VIDEO_ID?autoplay=1')
    youtubeEmbedUrl: '',
    // Optional local video preview fallback when youtubeEmbedUrl is empty
    localVideoUrl: '/hero-video.mp4',
    ctaLabel: 'All music',
    ctaHref: '#music',
  },

  // Section 3 — Infinite Serif Marquee (alternates white & electric cyan)
  marqueeTracks: [
    'Cold Horizon',
    'No Static',
    'Blue Hour',
    'Heavy Crown',
    'Late Night Drift',
    'Zero Gravity',
    'Subzero',
    'Afterglow',
    'Midnight Pulse',
    'Silent Thunder',
  ],

  // Section 4 — Discography Deck, Streaming Platforms & Interactive Tracklist
  releases: [
    {
      id: 'rel-1',
      title: 'Cold Season',
      type: 'Album',
      year: '2026',
      tracksCount: '12 Tracks',
      cover: '/images/album-1.jpg',
      streamUrl: '#music',
    },
    {
      id: 'rel-2',
      title: 'Liquid Chrome',
      type: 'EP',
      year: '2025',
      tracksCount: '6 Tracks',
      cover: '/images/album-2.jpg',
      streamUrl: '#music',
    },
    {
      id: 'rel-3',
      title: 'Blue Hour (Deluxe)',
      type: 'Single',
      year: '2025',
      tracksCount: '2 Tracks',
      cover: '/images/album-3.jpg',
      streamUrl: '#music',
    },
    {
      id: 'rel-4',
      title: 'Cold Horizon',
      type: 'Single',
      year: '2026',
      tracksCount: '1 Track',
      cover: '/images/latest-video-thumb.jpg',
      streamUrl: '#music',
    },
    {
      id: 'rel-5',
      title: 'Live at the Dome',
      type: 'Live Session',
      year: '2026',
      tracksCount: '8 Tracks',
      cover: '/images/spotlight-concert.jpg',
      streamUrl: '#music',
    },
  ],

  streamingPlatforms: [
    { name: 'Spotify', url: 'https://open.spotify.com' },
    { name: 'Apple Music', url: 'https://music.apple.com' },
    { name: 'YouTube Music', url: 'https://music.youtube.com' },
    { name: 'Audiomack', url: 'https://audiomack.com' },
    { name: 'Boomplay', url: 'https://www.boomplay.com' },
    { name: 'SoundCloud', url: 'https://soundcloud.com' },
    { name: 'TIDAL', url: 'https://tidal.com' },
    { name: 'Deezer', url: 'https://www.deezer.com' },
  ],

  featuredTracks: [
    {
      number: '01',
      title: 'Cold Horizon',
      feat: 'Solo',
      duration: '3:24',
      bpm: '128 BPM',
      album: 'Cold Season',
      cover: '/images/album-1.jpg',
      // Optional MP3 preview path in /public/audio/
      audioSrc: '',
    },
    {
      number: '02',
      title: 'No Static',
      feat: 'Prod. by Azumasama',
      duration: '2:58',
      bpm: '140 BPM',
      album: 'Cold Season',
      cover: '/images/album-2.jpg',
      audioSrc: '',
    },
    {
      number: '03',
      title: 'Blue Hour',
      feat: 'ft. Midnight Choir',
      duration: '4:05',
      bpm: '96 BPM',
      album: 'Blue Hour',
      cover: '/images/album-3.jpg',
      audioSrc: '',
    },
    {
      number: '04',
      title: 'Heavy Crown',
      feat: 'Solo',
      duration: '3:12',
      bpm: '134 BPM',
      album: 'Cold Season',
      cover: '/images/album-1.jpg',
      audioSrc: '',
    },
    {
      number: '05',
      title: 'Late Night Drift',
      feat: 'Live Version',
      duration: '3:48',
      bpm: '112 BPM',
      album: 'Liquid Chrome',
      cover: '/images/album-2.jpg',
      audioSrc: '',
    },
  ],

  // Section 5 — Upcoming Shows / Tour List (Kweku Smoke editorial ruled rows)
  shows: [
    {
      id: 'show-1',
      date: 'Fri 29 Jan 2027',
      city: 'Accra',
      venue: 'Untamed Empire · Cold Season Listening & Live Set · 8:00 PM',
      status: 'Tickets',
      ticketUrl: '#bookings',
    },
    {
      id: 'show-2',
      date: 'Sat 13 Feb 2027',
      city: 'London',
      venue: 'O2 Academy Islington · UK Headline Night · 7:30 PM',
      status: 'Tickets',
      ticketUrl: '#bookings',
    },
    {
      id: 'show-3',
      date: 'Fri 05 Mar 2027',
      city: 'Lagos',
      venue: 'Landmark Centre · Midnight Frequencies Live · 9:00 PM',
      status: 'Limited',
      ticketUrl: '#bookings',
    },
    {
      id: 'show-4',
      date: 'Sat 27 Mar 2027',
      city: 'New York',
      venue: 'SOB’s Manhattan · North America Showcase · 8:30 PM',
      status: 'Tickets',
      ticketUrl: '#bookings',
    },
    {
      id: 'show-5',
      date: 'Thu 15 Apr 2027',
      city: 'Toronto',
      venue: 'Velvet Underground · Special Guest Appearance · 9:00 PM',
      status: 'Sold Out',
      ticketUrl: '#bookings',
    },
  ],

  // Section 6 — Flagship Event / Headline Concert Spotlight (Kweku Smoke Revival band)
  spotlight: {
    kicker: 'THE EXPERIENCE',
    titleAccent: 'Cold Season',
    titleRest: 'Live 2027',
    description:
      'An immersive audio-visual headline experience uniting custom stage architecture, live instrumentation, and the full Cold Season catalogue under one roof.',
    image: '/images/spotlight-concert.jpg',
    ctaLabel: 'Book for your city',
    ctaHref: '/bookings',
  },

  // Shop Page — Official Demo Merch Drop
  shopItems: [
    {
      id: 'merch-1',
      name: 'Azumasama Mascot Heavyweight Tee',
      category: 'Apparel',
      price: 55,
      badge: 'New Drop',
      sizes: ['S', 'M', 'L', 'XL'],
      image: '/logo.png',
      isMascotArt: true,
      description: '300gsm washed jet-black cotton tee featuring the oversized Azumasama cyan emblem print.',
    },
    {
      id: 'merch-2',
      name: 'Cold Season Tour Hoodie',
      category: 'Outerwear',
      price: 120,
      badge: 'Limited',
      sizes: ['S', 'M', 'L', 'XL'],
      image: '/images/album-1.jpg',
      description: 'Boxy French terry pullover with puff-printed Cold Season monolith artwork and cyan sleeve hits.',
    },
    {
      id: 'merch-3',
      name: 'Signature Ribbed Beanie',
      category: 'Headwear',
      price: 40,
      badge: 'Signature',
      sizes: ['OS'],
      image: '/images/album-2.jpg',
      description: 'Deep navy fisherman-rib knit beanie inspired directly by the Azumasama mascot silhouette.',
    },
    {
      id: 'merch-4',
      name: 'Cold Season — 180g Ice Cyan Vinyl',
      category: 'Music',
      price: 38,
      badge: 'Pre-Order',
      sizes: ['12" LP'],
      image: '/images/album-3.jpg',
      description: 'Limited translucent electric-cyan pressing with gatefold lyric booklet and poster insert.',
    },
  ],

  // Section 7 — Photo Gallery Strip (4:5 portraits, color + B&W rhythm)
  gallery: [
    {
      id: 'gal-1',
      src: '/images/gallery-1.jpg',
      caption: 'Stage Haze · Main Set',
      location: 'Accra, 2026',
    },
    {
      id: 'gal-2',
      src: '/images/gallery-2.jpg',
      caption: '3AM Session · Studio B',
      location: 'Behind the Mic',
    },
    {
      id: 'gal-3',
      src: '/images/gallery-3.jpg',
      caption: 'Blue Room Mixing',
      location: 'Cold Season Sessions',
    },
    {
      id: 'gal-4',
      src: '/images/gallery-4.jpg',
      caption: 'Crowd Energy · Encore',
      location: 'Live Tour Archive',
    },
  ],

  // Section 8 — Booking CTA & Management Details
  booking: {
    statementPrefix: 'Bring Azumasama to your',
    statementAccent: 'stage',
    kicker: 'BOOKINGS & MANAGEMENT',
    headingPrefix: 'Let’s make it',
    headingAccent: 'happen',
    intro:
      'For festival slots, headline concerts, club appearances, private events, or brand partnerships, submit your event details below. Management responds to all verified inquiries within 48 hours.',
    note: 'Please include tentative dates, venue capacity, and city so our team can confirm routing and availability quickly.',
    contacts: [
      { label: 'Bookings', value: 'bookings@azumasama.com', href: 'mailto:bookings@azumasama.com' },
      { label: 'Management', value: 'mgmt@azumasama.com', href: 'mailto:mgmt@azumasama.com' },
      { label: 'Press & Media', value: 'press@azumasama.com', href: 'mailto:press@azumasama.com' },
    ],
    eventTypes: [
      'Concert or festival',
      'Club night / Afterparty',
      'Corporate or brand appearance',
      'University / Campus show',
      'Private event',
    ],
  },

  // Section 9 — Socials & Footer
  socials: [
    { label: '@azumasama', platform: 'Instagram', url: 'https://instagram.com' },
    { label: 'YouTube', platform: 'YouTube', url: 'https://youtube.com' },
    { label: 'Spotify', platform: 'Spotify', url: 'https://open.spotify.com' },
    { label: 'X / Twitter', platform: 'X', url: 'https://x.com' },
    { label: 'TikTok', platform: 'TikTok', url: 'https://tiktok.com' },
  ],
  copyrightYear: '2026',
}
