import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import { dataService } from '../lib/dataService';
import type { EventDetails, EventRecord, GuestRecord } from '../types/invitation';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const DashboardPage: React.FC = () => {
  const [events, setEvents] = useState<EventRecord[]>(() => dataService.getAllEvents());
  const event = events[0];
  const [guests, setGuests] = useState<GuestRecord[]>(() =>
    event ? dataService.getGuestsForEvent(event.id) : []
  );
  const [tab, setTab] = useState<'guests' | 'details' | 'media'>('guests');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New guest form state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCeremonies, setNewCeremonies] = useState<string[]>(() =>
    event ? event.details.events.map((e) => e.id) : []
  );

  const refresh = () => {
    const evs = dataService.getAllEvents();
    setEvents(evs);
    if (evs[0]) setGuests(dataService.getGuestsForEvent(evs[0].id));
  };

  const stats = useMemo(() => {
    const total = guests.length;
    const viewed = guests.filter((g) => g.viewed).length;
    const accepted = guests.filter((g) => g.accepted).length;
    return { total, viewed, accepted };
  }, [guests]);

  if (!event) return null;

  const updateDetails = (updater: (prev: EventDetails) => EventDetails) => {
    const next = updater(event.details);
    dataService.updateEventDetails(event.id, next);
    refresh();
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    dataService.upsertGuest(event.id, {
      name: newName.trim(),
      mobile_number: newPhone.trim(),
      allowed_ceremony_ids: newCeremonies,
    });
    setNewName('');
    setNewPhone('');
    refresh();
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

  const inviteUrl = (g: GuestRecord) =>
    `${window.location.origin}/invite/${event.custom_event_id}/${g.custom_guest_id}`;

  const copyLink = async (g: GuestRecord) => {
    const url = inviteUrl(g);
    await navigator.clipboard.writeText(url);
    setCopiedId(g.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const whatsappUrl = (g: GuestRecord) => {
    const tpl =
      event.details.invitation_message_template ||
      'Dear {guest-name}, you are cordially invited: {unique-link}';
    const text = tpl
      .replace(/\{guest-name\}/g, g.name)
      .replace(/\{unique-link\}/g, inviteUrl(g));
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const box: React.CSSProperties = {
    background: '#fffdf8',
    border: '1px solid #e7d5b5',
    borderRadius: 16,
    padding: 20,
    boxShadow: '0 8px 24px rgba(80, 20, 28, 0.06)',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 10,
    border: '1px solid #d7bfa0',
    font: 'inherit',
    background: '#fff',
    boxSizing: 'border-box',
  };

  const btnPrimary: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '9px 16px',
    borderRadius: 999,
    border: '1px solid #c9952e',
    background: 'linear-gradient(180deg, #8b1931, #6b1f2a)',
    color: '#fff7e6',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
    fontSize: 13,
  };

  const btnOutline: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 13px',
    borderRadius: 999,
    border: '1px solid #d5b98b',
    background: '#fffaf0',
    color: '#6b1f2a',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
    fontSize: 12.5,
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #fdfaf4 0%, #f7ebd4 100%)',
        color: '#4a1d24',
        fontFamily: 'Inter, system-ui, sans-serif',
        padding: '28px 18px 64px',
      }}
    >
      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gap: 22 }}>
        {/* Header */}
        <header
          style={{
            ...box,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 12, letterSpacing: '0.16em', color: '#a9761f', fontWeight: 700 }}>
              UTSAVY-STYLE MULTI-GUEST STUDIO · CODE {event.custom_event_id}
            </div>
            <h1
              style={{
                margin: '4px 0 2px',
                fontFamily: 'Playfair Display, serif',
                fontSize: 'clamp(1.5rem, 3vw, 2.1rem)',
              }}
            >
              {event.name}
            </h1>
            <div style={{ fontSize: 13, color: '#7a5a50' }}>
              Pack: <strong>{event.pack_slug}</strong> · {event.details.venue_name},{' '}
              {event.details.venue_city}
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link to={`/invite/${event.custom_event_id}/13W`} style={btnPrimary}>
              <ExternalLink size={14} /> Preview 13W Invite
            </Link>
            <button
              type="button"
              style={btnOutline}
              onClick={() => {
                dataService.resetDemoStore();
                refresh();
              }}
            >
              <RotateCcw size={14} /> Reset Demo
            </button>
          </div>
        </header>

        {/* Stats + Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setTab('guests')}
              style={tab === 'guests' ? btnPrimary : btnOutline}
            >
              <Users size={14} /> Guests &amp; Access ({stats.total})
            </button>
            <button
              type="button"
              onClick={() => setTab('media')}
              style={tab === 'media' ? btnPrimary : btnOutline}
            >
              <ImageIcon size={14} /> Real Photos &amp; Artwork
            </button>
            <button
              type="button"
              onClick={() => setTab('details')}
              style={tab === 'details' ? btnPrimary : btnOutline}
            >
              Event Details &amp; Music
            </button>
          </div>
          <div style={{ fontSize: 13, color: '#6e5046' }}>
            Viewed: <strong>{stats.viewed}</strong> / {stats.total} · Accepted:{' '}
            <strong>{stats.accepted}</strong> / {stats.total}
          </div>
        </div>

        {/* TAB 1: MULTI-GUEST MANAGEMENT */}
        {tab === 'guests' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={box}>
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
                <h2 style={{ margin: 0, fontSize: 17 }}>Add Guest &amp; Assign Ceremonies</h2>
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
                    placeholder="Guest Name (e.g. Amit & Neha)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    style={inputStyle}
                  />
                  <input
                    placeholder="WhatsApp / Mobile (optional)"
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
                    <Plus size={14} /> Add Guest
                  </button>
                </div>
              </form>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {guests.map((g) => (
                <div key={g.id} style={box}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 12,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                      </div>
                      <div style={{ fontSize: 12.5, color: '#7a5a50', marginTop: 4 }}>
                        {g.viewed ? `Viewed (${g.view_count}x)` : 'Not viewed yet'} ·{' '}
                        {g.accepted ? 'Accepted ✓' : 'Pending RSVP'}
                        {g.rsvp_data?.guests_count
                          ? ` · ${g.rsvp_data.guests_count} guest(s), ${g.rsvp_data.meal_preference || ''}`
                          : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <Link
                        to={`/invite/${event.custom_event_id}/${g.custom_guest_id}`}
                        style={btnOutline}
                      >
                        <ExternalLink size={13} /> Open
                      </Link>
                      <button type="button" style={btnOutline} onClick={() => copyLink(g)}>
                        {copiedId === g.id ? <Check size={13} /> : <Copy size={13} />}
                        {copiedId === g.id ? 'Copied' : 'Copy Link'}
                      </button>
                      <a
                        href={whatsappUrl(g)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={btnOutline}
                      >
                        <Share2 size={13} /> WhatsApp
                      </a>
                      <button
                        type="button"
                        style={{ ...btnOutline, color: '#991b1b' }}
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

        {/* TAB 2: REAL PHOTOS & ARTWORK UPLOADS */}
        {tab === 'media' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={box}>
              <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>
                Real Artwork &amp; Family / Story Photos
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: '#6e5046' }}>
                Upload real images directly here or drop files into{' '}
                <code>public/assets/gulabi-patrika/</code> (see <code>README.md</code> there).
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Bride&apos;s Family Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    style={inputStyle}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await fileToDataUrl(f);
                      updateDetails((d) => ({
                        ...d,
                        bride_family: { ...d.bride_family, family_photo: url },
                      }));
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Groom&apos;s Family Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    style={inputStyle}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await fileToDataUrl(f);
                      updateDetails((d) => ({
                        ...d,
                        groom_family: { ...d.groom_family, family_photo: url },
                      }));
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Hero Hawa Mahal Artwork</label>
                  <input
                    type="file"
                    accept="image/*"
                    style={inputStyle}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await fileToDataUrl(f);
                      updateDetails((d) => ({
                        ...d,
                        artwork: { ...d.artwork, hawa_mahal: url },
                      }));
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Patrika Gate Artwork</label>
                  <input
                    type="file"
                    accept="image/*"
                    style={inputStyle}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await fileToDataUrl(f);
                      updateDetails((d) => ({
                        ...d,
                        artwork: { ...d.artwork, patrika_gate: url },
                      }));
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={box}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Ceremony Photos</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 12,
                }}
              >
                {event.details.events.map((cer, idx) => (
                  <div key={cer.id}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>{cer.name}</label>
                    <input
                      type="file"
                      accept="image/*"
                      style={inputStyle}
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await fileToDataUrl(f);
                        updateDetails((d) => {
                          const next = [...d.events];
                          next[idx] = { ...next[idx], image: url };
                          return { ...d, events: next };
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div style={box}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Story Runway Photos</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 12,
                }}
              >
                {event.details.story_photos.map((sp, idx) => (
                  <div key={idx}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Photo {idx + 1}: {sp.caption || 'Memory'}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      style={inputStyle}
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await fileToDataUrl(f);
                        updateDetails((d) => {
                          const next = [...d.story_photos];
                          next[idx] = { ...next[idx], image: url };
                          return { ...d, story_photos: next };
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EVENT DETAILS */}
        {tab === 'details' && (
          <div style={box}>
            <h2 style={{ margin: '0 0 14px', fontSize: 17 }}>Couple, Tradition &amp; Venue</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 14,
              }}
            >
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Bride First Name</label>
                <input
                  value={event.details.bride_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, bride_name: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Groom First Name</label>
                <input
                  value={event.details.groom_name}
                  onChange={(e) =>
                    updateDetails((d) => ({ ...d, groom_name: e.target.value }))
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
