export const CATEGORIES = [
  'All Goods',
  'Brand & 3D',
  'UI/UX & SaaS',
  'Posters & Logos',
  'Manga & Art',
  'Photography',
];

export const INITIAL_PROFILE = {
  studioName: '334 Creations',
  tagline: 'WHERE IMAGINATION MEETS INNOVATION',
  creatorName: 'Konstantinos',
  alias: 'Bonez / Bonezi ’334',
  location: 'Athens, Greece',
  role: 'Multidisciplinary Designer, Illustrator & Creative Technologist',
  bio: 'Building tactile brand worlds, streetwear & product packaging (SOLNE / Cold City Dreams), AI-powered tools (AutoReach), original manga, and raw Athens visual storytelling.',
  tools: ['Figma', 'Blender / 3D', 'Photoshop', 'Illustrator', 'React / AI Dev', 'Ink & Manga'],
  avatarAssetPath: '/assets/portrait.jpg', // Can be replaced instantly via Admin drag-and-drop
  socials: [
    { label: 'Instagram', url: 'https://instagram.com/solne_official' },
    { label: 'Website', url: 'https://coldcitydreams.com' },
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'Email', url: 'mailto:hello@334creations.gr' },
  ],
  adminPin: '0334',
};

export const INITIAL_PROJECTS = [
  {
    id: 'solne-eyewear',
    title: 'SOLNE — Futuristic Eyewear & 3D Product Series',
    category: 'Brand & 3D',
    year: '2025–2026',
    badge: 'INDUSTRIAL / 3D',
    description:
      'Wrap-around shield eyewear explorations for SOLNE in matte black, silver metallic, and bone white with vented temple geometry and dark editorial studio lighting.',
    tags: ['Product Design', '3D Render', 'Eyewear', 'SOLNE'],
    images: [
      { url: '/assets/solne-glasses-1.jpg', caption: 'SOLNE White Vented Shield — Studio Angle' },
      { url: '/assets/solne-glasses-2.jpg', caption: 'SOLNE Silver Wrap-Around Concept' },
      { url: '/assets/solne-glasses-3.jpg', caption: 'SOLNE Stealth Black Curved Frame' },
      { url: '/assets/solne-glasses-4.jpg', caption: 'Top-Down Frame Architecture' },
    ],
  },
  {
    id: 'solne-ccd-apparel-drink',
    title: 'Cold City Dreams — Wear The Silence & Solne Energy',
    category: 'Brand & 3D',
    year: '2026',
    badge: 'BRAND SYSTEM',
    description:
      'Complete streetwear and beverage identity under Cold City Dreams (CCD). Includes "Wear The Silence" graphic tees, hoodies, lookbook cards, and the 250ml Solne Energy / Solne An Rock aluminum can packaging.',
    tags: ['Packaging', 'Streetwear', 'Apparel', 'CCD'],
    images: [
      { url: '/assets/solne-can-front.jpg', caption: 'Solne An Rock — Front Can Packaging' },
      { url: '/assets/solne-can-back.jpg', caption: 'Solne Energy — Nutrition & Typography Back' },
      { url: '/assets/solne-hoodie-card.jpg', caption: 'Wear The Silence — Lookbook Card' },
      { url: '/assets/solne-gengar-tee.jpg', caption: 'Solne An Rock Graphic Tee' },
      { url: '/assets/solne-beaver-tee.jpg', caption: 'Cold City Dreams (334) Black Tee' },
    ],
  },
  {
    id: 'autoreach-saas',
    title: 'AutoReach — Self-Hosted AI Cold Outreach',
    category: 'UI/UX & SaaS',
    year: '2026',
    badge: 'PRODUCT / UI',
    description:
      'Open-source, self-hosted AI outreach platform that discovers businesses on Google Maps, extracts leads, and writes personalized emails in English or Greek. Designed logo marks, mobile marketing mockups, and web landing UI.',
    tags: ['SaaS UI', 'Mobile App', 'Branding', 'AI Automation'],
    images: [
      { url: '/assets/autoreach-web.jpg', caption: 'AutoReach Web Landing Hero' },
      { url: '/assets/autoreach-mobile-1.jpg', caption: 'Mobile Showcase — Never Miss a Lead' },
      { url: '/assets/autoreach-mobile-2.jpg', caption: 'Mobile Showcase — Automate Outreach' },
      { url: '/assets/autoreach-logo.jpg', caption: 'AutoReach Network Logo Identity' },
    ],
  },
  {
    id: 'asarkos-athens-2025',
    title: 'Άσαρκος: Στη Σκιά των Θρύλων — Athens Poster & Live',
    category: 'Posters & Logos',
    year: '2025',
    badge: 'EVENT / PRINT',
    description:
      'Key visual poster design and live concert photography for Άσαρκος at Ιντρίγκα, Athens (2025), capturing stage beams, Gate 23 / RTM crowd energy, and monochrome/blue atmosphere.',
    tags: ['Poster Design', 'Live Music', 'Athens', 'Concert Photo'],
    images: [
      { url: '/assets/asarkos-poster.jpg', caption: 'Official Event Poster — Athens | Ιντρίγκα | 2025' },
      { url: '/assets/asarkos-live-1.jpg', caption: 'Stage Spotlight & Smoke' },
      { url: '/assets/asarkos-live-2.jpg', caption: 'Crowd & Banners — RTM / Gate 23' },
    ],
  },
  {
    id: 'logos-thumbnails',
    title: '334 Creations, Bonez Moments & Brand Marks',
    category: 'Posters & Logos',
    year: '2025–2026',
    badge: 'IDENTITY / YT',
    description:
      'Collection of creative marks and YouTube gaming visuals including the 334 Creations crest, R.C.A.C ("Thema Me Ta Panta"), TAE graffiti emblem, and Phasmophobia thumbnail.',
    tags: ['Logo Design', 'YouTube', 'Typography', 'Emblems'],
    images: [
      { url: '/assets/334-creations-logo.jpg', caption: '334 Creations — Gold Emblem' },
      { url: '/assets/bonez-phasmo.jpg', caption: 'Bonez Moments — Phasmophobia Thumbnail' },
      { url: '/assets/rcac-logo.jpg', caption: 'R.C.A.C — Thema Me Ta Panta' },
      { url: '/assets/tae-logo.jpg', caption: 'TAE — Street Emblem' },
    ],
  },
  {
    id: 'manga-and-ink',
    title: 'Town Ezra Mansion (Manga) & Ink Works',
    category: 'Manga & Art',
    year: '2025–2026',
    badge: 'ILLUSTRATION',
    description:
      'Original black-and-white manga chapters featuring Town Ezra Mansion & alleyway panels, paired with Bonezi ’334 ink lettering ("Στα Μάτια Σου Θυμό!"), "Το Τρίτο Μάτι", "Apple Beam", and architectural mural line art.',
    tags: ['Manga', 'Ink & Sketch', 'Character Art', 'Mural'],
    images: [
      { url: '/assets/manga-page-1.jpg', caption: 'Original Manga — Confrontation & SFX' },
      { url: '/assets/manga-page-2.jpg', caption: 'Town Ezra Mansion — Architecture Panels' },
      { url: '/assets/bonezi-eyes.jpg', caption: 'Στα Μάτια Σου Θυμό! — Bonezi ’334' },
      { url: '/assets/apple-beam.jpg', caption: 'Apple Beam — Character Study' },
      { url: '/assets/third-eye.jpg', caption: 'Το Τρίτο Μάτι — Ink Zine' },
      { url: '/assets/book-voyage.jpg', caption: 'Book Voyage — Line Illustration' },
    ],
  },
  {
    id: 'athens-street-photo',
    title: 'Athens After Dark & Monochrome Urban Frames',
    category: 'Photography',
    year: '2025',
    badge: 'STREET PHOTO',
    description:
      'Visual diary across Athens: empty late-night Metro cars, highway starburst trails through chain-link fences, Thissio/Monastiraki rail curves, Psyrri Little Kook, and raw street murals.',
    tags: ['Athens', 'B&W', 'Night Photography', 'Urban'],
    images: [
      { url: '/assets/athens-metro.jpg', caption: 'Athens Metro — Late Night Line' },
      { url: '/assets/athens-tracks.jpg', caption: 'Mind The Gap — B&W Rail Study' },
      { url: '/assets/athens-highway.jpg', caption: 'Highway Starburst Through Fence' },
      { url: '/assets/athens-arcade.jpg', caption: 'Neoclassical Arcade — Monochrome' },
      { url: '/assets/athens-mural.jpg', caption: 'Peeling Portrait Mural' },
      { url: '/assets/athens-graffiti.jpg', caption: 'Concrete Overpass & Graffiti' },
    ],
  },
];