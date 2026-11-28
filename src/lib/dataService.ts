import type {
  EventDetails,
  EventRecord,
  GuestRecord,
  RSVPData,
  WishRecord,
} from '../types/invitation';

const STORE_KEY = 'utsavy_multi_guest_store_v1';

interface StoreState {
  events: EventRecord[];
  guests: GuestRecord[];
  wishes: WishRecord[];
}

export function getSeedDetails(): EventDetails {
  return {
    bride_name: 'Ishu',
    groom_name: 'Manas',
    bride_full_name: 'Ishu Jain',
    groom_full_name: 'Manas Jain',
    display_order: 'bride',
    family_sign: 'Patni & Jain Families',
    wedding_date: '2026-11-15',
    wedding_time: '05:15 PM',
    venue_name: 'Kasturi Bagh',
    venue_city: 'Jaipur',
    venue_map_url: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
    tradition: 'jain',
    guest_quote: 'Some moments are too precious to celebrate without the people we love.',
    invite_lead: 'With the blessings of our elders, we cordially invite you to the wedding celebrations of',
    closing_note:
      "our story is complete only with you in it. We can't wait to begin our forever with you beside us.",
    story_start_place: 'Jaipur',
    story_start_place_hindi: 'जयपुर',
    story_end_place: 'Chaksu',
    story_end_place_hindi: 'चाकसू',
    story_note_1: 'Do dil, ek kahaani',
    story_note_2: 'Pyaar ke rang hazaar',
    story_note_3: 'Saath janmon ka vaada',
    story_photos: [
      { image: '/assets/gulabi-patrika/story-1.jpg', caption: 'Where our story began' },
      { image: '/assets/gulabi-patrika/story-2.jpg', caption: 'Golden hour in the Pink City' },
      { image: '/assets/gulabi-patrika/story-3.jpg', caption: 'Laughter & promises' },
      { image: '/assets/gulabi-patrika/story-4.jpg', caption: 'Hand in hand, always' },
      { image: '/assets/gulabi-patrika/story-5.jpg', caption: 'Forever starts in Chaksu' },
    ],
    bride_family: {
      father_name: 'Shri Mukesh Jain',
      mother_name: 'Smt. Shilpa Jain',
      family_photo: '/assets/gulabi-patrika/family-bride.jpg',
      members: [],
    },
    groom_family: {
      father_name: 'Shri Virendra Kumar Jain',
      mother_name: 'Smt. Shashi Jain',
      family_photo: '/assets/gulabi-patrika/family-groom.jpg',
      members: [],
    },
    events: [
      {
        id: 'ev-haldi',
        name: 'Haldi & Happiness',
        hindi_name: 'हल्दी',
        event_type: 'haldi',
        event_date: '2026-11-14',
        time: '10:00 AM',
        venue: 'Kasturi Bagh',
        map_link: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
        note: 'A beautiful, age-old tradition symbolizing purity, prosperity & blessings for a blissful married life.',
        image: '/assets/gulabi-patrika/ev-haldi.jpg',
      },
      {
        id: 'ev-sangeet',
        name: 'Sagai & Sangeet',
        hindi_name: 'सगाई और संगीत',
        event_type: 'sangeet',
        event_date: '2026-11-14',
        time: '04:30 PM',
        venue: 'Abhaneri',
        map_link: 'https://maps.app.goo.gl/DnpL4nc1FqJdt7QM7',
        note: '"The Sagai marks the auspicious beginning of a lifelong bond, where families unite, blessings are bestowed, and the joy of Sangeet fills the air with music, love, and celebration."',
        image: '/assets/gulabi-patrika/ev-sangeet.jpg',
      },
      {
        id: 'ev-baarat',
        name: 'Baarat Swagat',
        hindi_name: 'बारात स्वागत',
        event_type: 'others',
        event_date: '2026-11-15',
        time: '10:00 AM',
        venue: 'Kasturi Bagh',
        map_link: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
        note: "The Baraat marks the groom's joyous journey to the bride's doorstep, where the sacred Toran ritual welcomes him with blessings.",
        image: '/assets/gulabi-patrika/ev-others.jpg',
      },
      {
        id: 'ev-phere',
        name: 'Saat Vachan',
        hindi_name: 'सात वचन',
        event_type: 'wedding_pheras',
        event_date: '2026-11-15',
        time: '11:15 AM',
        venue: 'Kasturi Bagh',
        map_link: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
        note: 'Seven sacred vows around the holy fire, binding the couple in a lifelong commitment of love, trust, and togetherness.',
        image: '/assets/gulabi-patrika/ev-phere.jpg',
      },
      {
        id: 'ev-reception',
        name: 'Reception',
        hindi_name: 'स्वागत समारोह',
        event_type: 'reception',
        event_date: '2026-11-15',
        time: '05:15 PM',
        venue: 'Kasturi Bagh',
        map_link: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
        note: "A grand celebration of love and togetherness, the Reception marks the beginning of the couple's new chapter, surrounded by the blessings of elders, the warmth of family, and the joy of cherished moments.",
        image: '/assets/gulabi-patrika/ev-reception.jpg',
      },
    ],
    contacts: [
      { name: 'Mukesh Jain', role: "Bride's Family", phone: '9351411158' },
      { name: 'Deepak Jain', role: "Groom's Family", phone: '9351439542' },
    ],
    music: { enabled: true, music_url: '/assets/gulabi-patrika/wedding-music.mp3', start_time: 0 },
    artwork: {
      hawa_mahal: '/assets/gulabi-patrika/hawa-mahal.png',
      hero_sky: '/assets/gulabi-patrika/hero-sky.jpg',
      opening_bg: '/assets/gulabi-patrika/hawa-mahal.png',
      deity_mahavir: '/assets/gulabi-patrika/deity-mahavir.jpg',
      deity_ganesh: '/assets/gulabi-patrika/deity-ganesh.jpg',
      palace_skyline: '/assets/gulabi-patrika/palace-skyline.jpg',
      palace_wall: '/assets/gulabi-patrika/palace-wall.jpg',
      patrika_gate: '/assets/gulabi-patrika/patrika-gate.jpg',
      family_arch: '/assets/gulabi-patrika/family-arch.jpg',
      amer_fort: '/assets/gulabi-patrika/amer-fort.jpg',
    },
    invitation_message_template:
      'Dear {guest-name},\n🙏 JAI JINENDRA 🙏\nWith hearts full of love, we warmly invite you to celebrate the wedding of Ishu & Manas!\n💌 Personal Invitation:\n{unique-link}',
  };
}

const DEFAULT_STORE: StoreState = {
  events: [
    {
      id: '9175896d-9945-48a3-9b91-07224bd601c7',
      custom_event_id: 'XUMR1',
      name: "Ishu & Manas's Wedding",
      pack_slug: 'gulabi-patrika',
      function_access_mode: 'per_guest',
      wishes_enabled: true,
      allow_rsvp_edit: true,
      details: getSeedDetails(),
    },
  ],
  guests: [
    {
      id: 'guest-13w',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      custom_guest_id: '13W',
      name: 'DEEPAK GODHA',
      mobile_number: '',
      viewed: false,
      accepted: false,
      view_count: 0,
      rsvp_data: null,
      allowed_ceremony_ids: ['ev-sangeet', 'ev-reception'],
    },
    {
      id: 'guest-24k',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      custom_guest_id: '24K',
      name: 'RAHUL SHARMA & FAMILY',
      mobile_number: '',
      viewed: false,
      accepted: false,
      view_count: 0,
      rsvp_data: null,
      allowed_ceremony_ids: ['ev-haldi', 'ev-sangeet', 'ev-baarat', 'ev-phere', 'ev-reception'],
    },
  ],
  wishes: [
    {
      id: 'w-1',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      guest_name: 'Nani Ji',
      message: 'May your home always be filled with laughter, love and the fragrance of fresh jasmine. Sada sukhi raho!',
      created_at: new Date().toISOString(),
      approved: true,
    },
    {
      id: 'w-2',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      guest_name: 'Rohan & Priya',
      message: 'Two beautiful souls, one beautiful journey. Wishing you a lifetime of adventures together.',
      created_at: new Date().toISOString(),
      approved: true,
    },
    {
      id: 'w-3',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      guest_name: 'Patni Family',
      message: 'With hearts full of love, joy and blessings for a lifetime of togetherness!',
      created_at: new Date().toISOString(),
      approved: true,
    },
  ],
};

function readStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_STORE);
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed.events?.length) return structuredClone(DEFAULT_STORE);
    parsed.events.forEach((ev) => {
      const art = ev.details.artwork || {};
      if (!art.hawa_mahal || art.hawa_mahal === '/assets/gulabi-patrika/hawa-mahal.jpg') {
        art.hawa_mahal = '/assets/gulabi-patrika/hawa-mahal.png';
      }
      if (!art.opening_bg || art.opening_bg === '/assets/gulabi-patrika/hawa-mahal.jpg') {
        art.opening_bg = '/assets/gulabi-patrika/hawa-mahal.png';
      }
      if (!art.hero_sky) {
        art.hero_sky = '/assets/gulabi-patrika/hero-sky.jpg';
      }
      ev.details.artwork = art;
      if (!ev.details.music?.music_url) {
        ev.details.music = {
          enabled: ev.details.music?.enabled ?? true,
          start_time: ev.details.music?.start_time ?? 0,
          music_url: '/assets/gulabi-patrika/wedding-music.mp3',
        };
      }
    });
    return parsed;
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(next: StoreState): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(next));
}

/** Optional Supabase REST bridge when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured */
const SUPA_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPA_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const isSupabaseConfigured = Boolean(SUPA_URL && SUPA_KEY);

export function generateShortCode(len = 3): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const dataService = {
  getAllEvents(): EventRecord[] {
    return readStore().events;
  },

  getEventByCode(code: string): EventRecord | null {
    const norm = code.trim().toUpperCase();
    return (
      readStore().events.find(
        (e) => e.custom_event_id.toUpperCase() === norm || e.id.toUpperCase() === norm
      ) || null
    );
  },

  getGuestByCode(eventId: string, guestCode: string): GuestRecord | null {
    const norm = guestCode.trim().toUpperCase();
    return (
      readStore().guests.find(
        (g) =>
          g.event_id === eventId &&
          (g.custom_guest_id.toUpperCase() === norm || g.id.toUpperCase() === norm)
      ) || null
    );
  },

  getGuestsForEvent(eventId: string): GuestRecord[] {
    return readStore().guests.filter((g) => g.event_id === eventId);
  },

  getWishesForEvent(eventId: string): WishRecord[] {
    return readStore().wishes.filter((w) => w.event_id === eventId && w.approved);
  },

  updateEventDetails(eventId: string, details: EventDetails): EventRecord | null {
    const store = readStore();
    const idx = store.events.findIndex((e) => e.id === eventId);
    if (idx < 0) return null;
    store.events[idx] = {
      ...store.events[idx],
      name: `${details.bride_name} & ${details.groom_name}'s Wedding`,
      details,
    };
    writeStore(store);
    return store.events[idx];
  },

  setFunctionAccessMode(eventId: string, mode: 'all' | 'per_guest'): void {
    const store = readStore();
    const ev = store.events.find((e) => e.id === eventId);
    if (!ev) return;
    ev.function_access_mode = mode;
    writeStore(store);
  },

  upsertGuest(
    eventId: string,
    payload: {
      id?: string;
      name: string;
      mobile_number?: string;
      custom_guest_id?: string;
      allowed_ceremony_ids: string[];
    }
  ): GuestRecord {
    const store = readStore();
    if (payload.id) {
      const idx = store.guests.findIndex((g) => g.id === payload.id);
      if (idx >= 0) {
        store.guests[idx] = {
          ...store.guests[idx],
          name: payload.name,
          mobile_number: payload.mobile_number || '',
          custom_guest_id: payload.custom_guest_id || store.guests[idx].custom_guest_id,
          allowed_ceremony_ids: payload.allowed_ceremony_ids,
        };
        writeStore(store);
        return store.guests[idx];
      }
    }

    let code = (payload.custom_guest_id || generateShortCode(3)).toUpperCase();
    while (store.guests.some((g) => g.event_id === eventId && g.custom_guest_id === code)) {
      code = generateShortCode(3);
    }

    const created: GuestRecord = {
      id: `guest-${Date.now().toString(36)}`,
      event_id: eventId,
      custom_guest_id: code,
      name: payload.name,
      mobile_number: payload.mobile_number || '',
      viewed: false,
      accepted: false,
      view_count: 0,
      rsvp_data: null,
      allowed_ceremony_ids: payload.allowed_ceremony_ids,
    };
    store.guests.push(created);
    writeStore(store);
    return created;
  },

  deleteGuest(guestId: string): void {
    const store = readStore();
    store.guests = store.guests.filter((g) => g.id !== guestId);
    writeStore(store);
  },

  markGuestViewed(guestId: string): GuestRecord | null {
    const store = readStore();
    const g = store.guests.find((x) => x.id === guestId);
    if (!g) return null;
    g.viewed = true;
    g.viewed_at = g.viewed_at || new Date().toISOString();
    g.view_count = (g.view_count || 0) + 1;
    writeStore(store);
    return g;
  },

  acceptInvitation(guestId: string, rsvpData?: RSVPData): GuestRecord | null {
    const store = readStore();
    const g = store.guests.find((x) => x.id === guestId);
    if (!g) return null;
    g.accepted = true;
    g.accepted_at = g.accepted_at || new Date().toISOString();
    if (rsvpData) {
      g.rsvp_data = { ...rsvpData, submitted_at: new Date().toISOString() };
    }
    writeStore(store);
    return g;
  },

  addWish(eventId: string, guestId: string, guestName: string, message: string): WishRecord {
    const store = readStore();
    const wish: WishRecord = {
      id: `wish-${Date.now().toString(36)}`,
      event_id: eventId,
      guest_id: guestId,
      guest_name: guestName.trim(),
      message: message.trim(),
      created_at: new Date().toISOString(),
      approved: true,
    };
    store.wishes.unshift(wish);
    writeStore(store);
    return wish;
  },

  resetDemoStore(): void {
    writeStore(structuredClone(DEFAULT_STORE));
  },
};
