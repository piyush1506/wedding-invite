import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Crown,
  Film,
  Image as ImageIcon,
  Lock,
  Share2,
  Sparkles,
} from 'lucide-react';
import { dataService } from '../lib/dataService';
import type { EventRecord, Tradition, WeddingPlan } from '../types/invitation';
import {
  badgeStyle,
  btnOutline,
  btnPrimary,
  btnSuccess,
  cardBoxStyle,
  inputStyle,
  panelContainerStyle,
  panelPageStyle,
} from './panelStyles';

const PLANS: Array<{
  id: WeddingPlan;
  name: string;
  price: number;
  tag: string;
  features: string[];
}> = [
  {
    id: 'classic',
    name: 'Classic Patrika',
    price: 999,
    tag: 'Starter',
    features: [
      'Personalized guest invite links',
      '1-click WhatsApp sharing & tracking',
      'Live RSVP & Wishes wall',
    ],
  },
  {
    id: 'royal',
    name: 'Royal Heritage',
    price: 1999,
    tag: 'Most Popular',
    features: [
      'Everything in Classic',
      'Upload custom Photos, Videos & Music',
      'Dynamic OG Share Card (Dulha & Dulhan)',
    ],
  },
  {
    id: 'custom',
    name: 'Bespoke Custom',
    price: 3499,
    tag: 'Premium',
    features: [
      'Everything in Royal Heritage',
      'Multi-ceremony access control per guest',
      'Priority onboarding & live sync',
    ],
  },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const config = dataService.getPlatformConfig();
  const razorpayKey = (config.razorpay_key_id || '').trim();

  const [plan, setPlan] = useState<WeddingPlan>('royal');
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [weddingDate, setWeddingDate] = useState('2026-12-12');
  const [venueName, setVenueName] = useState('City Palace');
  const [venueCity, setVenueCity] = useState('Jaipur');
  const [tradition, setTradition] = useState<Tradition>('hindu');
  const [hostEmail, setHostEmail] = useState('');
  const [hostPin, setHostPin] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [createdEvent, setCreatedEvent] = useState<EventRecord | null>(null);

  const selectedPlan = PLANS.find((p) => p.id === plan) || PLANS[1];

  const provisionWeddingPanel = () => {
    const created = dataService.createEvent({
      bride_name: brideName.trim() || 'Bride',
      groom_name: groomName.trim() || 'Groom',
      tradition,
      wedding_date: weddingDate,
      venue_name: venueName.trim() || 'Royal Palace',
      venue_city: venueCity.trim() || 'Jaipur',
      plan,
      host_pin: hostPin.trim() || '2026',
      host_email: hostEmail.trim() || undefined,
    });
    sessionStorage.setItem(`gp_panel_ok_${created.custom_event_id}`, '1');
    setCreatedEvent(created);
    setProcessing(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!brideName.trim() || !groomName.trim()) {
      setError('Please enter both Bride and Groom names.');
      return;
    }

    setProcessing(true);

    if (razorpayKey) {
      const ok = await loadRazorpayScript();
      if (!ok || !window.Razorpay) {
        setError('Could not load Razorpay checkout. Please try again.');
        setProcessing(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: selectedPlan.price * 100,
        currency: 'INR',
        name: 'Gulabi Patrika SaaS',
        description: `${selectedPlan.name} — ${brideName.trim()} & ${groomName.trim()}`,
        prefill: {
          email: hostEmail.trim() || undefined,
        },
        theme: { color: '#8b1931' },
        handler: () => {
          provisionWeddingPanel();
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      });
      rzp.open();
      return;
    }

    // Instant Demo / Direct Provisioning when Razorpay key is not configured
    setTimeout(() => {
      provisionWeddingPanel();
    }, 600);
  };

  if (createdEvent) {
    const panelUrl = `${window.location.origin}/panel/${createdEvent.custom_event_id}`;
    return (
      <div style={panelPageStyle}>
        <div style={{ ...panelContainerStyle, maxWidth: 680 }}>
          <div
            style={{
              ...cardBoxStyle,
              textAlign: 'center',
              padding: '34px 24px',
              background: 'linear-gradient(135deg, #fffdf8 0%, #fbf0da 100%)',
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: '50%',
                margin: '0 auto 14px',
                display: 'grid',
                placeItems: 'center',
                background: '#dcfce7',
                color: '#166534',
              }}
            >
              <CheckCircle2 size={30} />
            </div>
            <span style={badgeStyle('green')}>PAYMENT SUCCESSFUL · PANEL UNLOCKED</span>
            <h1
              style={{
                margin: '10px 0 6px',
                fontFamily: 'Playfair Display, serif',
                fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)',
              }}
            >
              {createdEvent.name}
            </h1>
            <p style={{ margin: '0 auto 20px', maxWidth: 480, fontSize: 14, color: '#6e5046' }}>
              Your dedicated wedding invitation panel is ready! Upload your photos &amp; videos, customize details, and generate personal guest links.
            </p>

            <div
              style={{
                background: '#fff',
                border: '1px solid rgba(201, 149, 46, 0.45)',
                borderRadius: 12,
                padding: 16,
                textAlign: 'left',
                display: 'grid',
                gap: 8,
                marginBottom: 22,
                fontSize: 13.5,
              }}
            >
              <div>
                <strong>Your Panel URL:</strong>{' '}
                <code style={{ color: '#8b1931', wordBreak: 'break-all' }}>{panelUrl}</code>
              </div>
              <div>
                <strong>Wedding Code:</strong> <code>{createdEvent.custom_event_id}</code>
                {' · '}
                <strong>Panel PIN:</strong> <code>{createdEvent.host_pin}</code>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <button
                type="button"
                style={btnPrimary}
                onClick={() => navigate(`/panel/${createdEvent.custom_event_id}?tab=media`)}
              >
                <Film size={15} /> Upload Videos &amp; Photos <ArrowRight size={15} />
              </button>
              <button
                type="button"
                style={btnSuccess}
                onClick={() => navigate(`/panel/${createdEvent.custom_event_id}?tab=guests`)}
              >
                <Share2 size={15} /> Generate &amp; Share Guest Links
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={panelPageStyle}>
      <div style={{ ...panelContainerStyle, maxWidth: 980 }}>
        <div
          style={{
            ...cardBoxStyle,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'linear-gradient(135deg, #fffdf8 0%, #fbf0da 100%)',
          }}
        >
          <div>
            <span style={badgeStyle('gold')}>
              <Crown size={12} /> INSTANT WEDDING PANEL
            </span>
            <h1
              style={{
                margin: '6px 0 2px',
                fontFamily: 'Playfair Display, serif',
                fontSize: 'clamp(1.5rem, 3vw, 2.1rem)',
              }}
            >
              Create &amp; Unlock Your Wedding Portal
            </h1>
            <p style={{ margin: 0, fontSize: 13.5, color: '#6e5046' }}>
              Pay once → immediately get your own panel to update videos &amp; photos and share personalized guest links.
            </p>
          </div>
          <Link to="/" style={btnOutline}>
            ← Back to Home
          </Link>
        </div>

        {/* Plan Picker */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
          }}
        >
          {PLANS.map((p) => {
            const active = plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlan(p.id)}
                style={{
                  ...cardBoxStyle,
                  textAlign: 'left',
                  cursor: 'pointer',
                  border: active ? '2px solid #8b1931' : '1px solid rgba(201, 149, 46, 0.45)',
                  background: active
                    ? 'linear-gradient(180deg, #fffdf9 0%, #fdf2dd 100%)'
                    : '#fffdf8',
                  display: 'grid',
                  gap: 8,
                  alignContent: 'start',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={badgeStyle(active ? 'rose' : 'gold')}>{p.tag}</span>
                  <strong style={{ fontSize: 20, color: '#8b1931' }}>₹{p.price}</strong>
                </div>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700 }}>
                  {p.name}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#6e5046', display: 'grid', gap: 4 }}>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* Couple Details & Payment Form */}
        <form onSubmit={handleCheckout} style={{ ...cardBoxStyle, display: 'grid', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>
            <Sparkles size={16} style={{ verticalAlign: '-2px', marginRight: 6, color: '#a9761f' }} />
            Step 2: Couple &amp; Wedding Details
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 12,
            }}
          >
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Bride Name *
              <input
                required
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder="e.g. Ananya"
                style={{ ...inputStyle, marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Groom Name *
              <input
                required
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder="e.g. Kabir"
                style={{ ...inputStyle, marginTop: 4 }}
              />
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
              Tradition
              <select
                value={tradition}
                onChange={(e) => setTradition(e.target.value as Tradition)}
                style={{ ...inputStyle, marginTop: 4 }}
              >
                <option value="hindu">Hindu (Shubh Vivah)</option>
                <option value="jain">Jain (Adi Jinendra)</option>
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Venue Name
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
              Email / WhatsApp Number (optional)
              <input
                value={hostEmail}
                onChange={(e) => setHostEmail(e.target.value)}
                placeholder="couple@example.com"
                style={{ ...inputStyle, marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Your Panel Passcode PIN (4 digits)
              <input
                value={hostPin}
                onChange={(e) => setHostPin(e.target.value)}
                maxLength={8}
                style={{ ...inputStyle, marginTop: 4 }}
              />
            </label>
          </div>

          {error && <div style={{ fontSize: 13, color: '#b91c1c', fontWeight: 600 }}>{error}</div>}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingTop: 10,
              borderTop: '1px dashed rgba(201, 149, 46, 0.45)',
            }}
          >
            <div style={{ fontSize: 13, color: '#6e5046', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ImageIcon size={15} color="#8b1931" />
              <span>
                Includes instant access to <strong>Videos, Photos &amp; Link Generator</strong>
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="submit" disabled={processing} style={{ ...btnPrimary, padding: '12px 22px', fontSize: 14 }}>
                <CreditCard size={16} />
                {processing
                  ? 'Activating Your Panel...'
                  : razorpayKey
                  ? `Pay ₹${selectedPlan.price} & Unlock Panel`
                  : `Pay ₹${selectedPlan.price} & Unlock Panel (Instant Demo)`}
              </button>
              {razorpayKey && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => {
                    if (!brideName.trim() || !groomName.trim()) {
                      setError('Please enter both Bride and Groom names.');
                      return;
                    }
                    setProcessing(true);
                    setTimeout(() => provisionWeddingPanel(), 400);
                  }}
                  style={btnOutline}
                >
                  <Lock size={14} /> Instant Demo Unlock
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
