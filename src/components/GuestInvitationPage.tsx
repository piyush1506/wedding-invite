import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { dataService } from '../lib/dataService';
import { filterDetailsForGuest } from '../lib/templateEventFilter';
import { InternalTemplateRenderer } from './InternalTemplateRenderer';
import type { EventRecord, GuestRecord, RSVPData, WishRecord } from '../types/invitation';

export const GuestInvitationPage: React.FC = () => {
  const { eventId = 'XUMR1', guestId = '13W' } = useParams<{
    eventId: string;
    guestId: string;
  }>();

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [guest, setGuest] = useState<GuestRecord | null>(null);
  const [wishes, setWishes] = useState<WishRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ev = dataService.getEventByCode(eventId);
    if (!ev) {
      setError(`Event "${eventId}" not found.`);
      return;
    }
    const g = dataService.getGuestByCode(ev.id, guestId);
    if (!g) {
      setError(`Guest "${guestId}" not found for ${ev.name}.`);
      return;
    }

    const updated = dataService.markGuestViewed(g.id) || g;
    setEvent(ev);
    setGuest(updated);
    setWishes(dataService.getWishesForEvent(ev.id));
    setError(null);
    document.title = `${ev.name} — Invitation for ${g.name}`;
  }, [eventId, guestId]);

  const filteredDetails = useMemo(() => {
    if (!event || !guest) return null;
    return filterDetailsForGuest(event, guest);
  }, [event, guest]);

  const handleAccept = useCallback(
    async (rsvpData?: RSVPData) => {
      if (!guest) return;
      const updated = dataService.acceptInvitation(guest.id, rsvpData);
      if (updated) setGuest(updated);
    },
    [guest]
  );

  const handleSubmitWish = useCallback(
    async (guestName: string, message: string) => {
      if (!event || !guest) {
        throw new Error('Missing event or guest');
      }
      const created = dataService.addWish(event.id, guest.id, guestName, message);
      setWishes(dataService.getWishesForEvent(event.id));
      return created;
    },
    [event, guest]
  );

  if (error) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          background: '#fdfaf4',
          color: '#6b1f2a',
          fontFamily: 'Inter, system-ui, sans-serif',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 8 }}>
            Invitation Not Found
          </h1>
          <p style={{ color: '#6e5046', marginBottom: 20 }}>{error}</p>
          <Link
            to="/dashboard"
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              borderRadius: 999,
              background: '#6b1f2a',
              color: '#fff7e6',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            Open Host Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!event || !guest || !filteredDetails) {
    return null;
  }

  return (
    <InternalTemplateRenderer
      packSlug={event.pack_slug}
      templateProps={{
        eventDetails: filteredDetails,
        guestName: guest.name,
        eventId: event.id,
        guestId: guest.id,
        isViewMode: true,
        accepted: guest.accepted,
        hasResponded: guest.viewed || guest.accepted,
        initialRSVPData: guest.rsvp_data,
        onAccept: handleAccept,
        wishesEnabled: event.wishes_enabled,
        wishes,
        onSubmitWish: handleSubmitWish,
      }}
    />
  );
};
