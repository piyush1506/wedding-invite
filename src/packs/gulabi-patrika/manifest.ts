import type { PackManifest } from '../../types/invitation';

const manifest: PackManifest = {
  id: 'gulabi-patrika',
  name: 'Gulabi Patrika',
  slug: 'gulabi-patrika',
  description:
    'A Jaipur wedding invitation: a wax-sealed patrika opens onto Hawa Mahal, a floral gate with a countdown, framed ceremony cards, Patrika Gate, the families, a photo runway with a paper plane, RSVP and a Wishing Wall.',
  version: '1.0.0',
  required_fonts: [
    'Cormorant Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500',
    'Tiro Devanagari Hindi:ital@0',
    'Yatra One:ital@0',
    'Amita:wght@700',
    'Cinzel:wght@500;600;700',
    'Great Vibes:ital@0',
  ],
  features: ['rsvp', 'wishes', 'countdown', 'timeline', 'story', 'family', 'music'],
  category: 'wedding',
  section_count: 10,
};

export default manifest;
