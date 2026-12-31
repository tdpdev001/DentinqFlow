export const site = {
  name: 'DentiqFlow',
  tagline: 'Implant and cosmetic dental studio',
  phone: '020 7946 0321',
  phoneHref: 'tel:+442079460321',
  email: 'hello@dentiqflow.com',
  address: {
    line1: '18 Marylebone Lane',
    line2: 'London W1U 2PQ',
  },
  hours: 'Mon to Sat, 8am to 7pm',
};

export type NavLink = {
  label: string;
  to: string;
  /** true when the link targets a section on the home page */
  hash?: boolean;
};

export const navLinks: NavLink[] = [
  { label: 'About', to: '/about' },
  { label: 'Treatments', to: '/#treatments', hash: true },
  { label: 'Technology', to: '/#technology', hash: true },
  { label: 'Results', to: '/#results', hash: true },
  { label: 'Contact', to: '/contact' },
];

const teamAvatars = [
  { src: '/images/avatars/avatar-1.jpg', alt: '' },
  { src: '/images/avatars/avatar-2.jpg', alt: '' },
  { src: '/images/avatars/avatar-3.jpg', alt: '' },
];

export const heroContent = {
  eyebrow: site.tagline,
  words: {
    idle: 'Plaque.',
    active: 'Brilliant.',
  },
  title: 'Brilliant smiles, gently made.',
  cta: { label: 'Book a visit', href: '#book' },
  trust: {
    rating: '4.9 average rating',
    reviews: '1,200+ patient reviews',
    avatars: teamAvatars,
  },
};

export const aboutContent = {
  eyebrow: `About ${site.name}`,
  image: {
    src: '/images/about/studio.jpg',
    alt: 'Dentist checking a smiling patient in a bright treatment room',
    caption: 'Open six days a week',
  },
  team: {
    name: 'Dr. Maya Shah and team',
    detail: '14 specialists, one calm studio',
    avatars: teamAvatars,
  },
  /** Statement split so the middle phrase can carry the accent colour. */
  statement: {
    before: 'We believe great dentistry should feel',
    accent: 'calm, honest and quietly brilliant.',
    after:
      'Every plan starts with a 3D scan and a real conversation, so you leave with a smile that looks and feels completely yours.',
  },
  promises: ['Numbing gel as standard', 'Fixed price plans', 'Same-week appointments'],
};

export const treatmentsContent = {
  title: 'One studio for every smile.',
  cards: [
    {
      slug: 'dental-implants', title: 'Dental implants', duration: '2 to 3 visits',
      description: 'Fixed teeth that look, feel and bite like your own.',
      image: 'implants', alt: 'A technician shaping a dental prosthesis',
    },
    {
      slug: 'clear-aligners', title: 'Clear aligners', duration: '6 to 18 months',
      description: 'Straighten your smile with near invisible trays.',
      image: 'aligners', alt: 'A patient fitting a clear aligner',
    },
    {
      slug: 'veneers', title: 'Veneers and whitening', duration: '2 visits',
      description: 'Porcelain and polish, designed around your face.',
      image: 'veneers', alt: 'Close-up of a bright smile',
    },
    {
      slug: 'family-care', title: 'Family care', duration: '45 minutes',
      description: 'Gentle check-ups and hygiene for every age.',
      image: 'family', alt: 'A smiling child with face paint',
    },
  ],
  consultation: {
    label: 'Free smile chat',
    title: 'Not sure where to start?',
    description: 'Book a free 15 minute chat and we will plan the right treatment with you.',
  },
};

export const technologyContent = {
  title: 'Planned in 3D, before we touch a tooth.',
  steps: [
    {
      image: 'scan',
      alt: 'Digital dental X-rays on a monitor',
      caption: '3D scan',
      title: 'A 3D scan in two minutes',
      description: 'No goo trays and no guesswork. A low-dose scan maps every tooth and root.',
      points: ['Low-dose digital X-ray', 'No messy impression trays', 'Results on screen in minutes'],
      tag: '2 minute scan',
    },
    {
      image: 'plan',
      alt: 'A dentist reviewing an X-ray with a patient',
      caption: 'Digital plan',
      title: 'See your smile before we start',
      description: 'We design your treatment on screen and walk you through the result, step by step.',
      points: ['Preview your new smile', 'Clear timeline and fixed price', 'Change anything before we start'],
      tag: 'Digital smile preview',
    },
    {
      image: 'craft',
      alt: 'A dental technician polishing a prosthesis',
      caption: 'Crafted crown',
      title: 'Crafted and placed with precision',
      description: 'Crowns and aligners are made from your plan, then fitted gently, often the same day.',
      points: ['Crowns milled in our studio', 'Numbing gel as standard', 'Same-day fit for most crowns'],
      tag: 'Same-day crowns',
    },
  ],
};
