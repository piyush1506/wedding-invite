import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  Cloud,
  Copy,
  Crown,
  Download,
  Eye,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Lock,
  MapPin,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { dataService } from '../lib/dataService';
import { isCloudinaryConfigured } from '../lib/cloudinaryService';
import type { EventDetails, EventRecord, GuestRecord, WishRecord } from '../types/invitation';
import {
  MediaUploadField,
  OgShareCardPreview,
  PasscodeGate,
  StatCard,
  badgeStyle,
  btnDanger,
  btnOutline,
  btnPrimary,
  btnSuccess,
  cardBoxStyle,
  inputStyle,
  panelContainerStyle,
  panelPageStyle,
} from './panelStyles';

type GuestFilter = 'all' | 'sent' | 'unsent' | 'accepted' | 'pending';

export const DashboardPage: React.FC = () => {
  const { eventId: routeEventId } = useParams<{ eventId?: string }>();
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<EventRecord[]>(() => dataService.getAllEvents());

  const event = useMemo(() => {
    if (routeEventId) {
      return dataService.getEventByCode(routeEventId) || events[0];
    }
    return events[0];
  }, [events, routeEventId]);

  const [guests, setGuests] = useState<GuestRecord[]>(() =>
    event ? dataService.getGuestsForEvent(event.id) : []
  );
  const [wishes, setWishes] = useState<WishRecord[]>(() =>
    event ? dataService.getAllWishesForEvent(event.id) : []
  );

  const [tab, setTab] = useState<'guests' | 'wishes' | 'share' | 'location' | 'media' | 'details'>(() => {
    const t = searchParams.get('tab');
    return t === 'wishes' || t === 'share' || t === 'location' || t === 'media' || t === 'details'
      ? t
      : 'guests';
  });
  const [guestFilter, setGuestFilter] = useState<GuestFilter>('all');
  const [guestSearch, setGuestSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastCreatedGuest, setLastCreatedGuest] = useState<GuestRecord | null>(null);

  // Unlock check: unlocked if Master Admin session is active or this wedding PIN was verified
  const sessionKey = event ? `gp_panel_ok_${event.custom_event_id}` : 'gp_panel_ok';
  const [unlocked, setUnlocked] = useState(
    () =>
      sessionStorage.getItem('gp_master_admin_unlocked') === '1' ||
      (event ? sessionStorage.getItem(`gp_panel_ok_${event.custom_event_id}`) === '1' : false)
  );

  useEffect(() => {
    if (!event) return;
    setGuests(dataService.getGuestsForEvent(event.id));
    setWishes(dataService.getAllWishesForEvent(event.id));
    setUnlocked(
      sessionStorage.getItem('gp_master_admin_unlocked') === '1' ||
        sessionStorage.getItem(`gp_panel_ok_${event.custom_event_id}`) === '1'
    );
  }, [event]);

  // New inviter/guest form state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCeremonies, setNewCeremonies] = useState<string[]>(() =>
    event ? event.details.events.map((e) => e.id) : []
  );

  useEffect(() => {
    if (event) {
      setNewCeremonies(event.details.events.map((e) => e.id));
    }
  }, [event?.id]);

  // Sync from Supabase on mount when enabled
  useEffect(() => {
    if (!dataService.isSupabaseActive()) return;
    void dataService.syncFromSupabase().then((ok) => {
      if (ok) {
        const evs = dataService.getAllEvents();
        setEvents(evs);
      }
    });
  }, []);

  const refresh = () => {
    const evs = dataService.getAllEvents();
    setEvents(evs);
    const active = routeEventId
      ? evs.find((e) => e.custom_event_id.toUpperCase() === routeEventId.toUpperCase()) || evs[0]
      : evs[0];
    if (active) {
      setGuests(dataService.getGuestsForEvent(active.id));
      setWishes(dataService.getAllWishesForEvent(active.id));
    }
  };

  const stats = useMemo(
    () =>
      event
        ? dataService.getEventStats(event.id)
        : {
            totalLinks: 0,
            linksSent: 0,
            totalSendActions: 0,
            viewed: 0,
            accepted: 0,
            pending: 0,
            totalAttending: 0,
            wishesCount: 0,
          },
    [event, guests, wishes]
  );

  const filteredGuests = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    return guests.filter((g) => {
      if (guestFilter === 'sent' && !g.sent) return false;
      if (guestFilter === 'unsent' && g.sent) return false;
      if (guestFilter === 'accepted' && !g.accepted) return false;
      if (guestFilter === 'pending' && g.accepted) return false;
      if (q && !g.name.toLowerCase().includes(q) && !g.custom_guest_id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [guests, guestFilter, guestSearch]);

  if (!event) {
    return (
      <div style={{ ...panelPageStyle, display: 'grid', placeItems: 'center' }}>
        <div style={cardBoxStyle}>
          <h2 style={{ margin: '0 0 8px' }}>Wedding Portal Not Found</h2>
          <Link to="/admin" style={btnPrimary}>
            Open Master Admin
          </Link>
        </div>
      </div>
    );
  }

  const isMasterAdminSession = sessionStorage.getItem('gp_master_admin_unlocked') === '1';

  if (event.payment_status === 'unpaid' && !isMasterAdminSession) {
    return (
      <div style={{ ...panelPageStyle, display: 'grid', placeItems: 'center' }}>
        <div style={{ ...cardBoxStyle, maxWidth: 480, textAlign: 'center', padding: 28 }}>
          <span style={badgeStyle('gold')}>TEMPLATE PREVIEW MODE</span>
          <h2 style={{ margin: '10px 0 8px', fontFamily: 'Playfair Display, serif', fontSize: 24 }}>
            {event.details.bride_name} &amp; {event.details.groom_name}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#6e5046', lineHeight: 1.55 }}>
            This Couple Dashboard is currently locked in <strong>Preview Mode</strong>. Once your payment is confirmed by the admin, your dashboard will be unlocked to edit photos &amp; videos and generate personal guest links.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <Link to={`/invite/${event.custom_event_id}/${guests[0]?.custom_guest_id || '13W'}`} style={btnPrimary}>
              <ExternalLink size={14} /> Preview Invitation Template
            </Link>
            <Link to="/admin" style={btnOutline}>
              Admin Unlock →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <PasscodeGate
        title={`${event.details.bride_name} & ${event.details.groom_name} Panel`}
        subtitle={`Enter the Couple Passcode PIN for wedding code ${event.custom_event_id}.`}
        expectedPin={event.host_pin}
        demoPinHint={event.custom_event_id === 'XUMR1' ? event.host_pin : undefined}
        onUnlock={() => {
          sessionStorage.setItem(sessionKey, '1');
          setUnlocked(true);
        }}
        secondaryLink={{ to: '/admin', label: 'Master Admin Login →' }}
      />
    );
  }

  const updateDetails = (updater: (prev: EventDetails) => EventDetails) => {
    const next = updater(event.details);
    dataService.updateEventDetails(event.id, next);
    refresh();
  };

  const buildInviteUrl = (g: GuestRecord) => {
    const base = `${window.location.origin}/invite/${event.custom_event_id}/${g.custom_guest_id}`;
    // When running without Supabase and names differ from default seed, append OG fallback params
    const isSeedCouple =
      event.custom_event_id === 'XUMR1' &&
      event.details.bride_name === 'Ananya' &&
      event.details.groom_name === 'Kabir';
    if (!dataService.isSupabaseActive() && !isSeedCouple) {
      const u = new URL(base);
      u.searchParams.set('b', event.details.bride_name);
      u.searchParams.set('g', event.details.groom_name);
      return u.toString();
    }
    return base;
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = dataService.upsertGuest(event.id, {
      name: newName.trim(),
      mobile_number: newPhone.trim(),
      allowed_ceremony_ids: newCeremonies.length
        ? newCeremonies
        : event.details.events.map((c) => c.id),
    });
    setLastCreatedGuest(created);
    setNewName('');
    setNewPhone('');
    refresh();
  };

  const handleCopyLink = async (g: GuestRecord) => {
    const url = buildInviteUrl(g);
    await navigator.clipboard.writeText(url);
    dataService.markGuestSent(g.id);
    setCopiedId(g.id);
    setTimeout(() => setCopiedId(null), 1800);
    refresh();
  };

  const buildWhatsappHref = (g: GuestRecord) => {
    const tpl =
      event.details.invitation_message_template ||
      'Dear {guest-name}, you are cordially invited: {unique-link}';
    const text = tpl
      .replace(/\{guest-name\}/g, g.name)
      .replace(/\{unique-link\}/g, buildInviteUrl(g));
    const digits = (g.mobile_number || '').replace(/\D/g, '');
    const phonePrefix = digits.length >= 10 ? `${digits.length === 10 ? '91' : ''}${digits}` : '';
    return phonePrefix
      ? `https://wa.me/${phonePrefix}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const toggleGuestCeremony = (guest: GuestRecord, ceremonyId: string) => {
    const exists = guest.allowed_ceremony_ids.includes(ceremonyId);
    const nextIds = exists
      ? guest.allowed_ceremony_ids.filter((id) => id !== ceremonyId)
      : [...guest.allowed_ceremony_ids, ceremonyId];
    dataService.upsertGuest(event.id, {
      id: guest.id,
      name: guest.name,
      mobile_number: guest.mobile_number,
      custom_guest_id: guest.custom_guest_id,
      allowed_ceremony_ids: nextIds,
    });
    refresh();
  };

  const ogPngPreviewUrl = `/og.png?b=${encodeURIComponent(event.details.bride_name)}&g=${encodeURIComponent(
    event.details.groom_name
  )}&d=${encodeURIComponent(event.details.wedding_date)}&v=${encodeURIComponent(
    `${event.details.venue_name}, ${event.details.venue_city}`
  )}`;

  return (
    <div style={panelPageStyle}>
      <div style={panelContainerStyle}>
        {/* Couple / User Header */}
        <header
          style={{
            ...cardBoxStyle,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            background: 'linear-gradient(135deg, #fffdf8 0%, #fbf1dd 100%)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={badgeStyle('gold')}>COUPLE USER PANEL · CODE {event.custom_event_id}</span>
              <span style={badgeStyle(event.status === 'active' ? 'green' : 'rose')}>
                {event.status === 'active' ? 'Live Portal' : 'Paused by Admin'}
              </span>
            </div>
            <h1
              style={{
                margin: '6px 0 2px',
                fontFamily: 'Playfair Display, serif',
                fontSize: 'clamp(1.5rem, 3vw, 2.15rem)',
              }}
            >
              {event.details.bride_name} &amp; {event.details.groom_name}&apos;s Wedding
            </h1>
            <div style={{ fontSize: 13, color: '#7a5a50' }}>
              {event.details.wedding_date} · {event.details.venue_name}, {event.details.venue_city}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Link
              to={`/invite/${event.custom_event_id}/${guests[0]?.custom_guest_id || '13W'}`}
              style={btnPrimary}
            >
              <ExternalLink size={14} /> Preview Invitation
            </Link>
            <Link to="/admin" style={btnOutline}>
              <Crown size={14} /> Master Admin
            </Link>
            <button
              type="button"
              style={btnOutline}
              onClick={() => {
                sessionStorage.removeItem(sessionKey);
                sessionStorage.removeItem('gp_master_admin_unlocked');
                setUnlocked(false);
              }}
            >
              <Lock size={14} /> Lock
            </button>
          </div>
        </header>

        {/* Live Stats Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 12,
          }}
        >
          <StatCard
            label="Personal Links"
            value={stats.totalLinks}
            sub="Total guest links generated"
            accent="#c9952e"
          />
          <StatCard
            label="Links Sent"
            value={stats.linksSent}
            sub={`${stats.totalSendActions} share / copy actions`}
            accent="#0e7490"
          />
          <StatCard
            label="Opened Invites"
            value={stats.viewed}
            sub={`Out of ${stats.totalLinks} guests`}
            accent="#7c3aed"
          />
          <StatCard
            label="Accepted (Accept Clicks)"
            value={stats.accepted}
            sub={`${stats.totalAttending} people attending`}
            accent="#166534"
          />
          <StatCard
            label="Wishes Received"
            value={stats.wishesCount}
            sub="From family & friends"
            accent="#be185d"
          />
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setTab('guests')}
            style={tab === 'guests' ? btnPrimary : btnOutline}
          >
            <Users size={14} /> Generate Links &amp; Stats ({stats.totalLinks})
          </button>
          <button
            type="button"
            onClick={() => setTab('wishes')}
            style={tab === 'wishes' ? btnPrimary : btnOutline}
          >
            <Heart size={14} /> People&apos;s Wishes ({stats.wishesCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('share')}
            style={tab === 'share' ? btnPrimary : btnOutline}
          >
            <Share2 size={14} /> OG Share Card
          </button>
          <button
            type="button"
            onClick={() => setTab('location')}
            style={tab === 'location' ? btnPrimary : btnOutline}
          >
            <MapPin size={14} /> Location &amp; Venues
          </button>
          <button
            type="button"
            onClick={() => setTab('media')}
            style={tab === 'media' ? btnPrimary : btnOutline}
          >
            <ImageIcon size={14} /> Photos &amp; Artwork
          </button>
          <button
            type="button"
            onClick={() => setTab('details')}
            style={tab === 'details' ? btnPrimary : btnOutline}
          >
            Couple &amp; Event Details
          </button>
        </div>

        {/* TAB 1: PERSONAL LINK GENERATOR + GUEST STATS */}
        {tab === 'guests' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={cardBoxStyle}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>Enter Inviter / Guest Name &amp; Generate Link</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#7a5a50' }}>
                    Each name creates a unique personal URL showing only their allowed ceremonies.
                  </p>
                </div>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>Access mode:</span>
                  <select
                    value={event.function_access_mode}
                    onChange={(e) => {
                      dataService.setFunctionAccessMode(
                        event.id,
                        e.target.value as 'all' | 'per_guest'
                      );
                      refresh();
                    }}
                    style={{ ...inputStyle, width: 'auto', padding: '5px 10px' }}
                  >
                    <option value="per_guest">Per-Guest Ceremony Access</option>
                    <option value="all">All Guests See All Ceremonies</option>
                  </select>
                </label>
              </div>

              <form onSubmit={handleAddGuest} style={{ display: 'grid', gap: 12 }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 12,
                  }}
                >
                  <input
                    required
                    placeholder="Enter Inviter / Guest Name (e.g. Amit & Neha Ji)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    style={inputStyle}
                  />
                  <input
                    placeholder="WhatsApp / Mobile Number (optional)"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#8d6433' }}>
                    INVITED TO:
                  </span>
                  {event.details.events.map((cer) => (
                    <label
                      key={cer.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        background: '#faf1df',
                        padding: '4px 10px',
                        borderRadius: 999,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={newCeremonies.includes(cer.id)}
                        onChange={() =>
                          setNewCeremonies((prev) =>
                            prev.includes(cer.id)
                              ? prev.filter((id) => id !== cer.id)
                              : [...prev, cer.id]
                          )
                        }
                      />
                      {cer.name}
                    </label>
                  ))}
                  <button type="submit" style={btnPrimary}>
                    <Plus size={14} /> Generate Personal Link
                  </button>
                </div>
              </form>

              {lastCreatedGuest && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 14,
                    borderRadius: 12,
                    background: '#effaf1',
                    border: '1px solid #9ad3a6',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#166534' }}>
                      <Sparkles size={12} style={{ verticalAlign: 'middle' }} /> PERSONAL LINK READY FOR{' '}
                      {lastCreatedGuest.name.toUpperCase()}
                    </div>
                    <code style={{ fontSize: 12.5, color: '#14532d', wordBreak: 'break-all' }}>
                      {buildInviteUrl(lastCreatedGuest)}
                    </code>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      style={btnSuccess}
                      onClick={() => handleCopyLink(lastCreatedGuest)}
                    >
                      <Copy size={13} /> Copy &amp; Mark Sent
                    </button>
                    <a
                      href={buildWhatsappHref(lastCreatedGuest)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={btnPrimary}
                      onClick={() => {
                        dataService.markGuestSent(lastCreatedGuest.id);
                        refresh();
                      }}
                    >
                      <Send size={13} /> Send on WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Filter & Search Bar */}
            <div
              style={{
                ...cardBoxStyle,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(
                  [
                    ['all', `All (${guests.length})`],
                    ['sent', `Sent (${stats.linksSent})`],
                    ['unsent', `Not Sent (${Math.max(0, guests.length - stats.linksSent)})`],
                    ['accepted', `Accepted (${stats.accepted})`],
                    ['pending', `Pending (${stats.pending})`],
                  ] as Array<[GuestFilter, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    style={guestFilter === key ? btnPrimary : btnOutline}
                    onClick={() => setGuestFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Search guest name or code..."
                  style={{ ...inputStyle, maxWidth: 260 }}
                />
                <button
                  type="button"
                  style={btnOutline}
                  onClick={() => {
                    const header = ['Name', 'Guest Code', 'Mobile', 'Sent', 'Viewed', 'View Count', 'Accepted', 'Guests Count', 'Meal Preference', 'Arrival Note'];
                    const rows = guests.map((g) => [
                      g.name,
                      g.custom_guest_id,
                      g.mobile_number || '',
                      g.sent ? 'Yes' : 'No',
                      g.viewed ? 'Yes' : 'No',
                      String(g.view_count || 0),
                      g.accepted ? 'Yes' : 'No',
                      String(g.rsvp_data?.guests_count || ''),
                      g.rsvp_data?.meal_preference || '',
                      g.rsvp_data?.arrival_note || '',
                    ]);
                    const csv = [header, ...rows]
                      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
                      .join('\n');
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                    a.download = `${event.custom_event_id}-guests-rsvp.csv`;
                    a.click();
                  }}
                >
                  <Download size={13} /> Export CSV
                </button>
              </div>
            </div>

            {/* Guest List Cards */}
            <div style={{ display: 'grid', gap: 12 }}>
              {filteredGuests.map((g) => (
                <div key={g.id} style={cardBoxStyle}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 12,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ display: 'grid', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 17 }}>{g.name}</strong>
                        <code
                          style={{
                            background: '#f3e3c6',
                            padding: '2px 8px',
                            borderRadius: 6,
                            fontSize: 12,
                          }}
                        >
                          /invite/{event.custom_event_id}/{g.custom_guest_id}
                        </code>
                        <span style={badgeStyle(g.sent ? 'gold' : 'slate')}>
                          {g.sent ? `Link Sent (${g.sent_count || 1}x)` : 'Not Sent Yet'}
                        </span>
                        <span style={badgeStyle(g.viewed ? 'gold' : 'slate')}>
                          <Eye size={11} /> {g.viewed ? `Opened ${g.view_count}x` : 'Not Opened'}
                        </span>
                        <span style={badgeStyle(g.accepted ? 'green' : 'rose')}>
                          {g.accepted ? 'Accepted ✓' : 'Pending Accept'}
                        </span>
                      </div>

                      {g.rsvp_data && (
                        <div style={{ fontSize: 12.5, color: '#166534' }}>
                          RSVP Details: <strong>{g.rsvp_data.guests_count || 1} guest(s)</strong>
                          {g.rsvp_data.meal_preference ? ` · ${g.rsvp_data.meal_preference}` : ''}
                          {g.rsvp_data.arrival_note ? ` · Note: "${g.rsvp_data.arrival_note}"` : ''}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <Link
                        to={`/invite/${event.custom_event_id}/${g.custom_guest_id}`}
                        style={btnOutline}
                      >
                        <ExternalLink size={13} /> Open
                      </Link>
                      <button
                        type="button"
                        style={copiedId === g.id ? btnSuccess : btnOutline}
                        onClick={() => handleCopyLink(g)}
                      >
                        {copiedId === g.id ? <Check size={13} /> : <Copy size={13} />}
                        {copiedId === g.id ? 'Copied & Tracked' : 'Copy Link'}
                      </button>
                      <a
                        href={buildWhatsappHref(g)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={btnPrimary}
                        onClick={() => {
                          dataService.markGuestSent(g.id);
                          refresh();
                        }}
                      >
                        <Send size={13} /> WhatsApp
                      </a>
                      <button
                        type="button"
                        style={btnOutline}
                        onClick={() => {
                          dataService.setGuestSent(g.id, !g.sent);
                          refresh();
                        }}
                      >
                        {g.sent ? 'Unmark Sent' : 'Mark Sent'}
                      </button>
                      <button
                        type="button"
                        style={btnDanger}
                        onClick={() => {
                          dataService.deleteGuest(g.id);
                          refresh();
                        }}
                        aria-label={`Delete ${g.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {event.function_access_mode === 'per_guest' && (
                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTop: '1px dashed #e2cda8',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#8d6433' }}>
                        VISIBLE CEREMONIES:
                      </span>
                      {event.details.events.map((cer) => (
                        <label
                          key={cer.id}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontSize: 12.5,
                            background: g.allowed_ceremony_ids.includes(cer.id)
                              ? '#f5e4c3'
                              : '#f9f5ee',
                            padding: '4px 10px',
                            borderRadius: 999,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={g.allowed_ceremony_ids.includes(cer.id)}
                            onChange={() => toggleGuestCeremony(g, cer.id)}
                          />
                          {cer.name}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: WISHES INBOX */}
        {tab === 'wishes' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={cardBoxStyle}>
              <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>Wishes &amp; Blessings Sent by Guests</h2>
              <p style={{ margin: 0, fontSize: 13, color: '#6e5046' }}>
                Every blessing submitted from the invitation card appears here. You can hide or display wishes on the public Wishing Wall.
              </p>
            </div>

            {wishes.length === 0 && (
              <div style={cardBoxStyle}>No wishes received yet for this wedding.</div>
            )}

            {wishes.map((w) => (
              <div
                key={w.id}
                style={{
                  ...cardBoxStyle,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ maxWidth: 740 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 16 }}>{w.guest_name}</strong>
                    <span style={badgeStyle(w.approved ? 'green' : 'slate')}>
                      {w.approved ? 'Shown on Invite' : 'Hidden'}
                    </span>
                    <span style={{ fontSize: 12, color: '#8a6b5c' }}>
                      {new Date(w.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 14.5, fontStyle: 'italic' }}>
                    &ldquo;{w.message}&rdquo;
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    style={btnOutline}
                    onClick={() => {
                      dataService.toggleWishApproval(w.id);
                      refresh();
                    }}
                  >
                    {w.approved ? 'Hide from Wall' : 'Show on Wall'}
                  </button>
                  <button
                    type="button"
                    style={btnDanger}
                    onClick={() => {
                      dataService.deleteWish(w.id);
                      refresh();
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: OG IMAGE SHARE CARD PREVIEW */}
        {tab === 'share' && (
          <div style={{ ...cardBoxStyle, display: 'grid', gap: 16 }}>
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>
                Social / WhatsApp OG Image Card (Dulha &amp; Dulhan Preview)
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: '#6e5046' }}>
                When someone shares an invite link on WhatsApp, Instagram, or iMessage, this Open Graph card displays <strong>{event.details.bride_name} &amp; {event.details.groom_name}</strong> with your wedding details.
              </p>
            </div>

            <OgShareCardPreview
              bride={event.details.bride_name}
              groom={event.details.groom_name}
              date={event.details.wedding_date}
              venue={`${event.details.venue_name}, ${event.details.venue_city}`}
              guestName={guests[0]?.name}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a
                href={ogPngPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={btnPrimary}
              >
                <ExternalLink size={14} /> Open Dynamic PNG Card (/og.png)
              </a>
              <a
                href="/og-card.png"
                target="_blank"
                rel="noopener noreferrer"
                style={btnOutline}
              >
                <ImageIcon size={14} /> View Static Default Card (/og-card.png)
              </a>
            </div>
          </div>
        )}

        {/* TAB 3B: LOCATION & VENUES */}
        {tab === 'location' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={cardBoxStyle}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>Primary Wedding Venue &amp; Map Location</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#6e5046' }}>
                    Configure your main wedding venue, city, and Google Maps link with a live map preview.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    style={btnOutline}
                    onClick={() => {
                      const q = encodeURIComponent(`${event.details.venue_name}, ${event.details.venue_city}`);
                      updateDetails((d) => ({
                        ...d,
                        venue_map_url: `https://www.google.com/maps/search/?api=1&query=${q}`,
                      }));
                    }}
                  >
                    <MapPin size={13} /> Auto-Generate Map Link
                  </button>
                  <a
                    href={
                      event.details.venue_map_url ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${event.details.venue_name}, ${event.details.venue_city}`
                      )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    style={btnPrimary}
                  >
                    <ExternalLink size={13} /> Open in Google Maps
                  </a>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Main Venue Name
                  <input
                    value={event.details.venue_name}
                    onChange={(e) => updateDetails((d) => ({ ...d, venue_name: e.target.value }))}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  City
                  <input
                    value={event.details.venue_city}
                    onChange={(e) => updateDetails((d) => ({ ...d, venue_city: e.target.value }))}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Google Maps URL
                  <input
                    value={event.details.venue_map_url || ''}
                    placeholder="https://maps.app.goo.gl/..."
                    onChange={(e) => updateDetails((d) => ({ ...d, venue_map_url: e.target.value }))}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: '1.5px solid #e3c382',
                  background: '#f8eed9',
                  height: 300,
                }}
              >
                <iframe
                  title="Wedding Venue Map Preview"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    `${event.details.venue_name}, ${event.details.venue_city}`
                  )}&z=14&output=embed`}
                  style={{ width: '100%', height: '100%', border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Ceremony Venues &amp; Map Links</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {event.details.events.map((cer, idx) => (
                  <div
                    key={cer.id}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid #e7d5b5',
                      background: '#fffdf9',
                      display: 'grid',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <strong style={{ fontSize: 15 }}>{cer.name}</strong>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          style={btnOutline}
                          onClick={() =>
                            updateDetails((d) => {
                              const next = [...d.events];
                              next[idx] = {
                                ...next[idx],
                                venue: d.venue_name,
                                map_link: d.venue_map_url || next[idx].map_link,
                              };
                              return { ...d, events: next };
                            })
                          }
                        >
                          Use Main Venue
                        </button>
                        {cer.map_link && (
                          <a href={cer.map_link} target="_blank" rel="noopener noreferrer" style={btnOutline}>
                            <ExternalLink size={12} /> Map
                          </a>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: 10,
                      }}
                    >
                      <label style={{ fontSize: 11.5, fontWeight: 600 }}>
                        Venue
                        <input
                          value={cer.venue}
                          onChange={(e) =>
                            updateDetails((d) => {
                              const next = [...d.events];
                              next[idx] = { ...next[idx], venue: e.target.value };
                              return { ...d, events: next };
                            })
                          }
                          style={{ ...inputStyle, marginTop: 3 }}
                        />
                      </label>
                      <label style={{ fontSize: 11.5, fontWeight: 600 }}>
                        Date
                        <input
                          type="date"
                          value={cer.event_date}
                          onChange={(e) =>
                            updateDetails((d) => {
                              const next = [...d.events];
                              next[idx] = { ...next[idx], event_date: e.target.value };
                              return { ...d, events: next };
                            })
                          }
                          style={{ ...inputStyle, marginTop: 3 }}
                        />
                      </label>
                      <label style={{ fontSize: 11.5, fontWeight: 600 }}>
                        Time
                        <input
                          value={cer.time}
                          onChange={(e) =>
                            updateDetails((d) => {
                              const next = [...d.events];
                              next[idx] = { ...next[idx], time: e.target.value };
                              return { ...d, events: next };
                            })
                          }
                          style={{ ...inputStyle, marginTop: 3 }}
                        />
                      </label>
                      <label style={{ fontSize: 11.5, fontWeight: 600 }}>
                        Google Maps Link
                        <input
                          value={cer.map_link || ''}
                          placeholder="https://maps.app.goo.gl/..."
                          onChange={(e) =>
                            updateDetails((d) => {
                              const next = [...d.events];
                              next[idx] = { ...next[idx], map_link: e.target.value };
                              return { ...d, events: next };
                            })
                          }
                          style={{ ...inputStyle, marginTop: 3 }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REAL PHOTOS, VIDEOS & ARTWORK UPLOADS (CLOUDINARY) */}
        {tab === 'media' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={cardBoxStyle}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>
                  Pre-Wedding / Invitation Video
                </h2>
                <span style={badgeStyle(isCloudinaryConfigured() ? 'green' : 'gold')}>
                  <Cloud size={12} />
                  {isCloudinaryConfigured() ? 'Cloudinary CDN Active' : 'Direct URL / Local'}
                </span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6e5046' }}>
                Upload an MP4/WebM/MOV wedding video or paste a YouTube / Cloudinary video URL to display inside your invitation template.
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Video Section Heading
                  <input
                    value={event.details.wedding_video_title || ''}
                    onChange={(e) =>
                      updateDetails((d) => ({ ...d, wedding_video_title: e.target.value }))
                    }
                    placeholder="Our Wedding Film"
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <MediaUploadField
                  label="Invitation / Pre-Wedding Video (MP4, WebM, MOV or YouTube URL)"
                  value={event.details.wedding_video_url || ''}
                  accept="video/*"
                  resourceType="video"
                  isVideo
                  folder={`gulabi-patrika/${event.custom_event_id}/video`}
                  placeholder="https://res.cloudinary.com/.../video.mp4 or https://youtu.be/..."
                  onChange={(url) =>
                    updateDetails((d) => ({ ...d, wedding_video_url: url }))
                  }
                />
              </div>
            </div>

            <div style={cardBoxStyle}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>
                  Real Artwork &amp; Family / Story Photos
                </h2>
                <span style={badgeStyle(isCloudinaryConfigured() ? 'green' : 'gold')}>
                  <Cloud size={12} />
                  {isCloudinaryConfigured() ? 'Cloudinary CDN Active' : 'Local Fallback (Set Cloudinary in Admin)'}
                </span>
              </div>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: '#6e5046' }}>
                Upload images &amp; audio directly to Cloudinary CDN or paste any Cloudinary / external URL.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 14,
                }}
              >
                <MediaUploadField
                  label="Bride's Family Photo"
                  value={event.details.bride_family.family_photo || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/family`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      bride_family: { ...d.bride_family, family_photo: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Groom's Family Photo"
                  value={event.details.groom_family.family_photo || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/family`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      groom_family: { ...d.groom_family, family_photo: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Hero Hawa Mahal Artwork"
                  value={event.details.artwork?.hawa_mahal || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, hawa_mahal: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Patrika Gate Artwork"
                  value={event.details.artwork?.patrika_gate || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, patrika_gate: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Palace Wall Backdrop (Functions Section)"
                  value={event.details.artwork?.palace_wall || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, palace_wall: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Jal Mahal Skyline Photo"
                  value={event.details.artwork?.palace_skyline || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, palace_skyline: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Family Arch Banner"
                  value={event.details.artwork?.family_arch || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, family_arch: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Deity Portrait (Ganesh Ji / Shrine)"
                  value={event.details.artwork?.deity_ganesh || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, deity_ganesh: url },
                    }))
                  }
                />
                <MediaUploadField
                  label="Amer Fort Finale Photo"
                  value={event.details.artwork?.amer_fort || ''}
                  folder={`gulabi-patrika/${event.custom_event_id}/artwork`}
                  onChange={(url) =>
                    updateDetails((d) => ({
                      ...d,
                      artwork: { ...d.artwork, amer_fort: url },
                    }))
                  }
                />
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Ceremony Photos</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: 12,
                }}
              >
                {event.details.events.map((cer, idx) => (
                  <MediaUploadField
                    key={cer.id}
                    label={cer.name}
                    value={cer.image || ''}
                    folder={`gulabi-patrika/${event.custom_event_id}/ceremonies`}
                    onChange={(url) =>
                      updateDetails((d) => {
                        const next = [...d.events];
                        next[idx] = { ...next[idx], image: url };
                        return { ...d, events: next };
                      })
                    }
                  />
                ))}
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Story Runway Photos</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: 12,
                }}
              >
                {event.details.story_photos.map((sp, idx) => (
                  <MediaUploadField
                    key={idx}
                    label={`Photo ${idx + 1}: ${sp.caption || 'Memory'}`}
                    value={sp.image || ''}
                    folder={`gulabi-patrika/${event.custom_event_id}/story`}
                    onChange={(url) =>
                      updateDetails((d) => {
                        const next = [...d.story_photos];
                        next[idx] = { ...next[idx], image: url };
                        return { ...d, story_photos: next };
                      })
                    }
                  />
                ))}
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Background Wedding Music (Audio)</h3>
              <MediaUploadField
                label="Wedding Song (MP3 / M4A / WAV)"
                value={event.details.music.music_url || ''}
                accept="audio/*"
                resourceType="video"
                isAudio
                folder={`gulabi-patrika/${event.custom_event_id}/audio`}
                placeholder="https://res.cloudinary.com/.../song.mp3"
                onChange={(url) =>
                  updateDetails((d) => ({
                    ...d,
                    music: { ...d.music, music_url: url, enabled: Boolean(url) || d.music.enabled },
                  }))
                }
              />
            </div>
          </div>
        )}

        {/* TAB 5: EVENT DETAILS & PASSCODE */}
        {tab === 'details' && (
          <div style={{ ...cardBoxStyle, display: 'grid', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 17 }}>Dulha &amp; Dulhan, Tradition, Venue &amp; Passcode</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 14,
              }}
            >
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Dulhan (Bride) First Name</label>
                <input
                  value={event.details.bride_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, bride_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Dulha (Groom) First Name</label>
                <input
                  value={event.details.groom_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, groom_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Dulhan (Bride) Full Name</label>
                <input
                  value={event.details.bride_full_name || ''}
                  placeholder={event.details.bride_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, bride_full_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Dulha (Groom) Full Name</label>
                <input
                  value={event.details.groom_full_name || ''}
                  placeholder={event.details.groom_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, groom_full_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Bride&apos;s Father Name</label>
                <input
                  value={event.details.bride_family.father_name}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      bride_family: { ...d.bride_family, father_name: e.target.value },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Bride&apos;s Mother Name</label>
                <input
                  value={event.details.bride_family.mother_name}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      bride_family: { ...d.bride_family, mother_name: e.target.value },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Groom&apos;s Father Name</label>
                <input
                  value={event.details.groom_family.father_name}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      groom_family: { ...d.groom_family, father_name: e.target.value },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Groom&apos;s Mother Name</label>
                <input
                  value={event.details.groom_family.mother_name}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      groom_family: { ...d.groom_family, mother_name: e.target.value },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Tradition</label>
                <select
                  value={event.details.tradition}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      tradition: e.target.value as 'jain' | 'hindu',
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="jain">Jain (Mahavir)</option>
                  <option value="hindu">Hindu (Ganesh)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Wedding Date</label>
                <input
                  type="date"
                  value={event.details.wedding_date}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, wedding_date: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Wedding Time</label>
                <input
                  placeholder="05:15 PM"
                  value={event.details.wedding_time}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, wedding_time: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Venue</label>
                <input
                  value={event.details.venue_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, venue_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>City</label>
                <input
                  value={event.details.venue_city}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, venue_city: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Venue Google Maps URL</label>
                <input
                  placeholder="https://maps.app.goo.gl/..."
                  value={event.details.venue_map_url || ''}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, venue_map_url: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Families&apos; Signature</label>
                <input
                  placeholder="Verma & Mehra Families"
                  value={event.details.family_sign || ''}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, family_sign: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Music MP3 URL (optional)</label>
                <input
                  placeholder="https://.../song.mp3"
                  value={event.details.music.music_url || ''}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      music: { ...d.music, music_url: e.target.value },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Music Start Time (seconds)</label>
                <input
                  type="number"
                  min={0}
                  value={event.details.music.start_time ?? 0}
                  onChange={(e) =>
                    updateDetails((d) => ({
                      ...d,
                      music: { ...d.music, start_time: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', paddingTop: 18 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={event.details.music.enabled !== false}
                    onChange={(e) =>
                      updateDetails((d) => ({
                        ...d,
                        music: { ...d.music, enabled: e.target.checked },
                      }))
                    }
                  />
                  Enable Background Music Player
                </label>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Couple Panel Passcode PIN</label>
                <input
                  value={event.host_pin}
                  onChange={(e) => {
                    dataService.updateEventMeta(event.id, { host_pin: e.target.value });
                    refresh();
                  }}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600 }}>
                WhatsApp Share Template (<code>{'{guest-name}'}</code> and <code>{'{unique-link}'}</code>)
              </label>
              <textarea
                rows={4}
                value={event.details.invitation_message_template || ''}
                onChange={(e) =>
                  updateDetails((d) => ({
                    ...d,
                    invitation_message_template: e.target.value,
                  }))
                }
                style={{ ...inputStyle, marginTop: 4 }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
