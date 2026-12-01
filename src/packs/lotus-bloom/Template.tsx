import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { TemplateProps } from '../../types/invitation';
import './lotus-bloom.css';

function fmtLongDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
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

const LotusCrownCrest: React.FC = () => (
  <svg className="lb-lotus-crest" viewBox="0 0 140 84" aria-hidden="true">
    <g stroke="#d5a648" strokeWidth="1.2">
      <path d="M22 72 Q42 52 54 64 Q44 76 22 72 Z" fill="#4f8139" />
      <path d="M118 72 Q98 52 86 64 Q96 76 118 72 Z" fill="#4f8139" />
      <path d="M70 10 C55 28 53 52 70 68 C87 52 85 28 70 10 Z" fill="#d92b5e" />
      <path d="M48 22 C35 40 42 60 66 68 C62 48 56 32 48 22 Z" fill="#b91d4a" />
      <path d="M92 22 C105 40 98 60 74 68 C78 48 84 32 92 22 Z" fill="#b91d4a" />
      <path d="M30 40 C24 56 38 68 62 70 C52 56 42 46 30 40 Z" fill="#f1668e" />
      <path d="M110 40 C116 56 102 68 78 70 C88 56 98 46 110 40 Z" fill="#f1668e" />
      <ellipse cx="70" cy="68" rx="14" ry="5.5" fill="#f2c96e" />
    </g>
  </svg>
);

const HangingBellString: React.FC<{ side: 'l' | 'r' }> = ({ side }) => (
  <svg className={`lb-bell-string ${side}`} viewBox="0 0 32 260" aria-hidden="true">
    <line x1="16" y1="0" x2="16" y2="232" stroke="#c89432" strokeWidth="1.8" />
    {[24, 48, 72, 96, 120, 144, 168, 192].map((y, idx) => (
      <g key={y}>
        <circle cx="16" cy={y} r={idx % 2 === 0 ? 5.2 : 4.2} fill="#fffaf0" stroke="#e3b659" strokeWidth="1" />
        {idx % 2 === 1 && <circle cx="16" cy={y + 10} r="2.6" fill="#d92b5e" />}
      </g>
    ))}
    <path d="M8 232 Q16 218 24 232 L26 244 H6 Z" fill="#d99a32" stroke="#7d5210" strokeWidth="1" />
    <circle cx="16" cy="248" r="3" fill="#7d5210" />
  </svg>
);

const LotusBloomTemplate: React.FC<TemplateProps> = ({
  eventDetails,
  guestName,
  accepted,
  onAccept,
  wishesEnabled,
  wishes,
  onSubmitWish,
}) => {
  const [evIdx, setEvIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [cd, setCd] = useState({ days: '00', hrs: '00', min: '00', sec: '00', started: false });
  const [rsvpDone, setRsvpDone] = useState(accepted);
  const [wishName, setWishName] = useState(guestName);
  const [wishText, setWishText] = useState('');
  const [wishStatus, setWishStatus] = useState('');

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

  const mangalacharan =
    eventDetails.tradition === 'jain' ? 'श्री १००८ आदिश्वराय नमः ।' : '॥ श्री गणेशाय नमः ॥';

  const events = useMemo(() => eventDetails.events || [], [eventDetails.events]);

  return (
    <div className="lotus-bloom-root">
      {eventDetails.music?.enabled !== false && eventDetails.music?.music_url && (
        <button
          type="button"
          className={`lb-music${playing ? ' on' : ''}`}
          onClick={toggleMusic}
          aria-label={playing ? 'Pause the music' : 'Play background music'}
          aria-pressed={playing}
        >
          ♫
        </button>
      )}

      {/* 1. PALACE SKYLINE & MARIGOLD-JASMINE TORAN HERO */}
      <section className="lb-hero">
        <div className="lb-hero-top">
          <p className="lb-shri" lang="hi">{mangalacharan}</p>
          <h1 className="lb-hero-names">
            {first} &amp; {second}
          </h1>
          <p className="lb-hero-sub">
            {fmtLongDate(eventDetails.wedding_date)} · {eventDetails.venue_name}, {eventDetails.venue_city}
          </p>
          <span className="lb-guest-pill">
            Dear <strong>{guestName}</strong>, you are cordially invited
          </span>
        </div>
        <div className="lb-toran-banner">
          <img
            src="/assets/lotus-bloom/palace-marigold-toran.jpg"
            alt="Palace Marigold and Jasmine Toran"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/assets/gulabi-patrika/palace-skyline.jpg';
            }}
          />
        </div>
      </section>

      {/* 2. SANDSTONE FLORAL ARCH WALL & LOTUS CROWN EVENT DECK */}
      {events.length > 0 && (
        <section className="lb-wall">
          <img
            src="/assets/lotus-bloom/sandstone-floral-wall.jpg"
            alt=""
            className="lb-wall-bg"
            aria-hidden="true"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/assets/gulabi-patrika/palace-wall.jpg';
            }}
          />
          <div className="lb-wall-scrim" aria-hidden="true" />

          <div className="lb-wall-head">
            <p lang="hi">॥ शुभ कर्मणम् ॥</p>
            <h2>Wedding Celebrations</h2>
          </div>

          <div className="lb-deck-wrap">
            <div className="lb-deck">
              {events.map((ev, i) => {
                const n = events.length;
                const safeIdx = evIdx % n;
                const d = (i - safeIdx + n) % n;
                const pos =
                  d === 0
                    ? 'on'
                    : d === 1
                    ? 'next'
                    : d === n - 1
                    ? 'prev'
                    : d <= n / 2
                    ? 'offr'
                    : 'offl';
                return (
                  <article
                    key={ev.id}
                    className="lb-slide"
                    data-theme={ev.event_type || 'others'}
                    data-pos={pos}
                    onClick={() => {
                      if (pos === 'next' || pos === 'prev') setEvIdx(i);
                    }}
                  >
                    <div className="lb-card">
                      <LotusCrownCrest />
                      <HangingBellString side="l" />
                      <HangingBellString side="r" />

                      <div className="lb-niche">
                        <img
                          src={ev.image || '/assets/gulabi-patrika/ev-reception.jpg'}
                          alt={ev.name}
                        />
                      </div>

                      <div className="lb-card-body">
                        <h3 className="lb-card-title">{ev.name}</h3>
                        <ul className="lb-meta">
                          <li>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="4" width="18" height="17" rx="2" />
                              <path d="M3 9h18M8 2v4M16 2v4" />
                            </svg>
                            <span>{fmtLongDate(ev.event_date)}</span>
                          </li>
                          <li>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            <span>{ev.time}</span>
                          </li>
                          <li>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z" />
                              <circle cx="12" cy="11" r="2" />
                            </svg>
                            <a
                              href={ev.map_link || eventDetails.venue_map_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {ev.venue} ↗
                            </a>
                          </li>
                        </ul>
                        {ev.note && <p className="lb-note">{ev.note}</p>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="lb-nav">
              <button
                type="button"
                className="lb-arr"
                onClick={() => setEvIdx((prev) => (prev - 1 + events.length) % events.length)}
                aria-label="Previous ceremony"
              >
                ‹
              </button>
              <div className="lb-pill">
                <div className="lb-dots">
                  {events.map((ev, i) => (
                    <button
                      key={ev.id}
                      type="button"
                      aria-label={`Ceremony ${i + 1}`}
                      aria-current={i === evIdx % events.length}
                      onClick={() => setEvIdx(i)}
                    />
                  ))}
                </div>
                <span className="lb-count">
                  {(evIdx % events.length) + 1} / {events.length}
                </span>
              </div>
              <button
                type="button"
                className="lb-arr"
                onClick={() => setEvIdx((prev) => (prev + 1) % events.length)}
                aria-label="Next ceremony"
              >
                ›
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. COUNTDOWN & VENUE */}
      <section className="lb-band">
        <div className="lb-wrap">
          <p className="lb-shri" style={{ margin: 0 }}>COUNTING THE DAYS</p>
          <h2 className="lb-sec-h">Save the Date</h2>
          <div className="lb-cd-tiles">
            <div className="lb-cd-tile"><b>{cd.days}</b><span>DAYS</span></div>
            <div className="lb-cd-tile"><b>{cd.hrs}</b><span>HOURS</span></div>
            <div className="lb-cd-tile"><b>{cd.min}</b><span>MINUTES</span></div>
            <div className="lb-cd-tile"><b>{cd.sec}</b><span>SECONDS</span></div>
          </div>
          <p style={{ margin: 0, fontStyle: 'italic' }}>
            {cd.started
              ? 'The celebrations have begun!'
              : `${fmtLongDate(eventDetails.wedding_date)} · ${eventDetails.wedding_time}`}
          </p>
          <div>
            <a
              className="lb-btn"
              href={eventDetails.venue_map_url || 'https://maps.google.com'}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get Directions to {eventDetails.venue_name} ↗
            </a>
          </div>
        </div>
      </section>

      {/* 4. BRIDE & GROOM FAMILIES */}
      <section className="lb-band alt">
        <div className="lb-wrap">
          <p className="lb-shri" lang="hi" style={{ color: '#f0cc75', margin: 0 }}>॥ परिवार से मिलिए ॥</p>
          <h2 className="lb-sec-h">Bride &amp; Groom</h2>
          <div className="lb-fams">
            <div className="lb-fam-card">
              <img
                src={eventDetails.bride_family?.family_photo || '/assets/gulabi-patrika/family-bride.jpg'}
                alt={eventDetails.bride_name}
              />
              <span style={{ fontFamily: 'var(--cinzel)', fontSize: 11, letterSpacing: '0.18em', color: '#a8751d' }}>
                THE BRIDE · दुल्हन
              </span>
              <strong style={{ fontFamily: 'var(--script)', fontSize: 32, color: 'var(--maroon)', fontWeight: 400 }}>
                {eventDetails.bride_full_name || eventDetails.bride_name}
              </strong>
              <p style={{ margin: 0, fontSize: 15 }}>
                D/o {eventDetails.bride_family?.father_name} &amp; {eventDetails.bride_family?.mother_name}
              </p>
            </div>
            <div className="lb-fam-card">
              <img
                src={eventDetails.groom_family?.family_photo || '/assets/gulabi-patrika/family-groom.jpg'}
                alt={eventDetails.groom_name}
              />
              <span style={{ fontFamily: 'var(--cinzel)', fontSize: 11, letterSpacing: '0.18em', color: '#a8751d' }}>
                THE GROOM · दूल्हा
              </span>
              <strong style={{ fontFamily: 'var(--script)', fontSize: 32, color: 'var(--maroon)', fontWeight: 400 }}>
                {eventDetails.groom_full_name || eventDetails.groom_name}
              </strong>
              <p style={{ margin: 0, fontSize: 15 }}>
                S/o {eventDetails.groom_family?.father_name} &amp; {eventDetails.groom_family?.mother_name}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. RSVP & WISHES */}
      <section className="lb-band">
        <div className="lb-wrap">
          <h2 className="lb-sec-h">Kindly Confirm &amp; Bless Us</h2>
          <p style={{ margin: 0 }}>
            Dear {guestName}, {eventDetails.closing_note || 'we await your gracious presence.'}
          </p>
          <div>
            <button
              type="button"
              className={`lb-btn${rsvpDone ? ' gold' : ''}`}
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
            <>
              {wishes.length > 0 && (
                <div className="lb-wishes-grid">
                  {wishes.slice(0, 4).map((w) => (
                    <div key={w.id} className="lb-wish">
                      <p>&ldquo;{w.message}&rdquo;</p>
                      <b>— {w.guest_name}</b>
                    </div>
                  ))}
                </div>
              )}
              <form
                className="lb-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!wishName.trim() || !wishText.trim()) return;
                  await onSubmitWish(wishName.trim(), wishText.trim());
                  setWishText('');
                  setWishStatus('Thank you for your warm blessings!');
                }}
              >
                <input
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder="Your Name"
                />
                <textarea
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your blessings for the couple..."
                />
                <button type="submit" className="lb-btn">
                  Send Blessing
                </button>
                {wishStatus && <div style={{ fontSize: 14, color: '#166534' }}>{wishStatus}</div>}
              </form>
            </>
          )}
        </div>
      </section>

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

export default LotusBloomTemplate;
