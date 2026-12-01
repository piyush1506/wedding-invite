import type { PackManifest } from '../../types/invitation';

const manifest: PackManifest = {
  id: 'lotus-bloom',
  name: 'Lotus Bloom Sandstone Palace',
  slug: 'lotus-bloom',
  description:
    'A Rajasthani sandstone fresco & blooming lotus wedding invitation featuring a lush marigold-jasmine palace toran, painted floral arch wall, lotus-crowned ceremony cards with hanging temple bells, live countdown, RSVP, and wishes.',
  version: '1.0.0',
  required_fonts: [
    'Cormorant Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500',
    'Tiro Devanagari Hindi:ital@0',
    'Yatra One:ital@0',
    'Cinzel:wght@500;600;700',
    'Great Vibes:ital@0',
  ],
  features: ['rsvp', 'wishes', 'countdown', 'timeline', 'story', 'family', 'music'],
  category: 'wedding',
  section_count: 8,
};

export default manifest;
