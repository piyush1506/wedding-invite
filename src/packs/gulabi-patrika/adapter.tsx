import React, { createContext, useContext, useMemo } from 'react';
import type { EventDetails, RSVPData, TemplateProps, WishRecord } from '../../types/invitation';

export interface NormalizedPackData {
  first: string;
  second: string;
  bride: string;
  groom: string;
  brideFullName: string;
  groomFullName: string;
  displayOrder: 'bride' | 'groom';
  tradition: 'jain' | 'hindu';
  mangalacharan: string;
  vivahLabel: string;
  city: string;
  venue: string;
  mapUrl: string;
  weddingDate: string;
  weddingTime: string;
  guestQuote: string;
  inviteLead: string;
  familySign: string;
  closingNote: string;
  storyStart: string;
  storyStartHi: string;
  storyEnd: string;
  storyEndHi: string;
  storyNotes: [string, string, string];
  storyPhotos: Array<{ image: string; caption: string }>;
  families: Array<{
    side: 'bride' | 'groom';
    badge: string;
    fatherName: string;
    motherName: string;
    parents: string;
    photo: string;
    members: Array<{ name: string; relation?: string }>;
  }>;
  events: EventDetails['events'];
  contacts: EventDetails['contacts'];
  music: { enabled: boolean; musicUrl: string; startTime: number };
  weddingVideoUrl?: string;
  weddingVideoTitle?: string;
  artwork: NonNullable<EventDetails['artwork']>;
}

interface PackRuntimeContextValue {
  guestName: string;
  eventId: string;
  guestId: string;
  accepted: boolean;
  hasResponded: boolean;
  initialRSVPData?: RSVPData | null;
  onAccept: (data?: RSVPData) => Promise<void> | void;
  wishesEnabled: boolean;
  wishes: WishRecord[];
  onSubmitWish: (guestName: string, message: string) => Promise<WishRecord>;
  data: NormalizedPackData;
}

const PackContext = createContext<PackRuntimeContextValue | null>(null);

export function useGulabiPatrika(): PackRuntimeContextValue {
  const ctx = useContext(PackContext);
  if (!ctx) throw new Error('useGulabiPatrika must be used inside GulabiPatrikaProvider');
  return ctx;
}

export const GulabiPatrikaProvider: React.FC<
  TemplateProps & { children: React.ReactNode }
> = ({ children, ...props }) => {
  const { eventDetails } = props;

  const data = useMemo<NormalizedPackData>(() => {
    const bride = eventDetails.bride_name || 'Ananya';
    const groom = eventDetails.groom_name || 'Kabir';
    const displayOrder = eventDetails.display_order || 'bride';
    const [first, second] = displayOrder === 'bride' ? [bride, groom] : [groom, bride];
    const tradition = eventDetails.tradition || 'jain';

    const brideFam = {
      side: 'bride' as const,
      badge: "THE BRIDE'S FAMILY",
      fatherName: eventDetails.bride_family?.father_name || '',
      motherName: eventDetails.bride_family?.mother_name || '',
      parents: [eventDetails.bride_family?.father_name, eventDetails.bride_family?.mother_name]
        .filter(Boolean)
        .join(' & '),
      photo: eventDetails.bride_family?.family_photo || '/assets/gulabi-patrika/family-bride.jpg',
      members: eventDetails.bride_family?.members || [],
    };

    const groomFam = {
      side: 'groom' as const,
      badge: "THE GROOM'S FAMILY",
      fatherName: eventDetails.groom_family?.father_name || '',
      motherName: eventDetails.groom_family?.mother_name || '',
      parents: [eventDetails.groom_family?.father_name, eventDetails.groom_family?.mother_name]
        .filter(Boolean)
        .join(' & '),
      photo: eventDetails.groom_family?.family_photo || '/assets/gulabi-patrika/family-groom.jpg',
      members: eventDetails.groom_family?.members || [],
    };

    return {
      first,
      second,
      bride,
      groom,
      brideFullName: eventDetails.bride_full_name || bride,
      groomFullName: eventDetails.groom_full_name || groom,
      displayOrder,
      tradition,
      mangalacharan:
        tradition === 'jain' ? 'श्री १००८ आदिश्वराय नमः ।' : '॥ श्री गणेशाय नमः ॥',
      vivahLabel: tradition === 'jain' ? 'परिणय उत्सव' : 'शुभ विवाह',
      city: eventDetails.venue_city || 'Jaipur',
      venue: eventDetails.venue_name || 'Kasturi Bagh',
      mapUrl: eventDetails.venue_map_url || 'https://maps.google.com/?q=Jaipur',
      weddingDate: eventDetails.wedding_date || '2026-11-15',
      weddingTime: eventDetails.wedding_time || '05:15 PM',
      guestQuote:
        eventDetails.guest_quote ||
        'Some moments are too precious to celebrate without the people we love.',
      inviteLead:
        eventDetails.invite_lead ||
        'With the blessings of our elders, we cordially invite you to the wedding celebrations of',
      familySign: eventDetails.family_sign || `${bride} & ${groom} Families`,
      closingNote:
        eventDetails.closing_note ||
        "our story is complete only with you in it. We can't wait to begin our forever with you beside us.",
      storyStart: eventDetails.story_start_place || 'Jaipur',
      storyStartHi: eventDetails.story_start_place_hindi || 'जयपुर',
      storyEnd: eventDetails.story_end_place || 'Chaksu',
      storyEndHi: eventDetails.story_end_place_hindi || 'चाकसू',
      storyNotes: [
        eventDetails.story_note_1 || 'Do dil, ek kahaani',
        eventDetails.story_note_2 || 'Pyaar ke rang hazaar',
        eventDetails.story_note_3 || 'Saath janmon ka vaada',
      ],
      storyPhotos: (eventDetails.story_photos || []).map((p, i) => ({
        image: p.image || `/assets/gulabi-patrika/story-${i + 1}.jpg`,
        caption: p.caption || '',
      })),
      families: displayOrder === 'bride' ? [brideFam, groomFam] : [groomFam, brideFam],
      events: eventDetails.events || [],
      contacts: eventDetails.contacts || [],
      music: {
        enabled: eventDetails.music?.enabled !== false,
        musicUrl: eventDetails.music?.music_url || '/assets/gulabi-patrika/wedding-music.mp3',
        startTime: eventDetails.music?.start_time || 0,
      },
      weddingVideoUrl: eventDetails.wedding_video_url || '',
      weddingVideoTitle: eventDetails.wedding_video_title || 'Our Wedding Film',
      artwork: {
        hawa_mahal: eventDetails.artwork?.hawa_mahal || '/assets/gulabi-patrika/hawa-mahal.png',
        hero_sky: eventDetails.artwork?.hero_sky || '/assets/gulabi-patrika/hero-sky.jpg',
        opening_bg: eventDetails.artwork?.opening_bg || '/assets/gulabi-patrika/hawa-mahal.png',
        deity_mahavir:
          eventDetails.artwork?.deity_mahavir || '/assets/gulabi-patrika/deity-mahavir.jpg',
        deity_ganesh:
          eventDetails.artwork?.deity_ganesh || '/assets/gulabi-patrika/deity-ganesh.jpg',
        palace_skyline:
          eventDetails.artwork?.palace_skyline || '/assets/gulabi-patrika/palace-skyline.jpg',
        palace_wall:
          eventDetails.artwork?.palace_wall || '/assets/lotus-bloom/sandstone-floral-wall.jpg',
        patrika_gate:
          eventDetails.artwork?.patrika_gate || '/assets/gulabi-patrika/patrika-gate.jpg',
        family_arch: eventDetails.artwork?.family_arch || '/assets/gulabi-patrika/family-arch.jpg',
        amer_fort: eventDetails.artwork?.amer_fort || '/assets/gulabi-patrika/amer-fort.jpg',
      },
    };
  }, [eventDetails]);

  const value = useMemo<PackRuntimeContextValue>(
    () => ({
      guestName: props.guestName || 'Esteemed Guest',
      eventId: props.eventId,
      guestId: props.guestId,
      accepted: props.accepted,
      hasResponded: props.hasResponded,
      initialRSVPData: props.initialRSVPData,
      onAccept: props.onAccept,
      wishesEnabled: props.wishesEnabled,
      wishes: props.wishes,
      onSubmitWish: props.onSubmitWish,
      data,
    }),
    [props, data]
  );

  return <PackContext.Provider value={value}>{children}</PackContext.Provider>;
};
