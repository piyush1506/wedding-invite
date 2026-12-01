import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cloud, KeyRound, Lock, ShieldCheck, Upload, X } from 'lucide-react';
import { isCloudinaryConfigured, uploadMediaSmart } from '../lib/cloudinaryService';

export const panelPageStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'linear-gradient(180deg, #fdfaf4 0%, #f6e7cb 100%)',
  color: '#4a1d24',
  fontFamily: 'Inter, system-ui, sans-serif',
  padding: '24px 16px 64px',
};

export const panelContainerStyle: React.CSSProperties = {
  maxWidth: 1140,
  margin: '0 auto',
  display: 'grid',
  gap: 20,
};

export const cardBoxStyle: React.CSSProperties = {
  background: '#fffdf8',
  border: '1px solid #e7d5b5',
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 8px 24px rgba(80, 20, 28, 0.06)',
};

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid #d7bfa0',
  font: 'inherit',
  background: '#fff',
  color: '#4a1d24',
  boxSizing: 'border-box',
};

export const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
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

export const btnOutline: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '8px 13px',
  borderRadius: 999,
  border: '1px solid #d5b98b',
  background: '#fffaf0',
  color: '#6b1f2a',
  fontWeight: 600,
  cursor: 'pointer',
  textDecoration: 'none',
  fontSize: 12.5,
};

export const btnSuccess: React.CSSProperties = {
  ...btnOutline,
  borderColor: '#7cb588',
  background: '#effaf1',
  color: '#1b6b33',
};

export const btnDanger: React.CSSProperties = {
  ...btnOutline,
  borderColor: '#e2a3a3',
  background: '#fff5f5',
  color: '#991b1b',
};

export function badgeStyle(tone: 'gold' | 'green' | 'rose' | 'slate'): React.CSSProperties {
  const palette = {
    gold: { bg: '#fbf0d9', border: '#e3c382', color: '#8f5d11' },
    green: { bg: '#eaf8ee', border: '#a7dbb5', color: '#176632' },
    rose: { bg: '#fdeef1', border: '#e8b3be', color: '#8b1931' },
    slate: { bg: '#f3f1ed', border: '#d8d2c7', color: '#5b534c' },
  }[tone];
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 700,
    background: palette.bg,
    border: `1px solid ${palette.border}`,
    color: palette.color,
  };
}

export const StatCard: React.FC<{
  label: string;
  value: number | string;
  sub?: string;
  accent?: string;
}> = ({ label, value, sub, accent = '#8b1931' }) => (
  <div
    style={{
      ...cardBoxStyle,
      padding: '16px 18px',
      display: 'grid',
      gap: 4,
      borderTop: `3px solid ${accent}`,
    }}
  >
    <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', color: '#8b6a42', textTransform: 'uppercase' }}>
      {label}
    </div>
    <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Playfair Display, serif', color: '#4a1d24', lineHeight: 1.15 }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: 12, color: '#7a5a50' }}>{sub}</div>}
  </div>
);

export const PasscodeGate: React.FC<{
  title: string;
  subtitle: string;
  expectedPin: string;
  demoPinHint?: string;
  onUnlock: () => void;
  secondaryLink?: { to: string; label: string };
}> = ({ title, subtitle, expectedPin, demoPinHint, onUnlock, secondaryLink }) => {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin.trim()) {
      setErr('');
      onUnlock();
    } else {
      setErr('Incorrect passcode PIN. Please try again.');
    }
  };

  return (
    <div
      style={{
        ...panelPageStyle,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div style={{ ...cardBoxStyle, width: '100%', maxWidth: 420, textAlign: 'center', padding: 28 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            margin: '0 auto 14px',
            display: 'grid',
            placeItems: 'center',
            background: '#fbf0d9',
            border: '1px solid #d9b56e',
            color: '#8b1931',
          }}
        >
          <Lock size={22} />
        </div>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.16em', color: '#a9761f' }}>
          GULABI PATRIKA SAAS
        </div>
        <h1 style={{ margin: '6px 0 6px', fontFamily: 'Playfair Display, serif', fontSize: 24 }}>
          {title}
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#6e5046' }}>{subtitle}</p>

        <form onSubmit={submit} style={{ display: 'grid', gap: 12, textAlign: 'left' }}>
          <label style={{ fontSize: 12, fontWeight: 600 }}>
            Enter Passcode PIN
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN..."
              style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.18em', textAlign: 'center', fontSize: 16 }}
            />
          </label>
          {err && <div style={{ fontSize: 12.5, color: '#b91c1c', textAlign: 'center' }}>{err}</div>}
          <button type="submit" style={{ ...btnPrimary, width: '100%', padding: '11px 16px' }}>
            <KeyRound size={15} /> Unlock Panel
          </button>
        </form>

        {demoPinHint && (
          <button
            type="button"
            onClick={() => {
              setPin(demoPinHint);
              onUnlock();
            }}
            style={{ ...btnOutline, marginTop: 12, width: '100%', fontSize: 12 }}
          >
            <ShieldCheck size={14} /> Quick Demo Access (PIN: {demoPinHint})
          </button>
        )}

        {secondaryLink && (
          <div style={{ marginTop: 16, fontSize: 12.5 }}>
            <Link to={secondaryLink.to} style={{ color: '#8b1931', fontWeight: 600 }}>
              {secondaryLink.label}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export const OgShareCardPreview: React.FC<{
  bride: string;
  groom: string;
  date: string;
  venue: string;
  guestName?: string;
}> = ({ bride, groom, date, venue, guestName }) => {
  const formattedDate = (() => {
    if (!date) return 'Wedding Celebrations';
    const d = new Date(`${date}T12:00:00`);
    if (Number.isNaN(d.getTime())) return date;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  })();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 560,
        aspectRatio: '1200 / 630',
        borderRadius: 14,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 42%, #8b1931 0%, #5a0f1f 62%, #3d0914 100%)',
        border: '2px solid #d9b15e',
        color: '#fff6e0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '22px 26px',
        textAlign: 'center',
        boxShadow: '0 14px 32px rgba(58, 10, 20, 0.25)',
        boxSizing: 'border-box',
      }}
    >
      <img
        src="/assets/gulabi-patrika/hawa-mahal.png"
        alt=""
        style={{
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '74%',
          opacity: 0.2,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 10,
          border: '1px solid rgba(229, 185, 92, 0.55)',
          borderRadius: 8,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: 6 }}>
        <div style={{ fontSize: 10.5, letterSpacing: '0.2em', color: '#e5b95c', fontWeight: 700 }}>
          SHUBH VIVAH · ROYAL WEDDING INVITATION
        </div>
        <div
          style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(1.6rem, 3.6vw, 2.55rem)',
            fontWeight: 700,
            color: '#fff7e2',
            textShadow: '0 3px 14px rgba(0,0,0,0.45)',
          }}
        >
          {bride} &amp; {groom}
        </div>
        <div style={{ fontSize: 12.5, color: '#f7dc9b', fontStyle: 'italic' }}>
          Are getting married · {formattedDate}
        </div>
        <div style={{ fontSize: 12, color: '#fff2d2' }}>{venue}</div>
        {guestName && (
          <div
            style={{
              marginTop: 4,
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 999,
              background: 'rgba(139, 25, 49, 0.85)',
              border: '1px solid rgba(229, 185, 92, 0.7)',
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            Personal Invite: {guestName}
          </div>
        )}
      </div>
    </div>
  );
};

export const MediaUploadField: React.FC<{
  label: string;
  value?: string;
  onChange: (url: string) => void;
  accept?: string;
  resourceType?: 'image' | 'video' | 'raw' | 'auto';
  folder?: string;
  placeholder?: string;
  isAudio?: boolean;
  isVideo?: boolean;
}> = ({
  label,
  value = '',
  onChange,
  accept = 'image/*',
  resourceType = 'image',
  folder,
  placeholder = 'https://res.cloudinary.com/...',
  isAudio = false,
  isVideo = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await uploadMediaSmart(file, {
        folder,
        resourceType,
        onProgress: (pct) => setProgress(pct),
      });
      onChange(res.url);
      setStatusMsg(
        res.provider === 'cloudinary'
          ? 'Uploaded to Cloudinary CDN'
          : 'Saved locally (configure Cloudinary in Admin for CDN)',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div
      style={{
        padding: 12,
        borderRadius: 12,
        border: '1px solid rgba(201, 149, 46, 0.35)',
        background: '#fffdf9',
        display: 'grid',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#4a1d24' }}>{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setStatusMsg('');
            }}
            title="Clear"
            style={{
              background: 'none',
              border: 0,
              color: '#8b1931',
              cursor: 'pointer',
              padding: 2,
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 11,
            }}
          >
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {value && !isAudio && !isVideo && (
        <div
          style={{
            width: '100%',
            height: 108,
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid rgba(201, 149, 46, 0.3)',
            background: '#f8eed9',
          }}
        >
          <img
            src={value}
            alt={label}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      {value && isVideo && (
        <div
          style={{
            width: '100%',
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid rgba(201, 149, 46, 0.3)',
            background: '#1a040a',
          }}
        >
          <video
            controls
            playsInline
            preload="metadata"
            src={value}
            style={{ width: '100%', maxHeight: 160, display: 'block' }}
          />
        </div>
      )}

      {value && isAudio && (
        <audio controls src={value} style={{ width: '100%', height: 34 }} />
      )}

      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ ...inputStyle, flex: 1, fontSize: 12, padding: '7px 10px' }}
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          style={{
            ...btnOutline,
            padding: '7px 11px',
            fontSize: 12,
            whiteSpace: 'nowrap',
            opacity: uploading ? 0.65 : 1,
          }}
        >
          {isCloudinaryConfigured() ? <Cloud size={13} /> : <Upload size={13} />}
          {uploading ? `${progress}%` : 'Upload'}
        </button>
      </div>

      {uploading && (
        <div
          style={{
            height: 4,
            borderRadius: 99,
            background: '#f2e3c6',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #c9952e, #8b1931)',
              transition: 'width 0.2s',
            }}
          />
        </div>
      )}

      {statusMsg && <div style={{ fontSize: 11, color: '#166534' }}>{statusMsg}</div>}
      {errorMsg && <div style={{ fontSize: 11, color: '#b91c1c' }}>{errorMsg}</div>}
    </div>
  );
};
