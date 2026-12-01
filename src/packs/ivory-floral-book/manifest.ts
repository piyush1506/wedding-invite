import type { PackManifest } from '../../types/invitation';

const manifest: PackManifest = {
  id: 'ivory-floral-book',
  name: 'Ivory Floral Card Book',
  slug: 'ivory-floral-book',
  description:
    'An ivory & gold floral wedding card where real card pages flip one by one: Save the Date cover, Bride & Groom details, Ceremonies, Live Countdown & Venue, and RSVP & Wishes.',
  version: '1.0.0',
  required_fonts: [
    'Cormorant Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500',
    'Tiro Devanagari Hindi:ital@0',
    'Cinzel:wght@500;600;700',
    'Great Vibes:ital@0',
  ],
  features: ['rsvp', 'wishes', 'countdown', 'timeline', 'story', 'family', 'music'],
  category: 'wedding',
  section_count: 5,
};

export default manifest;
