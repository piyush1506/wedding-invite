import { getSeedDetails } from '../../lib/dataService';
import type { EventDetails } from '../../types/invitation';

export const schema = {
  couple: {
    bride_name: { type: 'text', label: "Bride's First Name", required: true },
    groom_name: { type: 'text', label: "Groom's First Name", required: true },
    display_order: { type: 'select', label: 'Show first', options: ['bride', 'groom'] },
    family_sign: { type: 'text', label: "Families' Signature" },
  },
  wedding: {
    tradition: { type: 'select', label: 'Tradition', options: ['jain', 'hindu'] },
    wedding_date: { type: 'date', label: 'Wedding Date', required: true },
    wedding_time: { type: 'time', label: 'Wedding Time' },
    venue_name: { type: 'text', label: 'Venue', required: true },
    venue_city: { type: 'text', label: 'City', required: true },
    venue_map_url: { type: 'text', label: 'Google Maps Link' },
  },
  events: {
    type: 'array',
    label: 'Ceremonies',
  },
  family: {
    bride_family: { type: 'object', label: "Bride's Family" },
    groom_family: { type: 'object', label: "Groom's Family" },
  },
  story: {
    story_photos: { type: 'array', label: 'Runway Photos' },
  },
  music: {
    type: 'object',
    label: 'Background Music',
  },
};

export function getDefaultData(): EventDetails {
  return getSeedDetails();
}
