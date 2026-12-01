import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { TemplateProps } from '../../types/invitation';
import './ivory-floral-book.css';

const PAGE_LABELS = ['Save the Date', 'Bride & Groom', 'Celebrations', 'Venue & Time', 'RSVP & Wishes'];

function parseDateParts(dateStr: string) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) {
    return { day: '14', month: 'Feb', year: '2027', full: dateStr };
  }
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
    year: String(d.getFullYear()),
    full: d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

function parseTargetMs(dateStr: string, timeStr?: string): number {
  if (!dateStr) return NaN;
  let hh = 17;
  let mm = 15;
  const m = (timeStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (m) {
    hh = parseInt(m[1], 10);
    mm = parseInt(m[2], 10);
    const mer = (m[3] || '').toUpperCase();
    if (mer === 'PM' && hh < 12) hh += 12;
    if (mer === 'AM' && hh === 12) hh = 0;
  }
  return new Date(`${dateStr}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`).getTime();
}

const CornerFiligree: React.FC<{ className: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path
      d="M6 66 V14 Q6 6 14 6 H66 M14 40 C14 20 22 14 40 14 M10 24 C20 24 24 20 24 10"
      stroke="#a67c37"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <circle cx="19" cy="19" r="3" fill="#fffaf0" stroke="#a67c37" strokeWidth="1.2" />
    <circle cx="32" cy="14" r="1.6" fill="#a67c37" />
    <circle cx="14" cy="32" r="1.6" fill="#a67c37" />
  </svg>
);

const GoldRoseBouquet: React.FC<{ className: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 220 170" fill="none" aria-hidden="true">
    <g stroke="#9b722f" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      {/* Stems & leaves */}
      <path d="M12 162 C44 128 72 104 114 78" />
      <path d="M40 164 C66 138 102 122 152 114" />
      <path d="M26 118 C16 96 20 72 34 52" />
      <path d="M34 74 C44 68 54 70 60 78 C50 84 40 82 34 74 Z" fill="rgba(194,154,82,0.12)" />
      <path d="M118 118 C132 104 150 102 164 110 C152 124 132 126 118 118 Z" fill="rgba(194,154,82,0.12)" />
      <path d="M78 96 C66 78 72 60 88 52 C92 70 88 86 78 96 Z" fill="rgba(194,154,82,0.1)" />
      {/* Main Rose 1 */}
      <circle cx="56" cy="126" r="24" fill="#f7f0e2" />
      <path d="M56 108 C46 110 42 120 48 128 C54 134 64 132 66 124 C68 116 62 112 56 116 C52 118 52 124 56 124" />
      <path d="M38 118 C34 132 42 146 58 146 C72 146 80 132 76 118" />
      <path d="M42 110 C50 102 64 102 72 112" />
      {/* Rose 2 */}
      <circle cx="116" cy="140" r="19" fill="#f7f0e2" />
      <path d="M116 126 C108 128 104 136 110 142 C116 148 124 146 126 138 C128 132 122 128 116 132" />
      <path d="M100 134 C98 146 106 156 118 156 C128 156 134 146 132 134" />
      {/* Bud */}
      <path d="M158 112 C164 100 176 96 184 102 C180 114 170 120 158 112 Z" fill="#f7f0e2" />
      <circle cx="24" cy="46" r="3" fill="#b6893e" stroke="none" opacity="0.6" />
      <circle cx="32" cy="36" r="2.2" fill="#b6893e" stroke="none" opacity="0.5" />
    </g>
  </svg>
);

const IvoryFloralBookTemplate: React.FC<TemplateProps> = ({
  eventDetails,
  guestName,
  accepted,
  onAccept,
  wishesEnabled,
  wishes,
  onSubmitWish,
}) => {
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const touchXRef = useRef<number | null>(null);

  const [cd, setCd] = useState({ days: '00', hrs: '00', min: '00', sec: '00', started: false });
  const [rsvpDone, setRsvpDone] = useState(accepted);
  const [wishName, setWishName] = useState(guestName);
  const [wishMsg, setWishMsg] = useState('');
  const [wishSent, setWishSent] = useState('');

  useEffect(() => {
    setRsvpDone(accepted);
  }, [accepted]);

  useEffect(() => {
    const tick = () => {
      const target = parseTargetMs(eventDetails.wedding_date, eventDetails.wedding_time);
      const diff = target - Date.now();
      if (Number.isNaN(target) || diff <= 0) {
        setCd({ days: '00', hrs: '00', min: '00', sec: '00', started: true });
        return;
      }
      setCd({
        days: String(Math.floor(diff / 86400e3)).padStart(2, '0'),
        hrs: String(Math.floor((diff % 86400e3) / 3600e3)).padStart(2, '0'),
        min: String(Math.floor((diff % 3600e3) / 60e3)).padStart(2, '0'),
        sec: String(Math.floor((diff % 60e3) / 1e3)).padStart(2, '0'),
        started: false,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [eventDetails.wedding_date, eventDetails.wedding_time]);

  const startAppliedRef = useRef(false);

  useEffect(() => {
    startAppliedRef.current = false;
  }, [eventDetails.music?.music_url, eventDetails.music?.start_time]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      const startTime = eventDetails.music?.start_time || 0;
      if (!startAppliedRef.current && startTime > 0 && audio.currentTime < 0.5) {
        try {
          audio.currentTime = startTime;
        } catch {
          // Ignore seek errors before metadata loads
        }
        startAppliedRef.current = true;
      }
      audio.play().catch(() => setPlaying(false));
    }
  };

  const first =
    eventDetails.display_order === 'groom' ? eventDetails.groom_name : eventDetails.bride_name;
  const second =
    eventDetails.display_order === 'groom' ? eventDetails.bride_name : eventDetails.groom_name;

  const dateParts = useMemo(
    () => parseDateParts(eventDetails.wedding_date),
    [eventDetails.wedding_date]
  );

  const coverPhoto =
    eventDetails.story_photos?.[0]?.image ||
    eventDetails.bride_family?.family_photo ||
    '/assets/gulabi-patrika/story-1.jpg';

  const totalPages = PAGE_LABELS.length;
  const goNext = () => setPage((p) => Math.min(totalPages - 1, p + 1));
  const goPrev = () => setPage((p) => Math.max(0, p - 1));

  const ytMatch = (eventDetails.wedding_video_url || '').match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );

  return (
    <div className="ivory-floral-root">
      <div className="ifb-shell">
        <div className="ifb-topbar">
          <div className="ifb-page-tabs" role="tablist" aria-label="Invitation pages">
            {PAGE_LABELS.map((lbl, i) => (
              <button
                key={lbl}
                type="button"
                className="ifb-tab-btn"
                aria-current={page === i ? 'page' : undefined}
                onClick={() => setPage(i)}
              >
                {i + 1}. {lbl}
              </button>
            ))}
          </div>
          {eventDetails.music?.enabled !== false && eventDetails.music?.music_url && (
            <button
              type="button"
              className={`ifb-music-btn${playing ? ' on' : ''}`}
              onClick={toggleMusic}
              aria-label={playing ? 'Pause the music' : 'Play background music'}
              aria-pressed={playing}
            >
              ♫
            </button>
          )}
        </div>

        <div
          className="ifb-book"
          onTouchStart={(e) => {
            touchXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchXRef.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? touchXRef.current) - touchXRef.current;
            touchXRef.current = null;
            if (dx < -45) goNext();
            if (dx > 45) goPrev();
          }}
        >
          {[0, 1, 2, 3, 4].map((idx) => {
            const state = idx === page ? 'active' : idx < page ? 'past' : 'future';
            return (
              <article key={idx} className="ifb-page" data-state={state}>
                <div className="ifb-frame" aria-hidden="true" />
                <CornerFiligree className="ifb-corner tl" />
                <CornerFiligree className="ifb-corner tr" />
                <GoldRoseBouquet className="ifb-roses l" />
                <GoldRoseBouquet className="ifb-roses r" />

                <div className="ifb-page-content">
                  {idx === 0 && (
                    <>
                      <p className="ifb-kicker">Invite You to Celebrate</p>
                      <h1 className="ifb-save-title">SAVE THE DATE</h1>
                      <div className="ifb-photo-wreath">
                        <svg className="ifb-wreath-svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">
                          <circle cx="120" cy="120" r="108" stroke="rgba(166,124,55,0.45)" strokeWidth="1" />
                          <circle cx="120" cy="120" r="103" stroke="rgba(166,124,55,0.28)" strokeWidth="0.8" strokeDasharray="3 4" />
                          <g stroke="#9b722f" strokeWidth="1.1" opacity="0.85">
                            <path d="M24 96 C14 76 22 52 38 42 C36 62 32 80 24 96 Z" fill="rgba(194,154,82,0.12)" />
                            <path d="M20 124 C10 108 12 88 22 74" />
                            <path d="M216 96 C226 76 218 52 202 42 C204 62 208 80 216 96 Z" fill="rgba(194,154,82,0.12)" />
                            <path d="M220 124 C230 108 228 88 218 74" />
                            <circle cx="38" cy="40" r="3" fill="#c19344" stroke="none" />
                            <circle cx="202" cy="40" r="3" fill="#c19344" stroke="none" />
                            <circle cx="18" cy="140" r="2.2" fill="#c19344" stroke="none" />
                            <circle cx="222" cy="140" r="2.2" fill="#c19344" stroke="none" />
                          </g>
                        </svg>
                        <img src={coverPhoto} alt={`${first} & ${second}`} />
                      </div>
                      <h2 className="ifb-names">
                        {first} &amp; {second}
                      </h2>
                      <div className="ifb-date-trio">
                        <div className="ifb-date-col">
                          <small>at.</small>
                          <strong>{eventDetails.wedding_time || '05:15 PM'}</strong>
                        </div>
                        <div className="ifb-date-col ifb-date-mid">
                          <strong>{dateParts.day}</strong>
                          <small>{dateParts.month}</small>
                        </div>
                        <div className="ifb-date-col">
                          <small>Year</small>
                          <strong>{dateParts.year}</strong>
                        </div>
                      </div>
                      <p className="ifb-guest-line">
                        Dear <strong>{guestName}</strong>, you are cordially invited
                      </p>
                      <div>
                        <button type="button" className="ifb-btn" onClick={goNext}>
                          Open Next Page →
                        </button>
                      </div>
                    </>
                  )}

                  {idx === 1 && (
                    <>
                      <p className="ifb-sec-kicker" lang="hi">
                        ॥ परिवार से मिलिए ॥
                      </p>
                      <h2 className="ifb-sec-title">Bride &amp; Groom</h2>
                      <p className="ifb-kicker" style={{ fontSize: 14 }}>
                        {eventDetails.invite_lead ||
                          'With the blessings of our elders, we invite you to celebrate'}
                      </p>
                      <div className="ifb-couple-pair">
                        <div className="ifb-fam-box">
                          <img
                            src={
                              eventDetails.bride_family?.family_photo ||
                              '/assets/gulabi-patrika/family-bride.jpg'
                            }
                            alt={eventDetails.bride_name}
                          />
                          <span>THE BRIDE · दुल्हन</span>
                          <strong>{eventDetails.bride_full_name || eventDetails.bride_name}</strong>
                          <p>
                            D/o {eventDetails.bride_family?.father_name} &amp;{' '}
                            {eventDetails.bride_family?.mother_name}
                          </p>
                        </div>
                        <div className="ifb-fam-box">
                          <img
                            src={
                              eventDetails.groom_family?.family_photo ||
                              '/assets/gulabi-patrika/family-groom.jpg'
                            }
                            alt={eventDetails.groom_name}
                          />
                          <span>THE GROOM · दूल्हा</span>
                          <strong>{eventDetails.groom_full_name || eventDetails.groom_name}</strong>
                          <p>
                            S/o {eventDetails.groom_family?.father_name} &amp;{' '}
                            {eventDetails.groom_family?.mother_name}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {idx === 2 && (
                    <>
                      <p className="ifb-sec-kicker" lang="hi">
                        ॥ शुभ कर्मणम् ॥
                      </p>
                      <h2 className="ifb-sec-title">Wedding Celebrations</h2>
                      <div className="ifb-ev-list">
                        {eventDetails.events.map((ev) => (
                          <div key={ev.id} className="ifb-ev-item">
                            <img
                              src={ev.image || '/assets/gulabi-patrika/ev-reception.jpg'}
                              alt={ev.name}
                            />
                            <div>
                              <h4>{ev.name}</h4>
                              <p>
                                {parseDateParts(ev.event_date).full} · {ev.time}
                              </p>
                              <p>
                                <a
                                  href={ev.map_link || eventDetails.venue_map_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {ev.venue} ↗
                                </a>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {idx === 3 && (
                    <>
                      <p className="ifb-sec-kicker">COUNTING THE DAYS</p>
                      <h2 className="ifb-sec-title">Venue &amp; Countdown</h2>
                      <div className="ifb-cd-row">
                        <div className="ifb-cd-box">
                          <b>{cd.days}</b>
                          <span>DAYS</span>
                        </div>
                        <div className="ifb-cd-box">
                          <b>{cd.hrs}</b>
                          <span>HOURS</span>
                        </div>
                        <div className="ifb-cd-box">
                          <b>{cd.min}</b>
                          <span>MINS</span>
                        </div>
                        <div className="ifb-cd-box">
                          <b>{cd.sec}</b>
                          <span>SECS</span>
                        </div>
                      </div>
                      <p className="ifb-kicker" style={{ fontSize: 15 }}>
                        <strong>{eventDetails.venue_name}</strong>, {eventDetails.venue_city} ·{' '}
                        {dateParts.full}
                      </p>
                      {eventDetails.venue_map_url && (
                        <div>
                          <a
                            className="ifb-btn alt"
                            href={eventDetails.venue_map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Open Google Maps ↗
                          </a>
                        </div>
                      )}
                      {eventDetails.wedding_video_url ? (
                        <div
                          style={{
                            aspectRatio: '16/9',
                            borderRadius: 10,
                            overflow: 'hidden',
                            border: '1px solid var(--gold-line)',
                          }}
                        >
                          {ytMatch ? (
                            <iframe
                              src={`https://www.youtube.com/embed/${ytMatch[1]}?rel=0`}
                              title="Wedding Video"
                              style={{ width: '100%', height: '100%', border: 0 }}
                              allowFullScreen
                            />
                          ) : (
                            <video
                              src={eventDetails.wedding_video_url}
                              controls
                              playsInline
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          )}
                        </div>
                      ) : (
                        eventDetails.story_photos?.length > 0 && (
                          <div className="ifb-story-strip">
                            {eventDetails.story_photos.map((sp, sIdx) => (
                              <img key={sIdx} src={sp.image} alt={sp.caption || 'Memory'} />
                            ))}
                          </div>
                        )
                      )}
                    </>
                  )}

                  {idx === 4 && (
                    <>
                      <p className="ifb-sec-kicker">R S V P &amp; BLESSINGS</p>
                      <h2 className="ifb-sec-title">Confirm &amp; Bless Us</h2>
                      <p className="ifb-kicker" style={{ fontSize: 14 }}>
                        Dear {guestName}, {eventDetails.closing_note || 'we await your gracious presence.'}
                      </p>
                      <div>
                        <button
                          type="button"
                          className={`ifb-btn${rsvpDone ? ' alt' : ''}`}
                          onClick={async () => {
                            if (rsvpDone) return;
                            setRsvpDone(true);
                            await onAccept({ guests_count: 1, meal_preference: 'Vegetarian / Jain' });
                          }}
                        >
                          {rsvpDone ? '✓ Invitation Accepted' : 'Accept Invitation'}
                        </button>
                      </div>
                      {wishesEnabled && (
                        <div className="ifb-wish-box">
                          {wishes.slice(0, 2).map((w) => (
                            <div key={w.id} className="ifb-wish-card">
                              <p>&ldquo;{w.message}&rdquo;</p>
                              <b>— {w.guest_name}</b>
                            </div>
                          ))}
                          <form
                            style={{ display: 'grid', gap: 6, marginTop: 4 }}
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!wishName.trim() || !wishMsg.trim()) return;
                              await onSubmitWish(wishName.trim(), wishMsg.trim());
                              setWishMsg('');
                              setWishSent('Thank you for your warm blessings!');
                            }}
                          >
                            <input
                              className="ifb-input"
                              value={wishName}
                              onChange={(e) => setWishName(e.target.value)}
                              placeholder="Your Name"
                            />
                            <textarea
                              className="ifb-textarea"
                              rows={2}
                              value={wishMsg}
                              onChange={(e) => setWishMsg(e.target.value)}
                              placeholder="Write your blessings for the couple..."
                            />
                            <button type="submit" className="ifb-btn">
                              Send Blessing
                            </button>
                            {wishSent && (
                              <div style={{ fontSize: 12, color: '#166534', textAlign: 'center' }}>
                                {wishSent}
                              </div>
                            )}
                          </form>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="ifb-nav">
          <button
            type="button"
            className="ifb-nav-arr"
            disabled={page === 0}
            onClick={goPrev}
            aria-label="Previous card page"
          >
            ←
          </button>
          <span className="ifb-nav-pill">
            PAGE {page + 1} / {totalPages} · {PAGE_LABELS[page]}
          </span>
          <button
            type="button"
            className="ifb-nav-arr"
            disabled={page === totalPages - 1}
            onClick={goNext}
            aria-label="Next card page"
          >
            →
          </button>
        </div>
      </div>

      {eventDetails.music?.enabled !== false && eventDetails.music?.music_url && (
        <audio
          ref={audioRef}
          src={eventDetails.music.music_url}
          loop
          preload="auto"
          onLoadedMetadata={() => {
            const startTime = eventDetails.music?.start_time || 0;
            if (audioRef.current && startTime > 0 && !startAppliedRef.current) {
              try {
                audioRef.current.currentTime = startTime;
                startAppliedRef.current = true;
              } catch {
                // Ignore seek errors
              }
            }
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      )}
    </div>
  );
};

export default IvoryFloralBookTemplate;
