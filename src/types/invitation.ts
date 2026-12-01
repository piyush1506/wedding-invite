import type { ComponentType, LazyExoticComponent } from 'react';

export type Tradition = 'jain' | 'hindu';
export type DisplayOrder = 'bride' | 'groom';
export type EventType =
  | 'haldi'
  | 'mehndi'
  | 'sangeet'
  | 'wedding_pheras'
  | 'reception'
  | 'others'
  | 'others_men_only'
  | 'others_women_only';

export interface EventCeremony {
  id: string;
  name: string;
  hindi_name?: string;
  event_type: EventType;
  event_date: string;
  time: string;
  venue: string;
  map_link?: string;
  note?: string;
  image?: string;
}

export interface StoryPhoto {
  image: string;
  caption?: string;
}

export interface FamilyInfo {
  father_name: string;
  mother_name: string;
  family_photo?: string;
  members?: Array<{ name: string; relation?: string }>;
}

export interface ContactPerson {
  name: string;
  role?: string;
  phone: string;
}

export interface EventDetails {
  bride_name: string;
  groom_name: string;
  bride_full_name?: string;
  groom_full_name?: string;
  display_order: DisplayOrder;
  family_sign?: string;
  wedding_date: string;
  wedding_time: string;
  venue_name: string;
  venue_city: string;
  venue_map_url?: string;
  tradition: Tradition;
  guest_quote?: string;
  invite_lead?: string;
  closing_note?: string;
  story_start_place?: string;
  story_start_place_hindi?: string;
  story_end_place?: string;
  story_end_place_hindi?: string;
  story_note_1?: string;
  story_note_2?: string;
  story_note_3?: string;
  story_photos: StoryPhoto[];
  bride_family: FamilyInfo;
  groom_family: FamilyInfo;
  events: EventCeremony[];
  contacts: ContactPerson[];
  music: {
    enabled: boolean;
    music_url?: string;
    start_time?: number;
  };
  wedding_video_url?: string;
  wedding_video_title?: string;
  /** Optional overrides for real architectural/decorative artwork paths */
  artwork?: Partial<Record<
    | 'hawa_mahal'
    | 'hero_sky'
    | 'opening_bg'
    | 'floral_gate_top'
    | 'floral_gate_pillar'
    | 'deity_mahavir'
    | 'deity_ganesh'
    | 'palace_skyline'
    | 'palace_wall'
    | 'marigold_garland'
    | 'patrika_gate'
    | 'family_arch'
    | 'amer_fort'
    | 'brass_lantern',
    string
  >>;
  invitation_message_template?: string;
  is_preview?: boolean;
}

export interface GuestEventAccess {
  guest_id: string;
  event_id: string;
  allowed_ceremony_ids: string[];
}

export interface RSVPData {
  guests_count?: number;
  meal_preference?: string;
  arrival_note?: string;
  submitted_at?: string;
}

export interface GuestRecord {
  id: string;
  event_id: string;
  custom_guest_id: string;
  name: string;
  mobile_number?: string;
  sent: boolean;
  sent_at?: string | null;
  sent_count: number;
  viewed: boolean;
  viewed_at?: string | null;
  accepted: boolean;
  accepted_at?: string | null;
  view_count: number;
  rsvp_data?: RSVPData | null;
  allowed_ceremony_ids: string[];
}

export interface WishRecord {
  id: string;
  event_id: string;
  guest_id?: string;
  guest_name: string;
  message: string;
  created_at: string;
  approved: boolean;
}

export type WeddingPlan = 'royal' | 'classic' | 'custom';
export type WeddingStatus = 'active' | 'paused';

export interface EventRecord {
  id: string;
  custom_event_id: string;
  name: string;
  pack_slug: string;
  status: WeddingStatus;
  payment_status?: 'paid' | 'unpaid';
  plan: WeddingPlan;
  host_pin: string;
  host_email?: string;
  created_at: string;
  function_access_mode: 'all' | 'per_guest';
  wishes_enabled: boolean;
  allow_rsvp_edit: boolean;
  details: EventDetails;
}

export interface PlatformConfig {
  master_pin: string;
  supabase_url?: string;
  supabase_anon_key?: string;
  cloudinary_cloud_name?: string;
  cloudinary_upload_preset?: string;
  cloudinary_folder?: string;
  razorpay_key_id?: string;
}

export interface TemplateProps {
  eventDetails: EventDetails;
  guestName: string;
  eventId: string;
  guestId: string;
  isViewMode?: boolean;
  accepted: boolean;
  hasResponded: boolean;
  initialRSVPData?: RSVPData | null;
  onAccept: (rsvpData?: RSVPData) => Promise<void> | void;
  wishesEnabled: boolean;
  wishes: WishRecord[];
  onSubmitWish: (guestName: string, message: string) => Promise<WishRecord>;
}

export interface PackManifest {
  id: string;
  name: string;
  slug: string;
  description: string;
  version: string;
  required_fonts: string[];
  features: string[];
  category: string;
  section_count: number;
}

export interface PackEntry {
  manifest: PackManifest;
  loadTemplate: () => Promise<{ default: ComponentType<TemplateProps> }>;
  loadSchema: () => Promise<{ schema: Record<string, unknown>; getDefaultData: () => EventDetails }>;
}

export type LazyPackComponent = LazyExoticComponent<ComponentType<TemplateProps>>;
