import React, { useState } from 'react';
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Crown, ExternalLink, Sparkles, Users } from 'lucide-react';
import { CheckoutPage } from './components/CheckoutPage';
import { DashboardPage } from './components/DashboardPage';
import { GuestInvitationPage } from './components/GuestInvitationPage';
import { InternalTemplateRenderer } from './components/InternalTemplateRenderer';
import { MasterAdminPage } from './components/MasterAdminPage';
import { getSeedDetails } from './lib/dataService';
import type { WishRecord } from './types/invitation';
import {
  btnOutline,
  btnPrimary,
  cardBoxStyle,
  panelPageStyle,
} from './components/panelStyles';

const SaasPortalHome: React.FC = () => (
  <div style={{ ...panelPageStyle, display: 'grid', placeItems: 'center' }}>
    <div style={{ maxWidth: 880, width: '100%', display: 'grid', gap: 20 }}>
      <div style={{ ...cardBoxStyle, textAlign: 'center', padding: '32px 24px' }}>
        <div style={{ fontSize: 12, letterSpacing: '0.2em', fontWeight: 700, color: '#a9761f' }}>
          GULABI PATRIKA · WEDDING SAAS PLATFORM
        </div>
        <h1
          style={{
            margin: '8px 0 8px',
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(1.8rem, 4vw, 2.7rem)',
          }}
        >
          Royal Multi-Guest Wedding Invitations
        </h1>
        <p style={{ margin: '0 auto 22px', maxWidth: 600, color: '#6e5046', fontSize: 14.5 }}>
          Generate personalized guest invite links, track links sent, opens, RSVP accepts &amp; guest wishes, and manage all client weddings from one SaaS console.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          <Link to="/invite/XUMR1/13W" style={btnPrimary}>
            <ExternalLink size={15} /> Preview Gulabi Patrika
          </Link>
          <Link to="/preview/lotus-bloom" style={btnPrimary}>
            <Sparkles size={15} /> Preview Lotus Bloom
          </Link>
          <Link to="/preview/ivory-floral-book" style={btnPrimary}>
            <Sparkles size={15} /> Preview Ivory Card Book
          </Link>
          <Link to="/admin" style={btnOutline}>
            <Crown size={15} /> Master Admin Panel
          </Link>
          <Link to="/dashboard" style={btnOutline}>
            <Users size={15} /> Open Couple / User Panel
          </Link>
          <Link to="/checkout" style={btnOutline}>
            <Sparkles size={15} /> Create Wedding Portal
          </Link>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 14,
        }}
      >
        <div style={cardBoxStyle}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Users size={15} color="#8b1931" /> Couple User Panel
          </strong>
          <p style={{ margin: 0, fontSize: 13, color: '#6e5046' }}>
            Enter guest name → get instant personalized URL, share via WhatsApp, and track links sent, opens, Accept clicks &amp; wishes.
          </p>
        </div>
        <div style={cardBoxStyle}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Crown size={15} color="#a9761f" /> Master Admin Console
          </strong>
          <p style={{ margin: 0, fontSize: 13, color: '#6e5046' }}>
            Onboard new couples, assign custom codes &amp; PINs, pause or activate portals, monitor wishes, and connect Supabase sync.
          </p>
        </div>
        <div style={cardBoxStyle}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Sparkles size={15} color="#8b1931" /> Dynamic OG Share Card
          </strong>
          <p style={{ margin: 0, fontSize: 13, color: '#6e5046' }}>
            Server-rendered 1200×630 PNG &amp; Open Graph meta tags showing Dulha &amp; Dulhan names on WhatsApp and social previews.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const PackPreviewPage: React.FC = () => {
  const { packSlug = 'ivory-floral-book' } = useParams<{ packSlug: string }>();
  const [accepted, setAccepted] = useState(false);
  const [wishes, setWishes] = useState<WishRecord[]>([
    {
      id: 'preview-w1',
      event_id: 'preview',
      guest_name: 'Aarav Sharma',
      message: 'Wishing you both a lifetime of love, laughter, and togetherness!',
      created_at: new Date().toISOString(),
      approved: true,
    },
  ]);

  return (
    <InternalTemplateRenderer
      packSlug={packSlug}
      templateProps={{
        eventDetails: getSeedDetails(),
        guestName: 'AARAV KAPOOR',
        eventId: 'PREVIEW',
        guestId: 'GUEST',
        isViewMode: true,
        accepted,
        hasResponded: accepted,
        onAccept: () => setAccepted(true),
        wishesEnabled: true,
        wishes,
        onSubmitWish: async (guestName, message) => {
          const w: WishRecord = {
            id: `pw-${Date.now()}`,
            event_id: 'preview',
            guest_name: guestName,
            message,
            created_at: new Date().toISOString(),
            approved: true,
          };
          setWishes((prev) => [w, ...prev]);
          return w;
        },
      }}
    />
  );
};

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<SaasPortalHome />} />
      <Route path="/preview/:packSlug" element={<PackPreviewPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/admin" element={<MasterAdminPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/panel/:eventId" element={<DashboardPage />} />
      <Route path="/invite/:eventId/:guestId" element={<GuestInvitationPage />} />
      <Route path="/invitation/:eventId/:guestId" element={<GuestInvitationPage />} />
      <Route path="*" element={<Navigate to="/invite/XUMR1/13W" replace />} />
    </Routes>
  );
};

export default App;
