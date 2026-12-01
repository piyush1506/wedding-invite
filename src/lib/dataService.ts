import type {
  EventDetails,
  EventRecord,
  GuestRecord,
  PlatformConfig,
  RSVPData,
  WeddingPlan,
  WeddingStatus,
  WishRecord,
} from '../types/invitation';

const STORE_KEY = 'utsavy_multi_guest_store_v2';
const CONFIG_KEY = 'utsavy_saas_platform_config_v1';

interface StoreState {
  events: EventRecord[];
  guests: GuestRecord[];
  wishes: WishRecord[];
}

export function getSeedDetails(): EventDetails {
  return {
    bride_name: 'Ananya',
    groom_name: 'Kabir',
    bride_full_name: 'Ananya Verma',
    groom_full_name: 'Kabir Mehra',
    display_order: 'bride',
    family_sign: 'Verma & Mehra Families',
    wedding_date: '2027-02-14',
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
      father_name: 'Shri Rajesh Verma',
      mother_name: 'Smt. Sunita Verma',
      family_photo: '/assets/gulabi-patrika/family-bride.jpg',
      members: [],
    },
    groom_family: {
      father_name: 'Shri Arvind Mehra',
      mother_name: 'Smt. Kavita Mehra',
      family_photo: '/assets/gulabi-patrika/family-groom.jpg',
      members: [],
    },
    events: [
      {
        id: 'ev-haldi',
        name: 'Haldi & Happiness',
        hindi_name: 'हल्दी',
        event_type: 'haldi',
        event_date: '2027-02-13',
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
        event_date: '2027-02-13',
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
        event_date: '2027-02-14',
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
        event_date: '2027-02-14',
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
        event_date: '2027-02-14',
        time: '05:15 PM',
        venue: 'Kasturi Bagh',
        map_link: 'https://maps.app.goo.gl/KQUgQJ9WXDkjMhHK8',
        note: "A grand celebration of love and togetherness, the Reception marks the beginning of the couple's new chapter, surrounded by the blessings of elders, the warmth of family, and the joy of cherished moments.",
        image: '/assets/gulabi-patrika/ev-reception.jpg',
      },
    ],
    contacts: [
      { name: 'Rajesh Verma', role: "Bride's Family", phone: '9829001122' },
      { name: 'Vikram Mehra', role: "Groom's Family", phone: '9829003344' },
    ],
    music: { enabled: true, music_url: '/assets/gulabi-patrika/wedding-music.mp3', start_time: 0 },
    artwork: {
      hawa_mahal: '/assets/gulabi-patrika/hawa-mahal.png',
      hero_sky: '/assets/gulabi-patrika/hero-sky.jpg',
      opening_bg: '/assets/gulabi-patrika/hawa-mahal.png',
      deity_mahavir: '/assets/gulabi-patrika/deity-mahavir.jpg',
      deity_ganesh: '/assets/gulabi-patrika/deity-ganesh.jpg',
      palace_skyline: '/assets/gulabi-patrika/palace-skyline.jpg',
      palace_wall: '/assets/lotus-bloom/sandstone-floral-wall.jpg',
      patrika_gate: '/assets/gulabi-patrika/patrika-gate.jpg',
      family_arch: '/assets/gulabi-patrika/family-arch.jpg',
      amer_fort: '/assets/gulabi-patrika/amer-fort.jpg',
    },
    invitation_message_template:
      'Dear {guest-name},\n🙏 JAI JINENDRA 🙏\nWith hearts full of love, we warmly invite you to celebrate the wedding of Ananya & Kabir!\n💌 Personal Invitation:\n{unique-link}',
  };
}

const DEFAULT_STORE: StoreState = {
  events: [
    {
      id: '9175896d-9945-48a3-9b91-07224bd601c7',
      custom_event_id: 'XUMR1',
      name: "Ananya & Kabir's Wedding",
      pack_slug: 'gulabi-patrika',
      status: 'active',
      plan: 'royal',
      host_pin: '1506',
      host_email: 'ananyakabir@example.com',
      created_at: '2026-10-01T10:00:00.000Z',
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
      name: 'AARAV KAPOOR',
      mobile_number: '',
      sent: true,
      sent_at: '2026-10-15T10:00:00.000Z',
      sent_count: 1,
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
      name: 'NEHA SINGHANIA & FAMILY',
      mobile_number: '',
      sent: false,
      sent_at: null,
      sent_count: 0,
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
      guest_name: 'Dadi Ji',
      message: 'May your home always be filled with laughter, love and the fragrance of fresh jasmine. Sada sukhi raho!',
      created_at: new Date().toISOString(),
      approved: true,
    },
    {
      id: 'w-2',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      guest_name: 'Rohan & Meera',
      message: 'Two beautiful souls, one beautiful journey. Wishing you a lifetime of adventures together.',
      created_at: new Date().toISOString(),
      approved: true,
    },
    {
      id: 'w-3',
      event_id: '9175896d-9945-48a3-9b91-07224bd601c7',
      guest_name: 'Verma Family',
      message: 'With hearts full of love, joy and blessings for a lifetime of togetherness!',
      created_at: new Date().toISOString(),
      approved: true,
    },
  ],
};

function normalizeStore(parsed: StoreState): StoreState {
  parsed.events.forEach((ev) => {
    ev.status = ev.status || 'active';
    ev.plan = ev.plan || 'royal';
    ev.host_pin = ev.host_pin || '1506';
    ev.created_at = ev.created_at || '2026-10-01T10:00:00.000Z';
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
    if (!art.palace_wall || art.palace_wall === '/assets/gulabi-patrika/palace-wall.jpg') {
      art.palace_wall = '/assets/lotus-bloom/sandstone-floral-wall.jpg';
    }
    ev.details.artwork = art;
    if (!ev.details.music?.music_url) {
      ev.details.music = {
        enabled: ev.details.music?.enabled ?? true,
        start_time: ev.details.music?.start_time ?? 0,
        music_url: '/assets/gulabi-patrika/wedding-music.mp3',
      };
    }
    if (ev.id === 'evt-ishu-manas' && ev.details.wedding_date === '2026-11-15') {
      ev.details.wedding_date = '2027-02-14';
      ev.details.events = (ev.details.events || []).map((cer) => ({
        ...cer,
        event_date:
          cer.event_date === '2026-11-14'
            ? '2027-02-13'
            : cer.event_date === '2026-11-15'
            ? '2027-02-14'
            : cer.event_date,
      }));
    }
  });
  parsed.guests = (parsed.guests || []).map((g) => ({
    ...g,
    sent: Boolean(g.sent),
    sent_count: typeof g.sent_count === 'number' ? g.sent_count : g.sent ? 1 : 0,
    view_count: typeof g.view_count === 'number' ? g.view_count : 0,
  }));
  parsed.wishes = parsed.wishes || [];
  return parsed;
}

function readStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_STORE);
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed.events?.length) return structuredClone(DEFAULT_STORE);
    return normalizeStore(parsed);
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(next: StoreState): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(next));
}

const ENV_SUPA_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
const ENV_SUPA_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';
const ENV_MASTER_PIN = (import.meta.env.VITE_MASTER_ADMIN_PIN as string | undefined) || '2026';
const ENV_CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined) || '';
const ENV_CLOUD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined) || '';
const ENV_CLOUD_FOLDER =
  (import.meta.env.VITE_CLOUDINARY_FOLDER as string | undefined) || 'gulabi-patrika';
const ENV_RAZORPAY_KEY = (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) || '';

function readConfig(): PlatformConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      return {
        master_pin: ENV_MASTER_PIN,
        cloudinary_cloud_name: ENV_CLOUD_NAME,
        cloudinary_upload_preset: ENV_CLOUD_PRESET,
        cloudinary_folder: ENV_CLOUD_FOLDER,
        razorpay_key_id: ENV_RAZORPAY_KEY,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlatformConfig>;
    return {
      master_pin: parsed.master_pin || ENV_MASTER_PIN,
      supabase_url: parsed.supabase_url || '',
      supabase_anon_key: parsed.supabase_anon_key || '',
      cloudinary_cloud_name: parsed.cloudinary_cloud_name ?? ENV_CLOUD_NAME,
      cloudinary_upload_preset: parsed.cloudinary_upload_preset ?? ENV_CLOUD_PRESET,
      cloudinary_folder: parsed.cloudinary_folder ?? ENV_CLOUD_FOLDER,
      razorpay_key_id: parsed.razorpay_key_id ?? ENV_RAZORPAY_KEY,
    };
  } catch {
    return { master_pin: ENV_MASTER_PIN };
  }
}

function getSupabaseCredentials(): { url: string; key: string } | null {
  const cfg = readConfig();
  const url = (cfg.supabase_url || ENV_SUPA_URL).trim().replace(/\/$/, '');
  const key = (cfg.supabase_anon_key || ENV_SUPA_KEY).trim();
  if (!url || !key) return null;
  return { url, key };
}

export const isSupabaseConfigured = Boolean(getSupabaseCredentials());

async function supaFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response | null> {
  const creds = getSupabaseCredentials();
  if (!creds) return null;
  try {
    const headers = new Headers(init.headers);
    headers.set('apikey', creds.key);
    headers.set('Authorization', `Bearer ${creds.key}`);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return await fetch(`${creds.url}/rest/v1/${path}`, { ...init, headers });
  } catch {
    return null;
  }
}

function mirrorUpsert(table: 'events' | 'guests' | 'wishes', row: unknown): void {
  void supaFetch(`${table}`, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify(row),
  });
}

function mirrorDelete(table: 'events' | 'guests' | 'wishes', id: string): void {
  void supaFetch(`${table}?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function generateShortCode(len = 3): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export interface EventStats {
  totalLinks: number;
  linksSent: number;
  totalSendActions: number;
  viewed: number;
  accepted: number;
  pending: number;
  totalAttending: number;
  wishesCount: number;
}

export interface PlatformStats {
  totalWeddings: number;
  activeWeddings: number;
  totalLinks: number;
  linksSent: number;
  totalViewed: number;
  totalAccepted: number;
  totalWishes: number;
}

export const dataService = {
  getPlatformConfig(): PlatformConfig {
    return readConfig();
  },

  updatePlatformConfig(patch: Partial<PlatformConfig>): PlatformConfig {
    const next: PlatformConfig = { ...readConfig(), ...patch };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    return next;
  },

  isSupabaseActive(): boolean {
    return Boolean(getSupabaseCredentials());
  },

  async testSupabaseConnection(): Promise<{ ok: boolean; message: string }> {
    const creds = getSupabaseCredentials();
    if (!creds) return { ok: false, message: 'No Supabase URL / Anon Key configured.' };
    const res = await supaFetch('events?select=id&limit=1');
    if (!res) return { ok: false, message: 'Network error reaching Supabase.' };
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, message: `HTTP ${res.status}: ${txt.slice(0, 140)}` };
    }
    return { ok: true, message: 'Connected to Supabase live database!' };
  },

  async syncFromSupabase(): Promise<boolean> {
    if (!getSupabaseCredentials()) return false;
    const [evRes, gRes, wRes] = await Promise.all([
      supaFetch('events?select=*&order=created_at.desc'),
      supaFetch('guests?select=*'),
      supaFetch('wishes?select=*&order=created_at.desc'),
    ]);
    if (!evRes?.ok || !gRes?.ok || !wRes?.ok) return false;
    const [events, guests, wishes] = await Promise.all([
      evRes.json() as Promise<EventRecord[]>,
      gRes.json() as Promise<GuestRecord[]>,
      wRes.json() as Promise<WishRecord[]>,
    ]);
    if (events.length) {
      writeStore(normalizeStore({ events, guests, wishes }));
      return true;
    }
    return false;
  },

  getAllEvents(): EventRecord[] {
    return readStore().events;
  },

  getEventById(id: string): EventRecord | null {
    return readStore().events.find((e) => e.id === id) || null;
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

  getAllWishesForEvent(eventId: string): WishRecord[] {
    return readStore().wishes.filter((w) => w.event_id === eventId);
  },

  getAllWishes(): WishRecord[] {
    return readStore().wishes;
  },

  getEventStats(eventId: string): EventStats {
    const guests = this.getGuestsForEvent(eventId);
    const wishes = this.getAllWishesForEvent(eventId);
    let linksSent = 0;
    let totalSendActions = 0;
    let viewed = 0;
    let accepted = 0;
    let totalAttending = 0;
    for (const g of guests) {
      if (g.sent) linksSent++;
      totalSendActions += g.sent_count || 0;
      if (g.viewed) viewed++;
      if (g.accepted) {
        accepted++;
        totalAttending += g.rsvp_data?.guests_count || 1;
      }
    }
    return {
      totalLinks: guests.length,
      linksSent,
      totalSendActions,
      viewed,
      accepted,
      pending: Math.max(0, guests.length - accepted),
      totalAttending,
      wishesCount: wishes.length,
    };
  },

  getPlatformStats(): PlatformStats {
    const store = readStore();
    return {
      totalWeddings: store.events.length,
      activeWeddings: store.events.filter((e) => e.status === 'active').length,
      totalLinks: store.guests.length,
      linksSent: store.guests.filter((g) => g.sent).length,
      totalViewed: store.guests.filter((g) => g.viewed).length,
      totalAccepted: store.guests.filter((g) => g.accepted).length,
      totalWishes: store.wishes.length,
    };
  },

  createEvent(payload: {
    bride_name: string;
    groom_name: string;
    custom_event_id?: string;
    tradition: 'jain' | 'hindu';
    wedding_date: string;
    venue_name: string;
    venue_city: string;
    plan?: WeddingPlan;
    pack_slug?: string;
    payment_status?: 'paid' | 'unpaid';
    host_pin?: string;
    host_email?: string;
  }): EventRecord {
    const store = readStore();
    const seed = getSeedDetails();
    const bride = payload.bride_name.trim() || 'Bride';
    const groom = payload.groom_name.trim() || 'Groom';
    let code = (
      payload.custom_event_id?.trim().replace(/[^a-zA-Z0-9]/g, '') ||
      generateShortCode(5)
    ).toUpperCase();
    while (store.events.some((e) => e.custom_event_id.toUpperCase() === code)) {
      code = generateShortCode(5);
    }
    const id = `evt-${Date.now().toString(36)}-${generateShortCode(3).toLowerCase()}`;
    const details: EventDetails = {
      ...seed,
      bride_name: bride,
      groom_name: groom,
      bride_full_name: bride,
      groom_full_name: groom,
      tradition: payload.tradition,
      wedding_date: payload.wedding_date || seed.wedding_date,
      venue_name: payload.venue_name.trim() || seed.venue_name,
      venue_city: payload.venue_city.trim() || seed.venue_city,
      invitation_message_template: `Dear {guest-name},\n🙏 Warm Blessings 🙏\nWe warmly invite you to celebrate the wedding of ${bride} & ${groom}!\n💌 Personal Invitation:\n{unique-link}`,
    };

    const created: EventRecord = {
      id,
      custom_event_id: code,
      name: `${bride} & ${groom}'s Wedding`,
      pack_slug: payload.pack_slug || 'gulabi-patrika',
      status: 'active',
      payment_status: payload.payment_status || 'unpaid',
      plan: payload.plan || 'royal',
      host_pin: (payload.host_pin || '1506').trim(),
      host_email: payload.host_email?.trim() || '',
      created_at: new Date().toISOString(),
      function_access_mode: 'per_guest',
      wishes_enabled: true,
      allow_rsvp_edit: true,
      details,
    };

    const welcomeGuest: GuestRecord = {
      id: `guest-${Date.now().toString(36)}`,
      event_id: id,
      custom_guest_id: generateShortCode(3),
      name: 'Honored Guest & Family',
      mobile_number: '',
      sent: false,
      sent_at: null,
      sent_count: 0,
      viewed: false,
      accepted: false,
      view_count: 0,
      rsvp_data: null,
      allowed_ceremony_ids: details.events.map((c) => c.id),
    };

    store.events.unshift(created);
    store.guests.push(welcomeGuest);
    writeStore(store);
    mirrorUpsert('events', created);
    mirrorUpsert('guests', welcomeGuest);
    return created;
  },

  updateEventMeta(
    eventId: string,
    patch: Partial<
      Pick<
        EventRecord,
        'status' | 'payment_status' | 'pack_slug' | 'plan' | 'host_pin' | 'host_email' | 'wishes_enabled' | 'allow_rsvp_edit' | 'function_access_mode'
      >
    >
  ): EventRecord | null {
    const store = readStore();
    const idx = store.events.findIndex((e) => e.id === eventId);
    if (idx < 0) return null;
    store.events[idx] = { ...store.events[idx], ...patch };
    writeStore(store);
    mirrorUpsert('events', store.events[idx]);
    return store.events[idx];
  },

  deleteEvent(eventId: string): void {
    const store = readStore();
    store.events = store.events.filter((e) => e.id !== eventId);
    store.guests = store.guests.filter((g) => g.event_id !== eventId);
    store.wishes = store.wishes.filter((w) => w.event_id !== eventId);
    writeStore(store);
    mirrorDelete('events', eventId);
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
    mirrorUpsert('events', store.events[idx]);
    return store.events[idx];
  },

  setFunctionAccessMode(eventId: string, mode: 'all' | 'per_guest'): void {
    this.updateEventMeta(eventId, { function_access_mode: mode });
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
        mirrorUpsert('guests', store.guests[idx]);
        return store.guests[idx];
      }
    }

    let code = (payload.custom_guest_id || generateShortCode(3)).toUpperCase();
    while (store.guests.some((g) => g.event_id === eventId && g.custom_guest_id === code)) {
      code = generateShortCode(3);
    }

    const created: GuestRecord = {
      id: `guest-${Date.now().toString(36)}-${generateShortCode(2).toLowerCase()}`,
      event_id: eventId,
      custom_guest_id: code,
      name: payload.name,
      mobile_number: payload.mobile_number || '',
      sent: false,
      sent_at: null,
      sent_count: 0,
      viewed: false,
      accepted: false,
      view_count: 0,
      rsvp_data: null,
      allowed_ceremony_ids: payload.allowed_ceremony_ids,
    };
    store.guests.push(created);
    writeStore(store);
    mirrorUpsert('guests', created);
    return created;
  },

  markGuestSent(guestId: string): GuestRecord | null {
    const store = readStore();
    const g = store.guests.find((x) => x.id === guestId);
    if (!g) return null;
    g.sent = true;
    g.sent_at = g.sent_at || new Date().toISOString();
    g.sent_count = (g.sent_count || 0) + 1;
    writeStore(store);
    mirrorUpsert('guests', g);
    return g;
  },

  setGuestSent(guestId: string, sent: boolean): GuestRecord | null {
    const store = readStore();
    const g = store.guests.find((x) => x.id === guestId);
    if (!g) return null;
    g.sent = sent;
    g.sent_at = sent ? g.sent_at || new Date().toISOString() : null;
    if (sent && !g.sent_count) g.sent_count = 1;
    writeStore(store);
    mirrorUpsert('guests', g);
    return g;
  },

  deleteGuest(guestId: string): void {
    const store = readStore();
    store.guests = store.guests.filter((g) => g.id !== guestId);
    writeStore(store);
    mirrorDelete('guests', guestId);
  },

  markGuestViewed(guestId: string): GuestRecord | null {
    const store = readStore();
    const g = store.guests.find((x) => x.id === guestId);
    if (!g) return null;
    g.viewed = true;
    g.viewed_at = g.viewed_at || new Date().toISOString();
    g.view_count = (g.view_count || 0) + 1;
    writeStore(store);
    mirrorUpsert('guests', g);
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
    mirrorUpsert('guests', g);
    return g;
  },

  addWish(eventId: string, guestId: string, guestName: string, message: string): WishRecord {
    const store = readStore();
    const wish: WishRecord = {
      id: `wish-${Date.now().toString(36)}-${generateShortCode(2).toLowerCase()}`,
      event_id: eventId,
      guest_id: guestId,
      guest_name: guestName.trim(),
      message: message.trim(),
      created_at: new Date().toISOString(),
      approved: true,
    };
    store.wishes.unshift(wish);
    writeStore(store);
    mirrorUpsert('wishes', wish);
    return wish;
  },

  toggleWishApproval(wishId: string): WishRecord | null {
    const store = readStore();
    const w = store.wishes.find((x) => x.id === wishId);
    if (!w) return null;
    w.approved = !w.approved;
    writeStore(store);
    mirrorUpsert('wishes', w);
    return w;
  },

  deleteWish(wishId: string): void {
    const store = readStore();
    store.wishes = store.wishes.filter((w) => w.id !== wishId);
    writeStore(store);
    mirrorDelete('wishes', wishId);
  },

  resetDemoStore(): void {
    writeStore(structuredClone(DEFAULT_STORE));
  },
};
