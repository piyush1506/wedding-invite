import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Cloud,
  Copy,
  Crown,
  Database,
  ExternalLink,
  Heart,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { dataService } from '../lib/dataService';
import { isCloudinaryConfigured, testCloudinaryConnection } from '../lib/cloudinaryService';
import type { EventRecord, WeddingPlan } from '../types/invitation';
import {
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

const ADMIN_SESSION_KEY = 'gp_master_admin_unlocked';

export const MasterAdminPage: React.FC = () => {
  const [config, setConfig] = useState(() => dataService.getPlatformConfig());
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'
  );
  const [events, setEvents] = useState<EventRecord[]>(() => dataService.getAllEvents());
  const [tab, setTab] = useState<'weddings' | 'wishes' | 'settings'>('weddings');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Create Wedding form
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [tradition, setTradition] = useState<'hindu' | 'jain'>('hindu');
  const [weddingDate, setWeddingDate] = useState('2026-12-12');
  const [venueName, setVenueName] = useState('City Palace');
  const [venueCity, setVenueCity] = useState('Jaipur');
  const [plan, setPlan] = useState<WeddingPlan>('royal');
  const [packSlug, setPackSlug] = useState('gulabi-patrika');
  const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'paid'>('unpaid');
  const [hostPin, setHostPin] = useState('1506');
  const [hostEmail, setHostEmail] = useState('');

  // Settings form
  const [newMasterPin, setNewMasterPin] = useState(config.master_pin);
  const [supaUrl, setSupaUrl] = useState(config.supabase_url || '');
  const [supaKey, setSupaKey] = useState(config.supabase_anon_key || '');
  const [cloudName, setCloudName] = useState(config.cloudinary_cloud_name || '');
  const [cloudPreset, setCloudPreset] = useState(config.cloudinary_upload_preset || '');
  const [cloudFolder, setCloudFolder] = useState(config.cloudinary_folder || 'gulabi-patrika');
  const [razorpayKey, setRazorpayKey] = useState(config.razorpay_key_id || '');
  const [syncMsg, setSyncMsg] = useState('');

  const refresh = () => {
    setEvents(dataService.getAllEvents());
    setConfig(dataService.getPlatformConfig());
  };

  const platformStats = useMemo(() => dataService.getPlatformStats(), [events]);
  const allWishes = useMemo(() => dataService.getAllWishes(), [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(q) ||
        ev.custom_event_id.toLowerCase().includes(q) ||
        ev.details.venue_city.toLowerCase().includes(q)
    );
  }, [events, search]);

  if (!unlocked) {
    return (
      <PasscodeGate
        title="Master Admin Panel"
        subtitle="Manage all client weddings, couple passcodes, link stats, wishes, and SaaS sync."
        expectedPin={config.master_pin}
        demoPinHint="2026"
        onUnlock={() => {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
          setUnlocked(true);
        }}
        secondaryLink={{ to: '/dashboard', label: 'Open Couple / User Panel instead →' }}
      />
    );
  }

  const handleCreateWedding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brideName.trim() || !groomName.trim()) return;
    dataService.createEvent({
      bride_name: brideName.trim(),
      groom_name: groomName.trim(),
      custom_event_id: customCode.trim() || undefined,
      tradition,
      wedding_date: weddingDate,
      venue_name: venueName,
      venue_city: venueCity,
      plan,
      pack_slug: packSlug,
      payment_status: paymentStatus,
      host_pin: hostPin || '1506',
      host_email: hostEmail,
    });
    setBrideName('');
    setGroomName('');
    setCustomCode('');
    setHostEmail('');
    setShowCreate(false);
    refresh();
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div style={panelPageStyle}>
      <div style={panelContainerStyle}>
        {/* Master Header */}
        <header
          style={{
            ...cardBoxStyle,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            background: 'linear-gradient(135deg, #fffdf8 0%, #fbf0da 100%)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={badgeStyle('gold')}>
                <Crown size={12} /> MASTER ADMIN CONTROL
              </span>
              <span style={badgeStyle(dataService.isSupabaseActive() ? 'green' : 'slate')}>
                <Database size={12} />
                {dataService.isSupabaseActive() ? 'Supabase Live Sync' : 'Local SaaS Store'}
              </span>
              <span style={badgeStyle(isCloudinaryConfigured() ? 'green' : 'slate')}>
                <Cloud size={12} />
                {isCloudinaryConfigured() ? 'Cloudinary CDN' : 'Local Media Fallback'}
              </span>
            </div>
            <h1
              style={{
                margin: '6px 0 2px',
                fontFamily: 'Playfair Display, serif',
                fontSize: 'clamp(1.5rem, 3vw, 2.15rem)',
              }}
            >
              Gulabi Patrika Wedding SaaS
            </h1>
            <div style={{ fontSize: 13, color: '#7a5a50' }}>
              Multi-tenant wedding planner directory, couple link analytics &amp; global moderation.
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              style={btnPrimary}
              onClick={() => {
                setTab('weddings');
                setShowCreate((s) => !s);
              }}
            >
              <Plus size={14} /> New Client Wedding
            </button>
            <button
              type="button"
              style={btnOutline}
              onClick={async () => {
                setSyncMsg('Syncing...');
                const ok = await dataService.syncFromSupabase();
                setSyncMsg(ok ? 'Synced latest remote records!' : 'Using local store (connect Supabase in Settings for live sync).');
                refresh();
              }}
            >
              <RefreshCw size={14} /> Sync
            </button>
            <button
              type="button"
              style={btnOutline}
              onClick={() => {
                sessionStorage.removeItem(ADMIN_SESSION_KEY);
                setUnlocked(false);
              }}
            >
              <Lock size={14} /> Lock Admin
            </button>
          </div>
        </header>

        {syncMsg && (
          <div style={{ ...cardBoxStyle, padding: '10px 16px', fontSize: 13, color: '#6b1f2a' }}>
            {syncMsg}
          </div>
        )}

        {/* Platform KPI Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 12,
          }}
        >
          <StatCard
            label="Client Weddings"
            value={platformStats.totalWeddings}
            sub={`${platformStats.activeWeddings} active portals`}
            accent="#8b1931"
          />
          <StatCard
            label="Links Generated"
            value={platformStats.totalLinks}
            sub="Total guest URLs created"
            accent="#c9952e"
          />
          <StatCard
            label="Links Sent"
            value={platformStats.linksSent}
            sub="Shared via WhatsApp / Copy"
            accent="#0e7490"
          />
          <StatCard
            label="Accept Clicks"
            value={platformStats.totalAccepted}
            sub={`${platformStats.totalViewed} guests opened`}
            accent="#166534"
          />
          <StatCard
            label="Wishes Received"
            value={platformStats.totalWishes}
            sub="Across all couples"
            accent="#be185d"
          />
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            style={tab === 'weddings' ? btnPrimary : btnOutline}
            onClick={() => setTab('weddings')}
          >
            <Users size={14} /> Weddings ({events.length})
          </button>
          <button
            type="button"
            style={tab === 'wishes' ? btnPrimary : btnOutline}
            onClick={() => setTab('wishes')}
          >
            <Heart size={14} /> All Wishes ({allWishes.length})
          </button>
          <button
            type="button"
            style={tab === 'settings' ? btnPrimary : btnOutline}
            onClick={() => setTab('settings')}
          >
            <Settings size={14} /> Platform &amp; Database Settings
          </button>
        </div>

        {/* TAB 1: WEDDINGS DIRECTORY */}
        {tab === 'weddings' && (
          <div style={{ display: 'grid', gap: 16 }}>
            {showCreate && (
              <form onSubmit={handleCreateWedding} style={{ ...cardBoxStyle, display: 'grid', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18 }}>Create New Client Wedding Portal</h2>
                  <button type="button" style={btnOutline} onClick={() => setShowCreate(false)}>
                    Close
                  </button>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 12,
                  }}
                >
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Dulhan (Bride) Name *
                    <input
                      required
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder="e.g. Ananya"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Dulha (Groom) Name *
                    <input
                      required
                      value={groomName}
                      onChange={(e) => setGroomName(e.target.value)}
                      placeholder="e.g. Kabir"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Event Code (optional)
                    <input
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                      placeholder="Auto e.g. ANKA26"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Tradition
                    <select
                      value={tradition}
                      onChange={(e) => setTradition(e.target.value as 'hindu' | 'jain')}
                      style={{ ...inputStyle, marginTop: 4 }}
                    >
                      <option value="hindu">Hindu (Ganesh)</option>
                      <option value="jain">Jain (Mahavir)</option>
                    </select>
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Wedding Date
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Venue
                    <input
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    City
                    <input
                      value={venueCity}
                      onChange={(e) => setVenueCity(e.target.value)}
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Plan Tier
                    <select
                      value={plan}
                      onChange={(e) => setPlan(e.target.value as WeddingPlan)}
                      style={{ ...inputStyle, marginTop: 4 }}
                    >
                      <option value="royal">Royal</option>
                      <option value="classic">Classic</option>
                      <option value="custom">Custom SaaS</option>
                    </select>
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Template Design
                    <select
                      value={packSlug}
                      onChange={(e) => setPackSlug(e.target.value)}
                      style={{ ...inputStyle, marginTop: 4 }}
                    >
                      <option value="gulabi-patrika">Gulabi Patrika (Royal Scroll)</option>
                      <option value="lotus-bloom">Lotus Bloom (Sandstone &amp; Lotus)</option>
                      <option value="ivory-floral-book">Ivory Floral Book (Page-by-Page Card)</option>
                    </select>
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Payment Status
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value as 'unpaid' | 'paid')}
                      style={{ ...inputStyle, marginTop: 4 }}
                    >
                      <option value="unpaid">Preview Only (Unpaid)</option>
                      <option value="paid">Paid (Unlock Dashboard)</option>
                    </select>
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Couple Panel PIN
                    <input
                      value={hostPin}
                      onChange={(e) => setHostPin(e.target.value)}
                      placeholder="1506"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Couple Email (optional)
                    <input
                      type="email"
                      value={hostEmail}
                      onChange={(e) => setHostEmail(e.target.value)}
                      placeholder="couple@example.com"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                </div>

                <div>
                  <button type="submit" style={btnPrimary}>
                    <Plus size={14} /> Create Wedding &amp; Generate User Panel
                  </button>
                </div>
              </form>
            )}

            <div style={cardBoxStyle}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search weddings by couple name, code, or city..."
                style={inputStyle}
              />
            </div>

            {filteredEvents.map((ev) => {
              const s = dataService.getEventStats(ev.id);
              const guests = dataService.getGuestsForEvent(ev.id);
              const sampleGuestCode = guests[0]?.custom_guest_id || '13W';
              const panelUrl = `${window.location.origin}/panel/${ev.custom_event_id}`;
              const shareAccessText = `Couple Panel for ${ev.details.bride_name} & ${ev.details.groom_name}:\nLink: ${panelUrl}\nPasscode PIN: ${ev.host_pin}`;
              return (
                <div key={ev.id} style={cardBoxStyle}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 14,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ display: 'grid', gap: 6 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 18, fontFamily: 'Playfair Display, serif' }}>
                          {ev.details.bride_name} &amp; {ev.details.groom_name}
                        </strong>
                        <span style={badgeStyle('gold')}>CODE: {ev.custom_event_id}</span>
                        <span style={badgeStyle(ev.status === 'active' ? 'green' : 'rose')}>
                          {ev.status === 'active' ? 'Active' : 'Paused'}
                        </span>
                        <span style={badgeStyle(ev.payment_status === 'unpaid' ? 'gold' : 'green')}>
                          {ev.payment_status === 'unpaid' ? 'Preview · Unpaid' : 'Paid · Dashboard Unlocked'}
                        </span>
                        <span style={badgeStyle('slate')}>Plan: {ev.plan}</span>
                        <span style={badgeStyle('slate')}>
                          Template:{' '}
                          {ev.pack_slug === 'ivory-floral-book'
                            ? 'Ivory Book'
                            : ev.pack_slug === 'lotus-bloom'
                            ? 'Lotus Bloom'
                            : 'Gulabi Scroll'}
                        </span>
                        <span style={badgeStyle('slate')}>User PIN: {ev.host_pin}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6e5046' }}>
                        {ev.details.wedding_date} · {ev.details.venue_name}, {ev.details.venue_city} ·{' '}
                        {ev.details.tradition.toUpperCase()}
                        {ev.host_email ? ` · ${ev.host_email}` : ''}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12.5, marginTop: 2 }}>
                        <span>Links Generated: <strong>{s.totalLinks}</strong></span>
                        <span>Links Sent: <strong>{s.linksSent}</strong></span>
                        <span>Viewed: <strong>{s.viewed}</strong></span>
                        <span>Accepted: <strong>{s.accepted}</strong> ({s.totalAttending} guests)</span>
                        <span>Wishes: <strong>{s.wishesCount}</strong></span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <button
                        type="button"
                        style={ev.payment_status === 'unpaid' ? btnSuccess : btnOutline}
                        onClick={() => {
                          dataService.updateEventMeta(ev.id, {
                            payment_status: ev.payment_status === 'unpaid' ? 'paid' : 'unpaid',
                          });
                          refresh();
                        }}
                      >
                        {ev.payment_status === 'unpaid' ? '✓ Mark Paid & Unlock' : 'Lock (Mark Unpaid)'}
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Namaste! Here is the preview of your royal wedding invitation for ${ev.details.bride_name} & ${ev.details.groom_name}:\n${window.location.origin}/invite/${ev.custom_event_id}/${sampleGuestCode}\n\nLet us know if you'd like to activate your Couple Dashboard to customize photos, videos & generate personal guest links!`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={btnOutline}
                      >
                        Send Preview (WhatsApp)
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Congratulations! Your Gulabi Patrika Wedding Dashboard for ${ev.details.bride_name} & ${ev.details.groom_name} is now unlocked.\n\nDashboard Link: ${panelUrl}\nPasscode PIN: ${ev.host_pin}\n\nYou can update photos & videos and generate personal guest links anytime.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={btnPrimary}
                      >
                        Send Dashboard + PIN (WhatsApp)
                      </a>
                      <Link to={`/panel/${ev.custom_event_id}`} style={btnOutline}>
                        <ExternalLink size={13} /> Open Panel
                      </Link>
                      <button
                        type="button"
                        style={copiedKey === ev.id ? btnSuccess : btnOutline}
                        onClick={() => copyText(ev.id, shareAccessText)}
                      >
                        {copiedKey === ev.id ? <Check size={13} /> : <Copy size={13} />}
                        {copiedKey === ev.id ? 'Copied!' : 'Copy PIN'}
                      </button>
                      <Link
                        to={`/invite/${ev.custom_event_id}/${sampleGuestCode}`}
                        style={btnOutline}
                      >
                        <ExternalLink size={13} /> Preview Invite
                      </Link>
                      <select
                        value={ev.pack_slug}
                        onChange={(e) => {
                          dataService.updateEventMeta(ev.id, { pack_slug: e.target.value });
                          refresh();
                        }}
                        style={{ ...btnOutline, padding: '6px 10px' }}
                        aria-label={`Select template for ${ev.name}`}
                      >
                        <option value="gulabi-patrika">Template: Gulabi Scroll</option>
                        <option value="lotus-bloom">Template: Lotus Bloom</option>
                        <option value="ivory-floral-book">Template: Ivory Book</option>
                      </select>
                      <button
                        type="button"
                        style={btnOutline}
                        onClick={() => {
                          dataService.updateEventMeta(ev.id, {
                            status: ev.status === 'active' ? 'paused' : 'active',
                          });
                          refresh();
                        }}
                      >
                        {ev.status === 'active' ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
                        {ev.status === 'active' ? 'Pause' : 'Activate'}
                      </button>
                      {events.length > 1 && (
                        <button
                          type="button"
                          style={btnDanger}
                          onClick={() => {
                            dataService.deleteEvent(ev.id);
                            refresh();
                          }}
                          aria-label={`Delete ${ev.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: GLOBAL WISHES MONITOR */}
        {tab === 'wishes' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {allWishes.length === 0 && (
              <div style={cardBoxStyle}>No wishes received yet.</div>
            )}
            {allWishes.map((w) => {
              const ev = events.find((e) => e.id === w.event_id);
              return (
                <div
                  key={w.id}
                  style={{
                    ...cardBoxStyle,
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ maxWidth: 740 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{w.guest_name}</strong>
                      {ev && (
                        <span style={badgeStyle('gold')}>
                          {ev.details.bride_name} &amp; {ev.details.groom_name} ({ev.custom_event_id})
                        </span>
                      )}
                      <span style={badgeStyle(w.approved ? 'green' : 'slate')}>
                        {w.approved ? 'Visible on Invite' : 'Hidden'}
                      </span>
                    </div>
                    <p style={{ margin: '6px 0 2px', fontStyle: 'italic', fontSize: 14 }}>
                      &ldquo;{w.message}&rdquo;
                    </p>
                    <div style={{ fontSize: 11.5, color: '#8a6b5c' }}>
                      {new Date(w.created_at).toLocaleString('en-IN')}
                    </div>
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
                      {w.approved ? 'Hide' : 'Approve'}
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
              );
            })}
          </div>
        )}

        {/* TAB 3: SETTINGS & SUPABASE LIVE SYNC */}
        {tab === 'settings' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={cardBoxStyle}>
              <h2 style={{ margin: '0 0 12px', fontSize: 17 }}>Master Admin Security</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
                <label style={{ fontSize: 12, fontWeight: 600, minWidth: 220 }}>
                  Master Admin PIN
                  <input
                    value={newMasterPin}
                    onChange={(e) => setNewMasterPin(e.target.value)}
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <button
                  type="button"
                  style={btnPrimary}
                  onClick={() => {
                    dataService.updatePlatformConfig({ master_pin: newMasterPin.trim() || '2026' });
                    refresh();
                    setSyncMsg('Master Admin PIN updated!');
                  }}
                >
                  Save PIN
                </button>
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>Payment Gateway (Razorpay Checkout)</h2>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6e5046' }}>
                Add your Razorpay Key ID (or set <code>VITE_RAZORPAY_KEY_ID</code>) to accept live UPI/Card payments on <code>/checkout</code> before auto-unlocking the Couple Panel. Leave blank for Instant Demo Checkout.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
                <label style={{ fontSize: 12, fontWeight: 600, flex: '1 1 280px' }}>
                  Razorpay Key ID
                  <input
                    value={razorpayKey}
                    onChange={(e) => setRazorpayKey(e.target.value)}
                    placeholder="rzp_live_... or rzp_test_..."
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <button
                  type="button"
                  style={btnPrimary}
                  onClick={() => {
                    dataService.updatePlatformConfig({ razorpay_key_id: razorpayKey.trim() });
                    refresh();
                    setSyncMsg(
                      razorpayKey.trim()
                        ? 'Razorpay Key ID saved for /checkout!'
                        : 'Razorpay cleared — /checkout will use Instant Demo mode.',
                    );
                  }}
                >
                  Save Payment Key
                </button>
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>
                <Cloud size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Cloudinary Media Storage (Images, Audio &amp; Assets)
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6e5046' }}>
                Configure a Cloudinary <strong>Cloud Name</strong> and an <strong>Unsigned Upload Preset</strong> so couple photos, ceremony images, and MP3 music upload directly to Cloudinary CDN (with automatic <code>f_auto,q_auto</code> optimization).
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Cloudinary Cloud Name (or VITE_CLOUDINARY_CLOUD_NAME)
                    <input
                      value={cloudName}
                      onChange={(e) => setCloudName(e.target.value)}
                      placeholder="e.g. dxyz123abc"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Unsigned Upload Preset (or VITE_CLOUDINARY_UPLOAD_PRESET)
                    <input
                      value={cloudPreset}
                      onChange={(e) => setCloudPreset(e.target.value)}
                      placeholder="e.g. gulabi_unsigned"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Default Folder (optional)
                    <input
                      value={cloudFolder}
                      onChange={(e) => setCloudFolder(e.target.value)}
                      placeholder="gulabi-patrika"
                      style={{ ...inputStyle, marginTop: 4 }}
                    />
                  </label>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    style={btnPrimary}
                    onClick={async () => {
                      dataService.updatePlatformConfig({
                        cloudinary_cloud_name: cloudName.trim(),
                        cloudinary_upload_preset: cloudPreset.trim(),
                        cloudinary_folder: cloudFolder.trim() || 'gulabi-patrika',
                      });
                      const test = await testCloudinaryConnection();
                      setSyncMsg(test.message);
                      refresh();
                    }}
                  >
                    Save &amp; Test Cloudinary
                  </button>
                </div>
              </div>
            </div>

            <div style={cardBoxStyle}>
              <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>Multi-Device Live Database (Supabase)</h2>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6e5046' }}>
                Connect Supabase (run <code>supabase-schema.sql</code> once in Supabase SQL Editor) so link-sent counts, guest views, Accept clicks, and wishes sync across all phones live.
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Supabase Project URL (or set VITE_SUPABASE_URL in Cloudflare env)
                  <input
                    value={supaUrl}
                    onChange={(e) => setSupaUrl(e.target.value)}
                    placeholder="https://your-project.supabase.co"
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Supabase Anon Key (or set VITE_SUPABASE_ANON_KEY in Cloudflare env)
                  <input
                    value={supaKey}
                    onChange={(e) => setSupaKey(e.target.value)}
                    placeholder="eyJhbGciOi..."
                    style={{ ...inputStyle, marginTop: 4 }}
                  />
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    style={btnPrimary}
                    onClick={async () => {
                      dataService.updatePlatformConfig({
                        supabase_url: supaUrl.trim(),
                        supabase_anon_key: supaKey.trim(),
                      });
                      const test = await dataService.testSupabaseConnection();
                      setSyncMsg(test.message);
                      refresh();
                    }}
                  >
                    Save &amp; Test Connection
                  </button>
                  <button
                    type="button"
                    style={btnDanger}
                    onClick={() => {
                      dataService.resetDemoStore();
                      refresh();
                      setSyncMsg('Reset platform demo weddings, guests & wishes.');
                    }}
                  >
                    <RotateCcw size={14} /> Reset Demo Platform
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
