import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadPackFonts } from '../../lib/fontLoader';
import manifest from './manifest';
import { GulabiPatrikaProvider, useGulabiPatrika } from './adapter';
import { RealPhoto } from './Artwork';
import type { RSVPData, TemplateProps } from '../../types/invitation';
import './gulabi-patrika.css';

loadPackFonts(manifest.required_fonts);

function fmtLongDate(s: string): string {
  const d = new Date(`${s}T00:00`);
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
}

function fmtSaveDate(s: string): { display: string; weekday: string } {
  const d = new Date(`${s}T00:00`);
  if (Number.isNaN(d.getTime())) return { display: s, weekday: '' };
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'long' }).toUpperCase();
  return { display: `${dd} · ${mm} · ${yyyy}`, weekday };
}

/* ---------- 1. Wax-Seal Envelope Opening (matches 00:10-00:19) ---------- */
const OpeningEnvelope: React.FC<{ onOpened: () => void; onTapStart?: () => void }> = ({
  onOpened,
  onTapStart,
}) => {
  const { guestName, data } = useGulabiPatrika();
  const [cracking, setCracking] = useState(false);
  const [welcomeOut, setWelcomeOut] = useState(false);
  const [cardFront, setCardFront] = useState(false);
  const [fading, setFading] = useState(false);
  const [opened, setOpened] = useState(false);

  const backRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pocketRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const psvgRef = useRef<SVGSVGElement>(null);
  const fsvgRef = useRef<SVGSVGElement>(null);
  const pkLRef = useRef<HTMLElement>(null);
  const pkRRef = useRef<HTMLElement>(null);
  const pkBRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash.includes('op-skip')) {
      onOpened();
      return;
    }

    const layout = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const port = W < H;
      const EH = port ? Math.min(W * 0.84 * 1.32, H * 0.56) : Math.min(H * 0.56, W * 0.5, 440);
      const EW = EH / 1.32;
      const L = (W - EW) / 2;
      const T = (H - EH) / 2 + H * 0.06;
      const fh = Math.min(EH * 0.56, EW * 0.64);
      const dip = fh * 0.68;
      const sd = Math.max(54, Math.min(84, EW * 0.24));

      const place = (el: HTMLElement | null, l: number, t: number, w: number, h: number) => {
        if (!el) return;
        el.style.left = `${l}px`;
        el.style.top = `${t}px`;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
      };

      place(backRef.current, L, T, EW, EH);
      place(pocketRef.current, L, T, EW, EH);
      place(cardRef.current, L + EW * 0.06, T + EH * 0.05, EW * 0.88, EH * 0.88);
      place(flapRef.current, L, T, EW, fh);

      const px = EW * 0.36;
      const poly = (pts: [number, number][]) =>
        `polygon(${pts.map(([x, y]) => `${((x / EW) * 100).toFixed(1)}% ${((y / EH) * 100).toFixed(1)}%`).join(',')})`;

      if (pkLRef.current) pkLRef.current.style.clipPath = poly([[0, 0], [px, dip], [0, EH]]);
      if (pkRRef.current) pkRRef.current.style.clipPath = poly([[EW, 0], [EW - px, dip], [EW, EH]]);
      if (pkBRef.current) pkBRef.current.style.clipPath = poly([[0, EH], [px, dip], [EW - px, dip], [EW, EH]]);

      if (psvgRef.current) {
        psvgRef.current.setAttribute('viewBox', `0 0 ${EW} ${EH}`);
        psvgRef.current.innerHTML = `<path d="M1 1L${px} ${dip}M${EW - 1} 1L${EW - px} ${dip}M1 ${EH - 1}L${px} ${dip}H${EW - px}L${EW - 1} ${EH - 1}" fill="none" stroke="rgba(255,210,160,.36)" stroke-width="1.5"/>`;
      }
      if (fsvgRef.current) {
        fsvgRef.current.setAttribute('viewBox', `0 0 ${EW} ${fh}`);
        fsvgRef.current.innerHTML = `<polygon points="0,0 ${EW},0 ${EW / 2},${fh}" fill="none" stroke="rgba(242,201,110,.65)" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      }
      if (toRef.current) toRef.current.style.top = `${fh + sd * 0.3}px`;
      if (sealRef.current) sealRef.current.style.setProperty('--sd', `${sd}px`);
      place(sealRef.current, L + EW / 2 - sd / 2, T + fh - sd * 0.55, sd, sd);
      place(tapRef.current, L + EW / 2 - sd * 0.8, T + fh - sd * 0.8, sd * 1.6, sd * 1.6);
      place(hintRef.current, 0, T + EH + 16, W, 24);
    };

    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [onOpened]);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    setCracking(true);
    setWelcomeOut(true);
    onTapStart?.();

    setTimeout(() => {
      flapRef.current?.animate(
        [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(178deg)' }],
        { duration: 680, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
      );
    }, 220);

    setTimeout(() => {
      cardRef.current?.animate(
        [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-44%) scale(1.04)' }],
        { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }
      );
    }, 640);

    setTimeout(() => {
      setCardFront(true);
      const targetScale = Math.min(2.15, (window.innerWidth * 0.88) / Math.max(240, cardRef.current?.offsetWidth || 300));
      cardRef.current?.animate(
        [
          { transform: 'translateY(-44%) scale(1.04)' },
          { transform: `translateY(-6%) scale(${targetScale.toFixed(2)}, ${(targetScale * 0.56).toFixed(2)})` },
        ],
        { duration: 700, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'forwards' }
      );
    }, 1220);

    setTimeout(() => {
      setFading(true);
    }, 2100);

    setTimeout(() => {
      onOpened();
    }, 2800);
  };

  const bgImage = data.artwork.opening_bg || data.artwork.hawa_mahal;

  return (
    <div
      className={`op${fading ? ' fading' : ''}`}
      style={{ ['--op-bg' as string]: `url("${bgImage}")` }}
      aria-label="Wedding invitation, tap to open"
    >
      <div className="op-bg" />
      <div className="op-shade" />
      <p className={`op-welcome${welcomeOut ? ' out' : ''}`}>
        <span className="ow-script">Welcome to</span>
        <span className="ow-city">
          {Array.from(data.city || 'Jaipur').map((ch, idx) => (
            <span key={idx} style={{ ['--i' as string]: idx }}>
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </span>
        <span className="ow-rule">
          <i />
          <b />
          <i />
        </span>
      </p>

      <i className="op-ep op-back" ref={backRef} />
      <div className={`op-ep op-card${cardFront ? ' reveal-front' : ''}`} ref={cardRef}>
        <div className="op-frame">
          <small>{data.mangalacharan}</small>
          <strong>{data.first}</strong>
          <em>weds</em>
          <strong>{data.second}</strong>
          <span className="op-sub">are getting married</span>
          <span>
            Dear {guestName}, you are invited
          </span>
        </div>
      </div>

      <div className="op-ep op-pocket" ref={pocketRef}>
        <div className="op-pk l">
          <i ref={pkLRef} />
        </div>
        <div className="op-pk r">
          <i ref={pkRRef} />
        </div>
        <div className="op-pk b">
          <i ref={pkBRef} />
        </div>
        <svg className="op-psvg" ref={psvgRef} preserveAspectRatio="none" aria-hidden="true" />
        <div className="op-to" ref={toRef}>
          <span className="k">DEAR</span>
          <span className="g guest-name">{guestName}</span>
          <span className="i">you are cordially invited</span>
        </div>
      </div>

      <div className="op-ep op-flap" ref={flapRef}>
        <i className="face front" style={{ background: 'linear-gradient(180deg,#7c1d30,#54101d)' }} />
        <i className="face back" style={{ background: 'linear-gradient(180deg,#4a0d19,#661726)' }} />
        <svg className="op-fsvg" ref={fsvgRef} preserveAspectRatio="none" aria-hidden="true" />
      </div>

      <div className={`op-ep op-seal${cracking ? ' cracking' : ''}`} ref={sealRef}>
        <div className="h l">
          <div className="wax">
            {data.first[0] || 'I'}
            <i>|</i>
            {data.second[0] || 'M'}
          </div>
        </div>
        <div className="h r">
          <div className="wax">
            {data.first[0] || 'I'}
            <i>|</i>
            {data.second[0] || 'M'}
          </div>
        </div>
        <svg className="crack" viewBox="0 0 100 100" aria-hidden="true">
          <polyline
            points="62,4 54,22 61,40 46,56 54,74 44,96"
            fill="none"
            stroke="#2d030b"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polyline points="46,56 32,51 24,55" fill="none" stroke="#2d030b" strokeWidth="1.6" />
        </svg>
      </div>

      <button
        className="op-tap"
        ref={tapRef}
        type="button"
        onClick={handleOpen}
        aria-label="Tap wax seal to open invitation"
      />
      <p className="op-hint" ref={hintRef} style={{ opacity: opened ? 0 : 1 }}>
        Tap the seal to open
      </p>
    </div>
  );
};

const HeroSkyCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    const vs = 'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }';
    const fs = `precision highp float;
      uniform vec2 r;
      uniform float t;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for(int i = 0; i < 5; i++){
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }
      void main(){
        vec2 uv = gl_FragCoord.xy / r;
        float aspect = r.x / max(1.0, r.y);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);
        vec3 topCol = vec3(0.04, 0.33, 0.78);
        vec3 midCol = vec3(0.11, 0.49, 0.90);
        vec3 horCol = vec3(0.42, 0.74, 0.97);
        vec3 sky = mix(horCol, midCol, smoothstep(0.0, 0.48, uv.y));
        sky = mix(sky, topCol, smoothstep(0.45, 0.96, uv.y));

        float band = smoothstep(0.18, 0.42, uv.y) * (1.0 - smoothstep(0.64, 0.86, uv.y));
        float c1 = fbm(vec2(p.x * 1.9 - t * 0.016, p.y * 2.6 + 1.1));
        float c2 = fbm(vec2(p.x * 3.8 - t * 0.025 + 3.1, p.y * 4.6));
        float raw = c1 * 0.74 + c2 * 0.26;
        float density = smoothstep(0.38, 0.66, raw) * band;
        float highlight = smoothstep(0.46, 0.78, c2) * band;
        vec3 cloudCol = mix(vec3(0.87, 0.93, 0.99), vec3(1.0, 1.0, 1.0), 0.55 + 0.45 * highlight);
        vec3 col = mix(sky, cloudCol, clamp(density * 1.05, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }`;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vsObj = compile(gl.VERTEX_SHADER, vs);
    const fsObj = compile(gl.FRAGMENT_SHADER, fs);
    const prog = gl.createProgram();
    if (!vsObj || !fsObj || !prog) return;
    gl.attachShader(prog, vsObj);
    gl.attachShader(prog, fsObj);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom > -40 && rect.top < window.innerHeight + 40) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
        const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uR, w, h);
        gl.uniform1f(uT, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="hero-sky-canvas" aria-hidden="true" />;
};

/* ---------- Architectural Accents matching Video Frames ---------- */
const HangingLantern: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 90 150" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="lanternGlow" cx="50%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#fff8cc" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#f6b93b" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#f6b93b" stopOpacity="0" />
      </radialGradient>
    </defs>
    <line x1="45" y1="0" x2="45" y2="34" stroke="#f2c96e" strokeWidth="2.5" />
    <circle cx="45" cy="86" r="40" fill="url(#lanternGlow)" />
    <path d="M45 32 L58 50 H32 Z" fill="#c9952e" stroke="#ffe9b0" strokeWidth="1.2" />
    <rect x="30" y="50" width="30" height="46" rx="4" fill="rgba(255,214,110,.32)" stroke="#f2c96e" strokeWidth="2.2" />
    <path d="M35 50v46M45 50v46M55 50v46" stroke="#c9952e" strokeWidth="1.2" />
    <path d="M32 96 H58 L45 114 Z" fill="#b57b16" stroke="#ffe9b0" strokeWidth="1.2" />
    <circle cx="45" cy="120" r="4" fill="#f2c96e" />
  </svg>
);

const HeroFoliage: React.FC<{ className?: string; opacity: number; side?: 'l' | 'r' }> = ({
  className,
  opacity,
  side = 'l',
}) => (
  <div className={className} style={{ opacity }}>
    <img
      src={
        side === 'r'
          ? '/assets/gulabi-patrika/tree-right.png'
          : '/assets/gulabi-patrika/tree-left.png'
      }
      alt=""
      aria-hidden="true"
    />
  </div>
);

const GateCrownArch: React.FC = () => (
  <div className="gate-crown" aria-hidden="true">
    <svg viewBox="0 0 1440 165" className="gate-crown-svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sandGate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97745" />
          <stop offset="65%" stopColor="#f3cca0" />
          <stop offset="100%" stopColor="#fdfaf4" />
        </linearGradient>
      </defs>
      <path
        d="M0 0 H1440 V165 H1325 C1240 165 1170 92 1030 92 C920 92 855 46 720 46 C585 46 520 92 410 92 C270 92 200 165 115 165 H0 Z"
        fill="url(#sandGate)"
      />
      <path
        d="M115 165 C200 165 270 92 410 92 C520 92 585 46 720 46 C855 46 920 92 1030 92 C1170 92 1240 165 1325 165"
        fill="none"
        stroke="#c9952e"
        strokeWidth="6"
      />
      <circle cx="720" cy="22" r="10" fill="#ffe9b0" stroke="#9e1633" strokeWidth="3" />
      <path d="M180 28h1080" stroke="#ffe9b0" strokeWidth="2.5" strokeDasharray="10 8" />
    </svg>
  </div>
);

const StreetVehicle: React.FC<{ kind: 'taxi' | 'auto1' | 'auto2' | 'auto3' }> = ({ kind }) => {
  if (kind === 'taxi') {
    return (
      <svg viewBox="0 0 240 102" className="bob" aria-hidden="true">
        <ellipse cx="120" cy="94" rx="98" ry="5" fill="rgba(0,0,0,.35)" />
        {/* Marigold garland tail on trunk */}
        <path d="M12 52 Q2 62 14 70" fill="none" stroke="#ff9800" strokeWidth="6" strokeLinecap="round" />
        {/* Classic Ambassador body */}
        <path
          d="M14 68 Q14 49 34 47 L56 44 L76 20 Q85 12 102 12 H152 Q168 12 177 22 L195 45 L216 49 Q230 52 230 68 V77 H14 Z"
          fill="#f7c01d"
          stroke="#1f2328"
          strokeWidth="2.3"
        />
        {/* Blue roof & waist stripe */}
        <path d="M84 12 H164 L168 18 H78 Z" fill="#2c7be5" stroke="#1f2328" strokeWidth="1.5" />
        <path d="M16 58 H228" stroke="#2c7be5" strokeWidth="4" />
        {/* Windows */}
        <polygon points="82,22 122,22 122,45 64,45" fill="#9bd4f5" stroke="#1f2328" strokeWidth="2" />
        <polygon points="128,22 164,22 182,45 128,45" fill="#9bd4f5" stroke="#1f2328" strokeWidth="2" />
        {/* Decorative wedding dots */}
        <circle cx="48" cy="52" r="2.5" fill="#d93829" />
        <circle cx="90" cy="52" r="2.5" fill="#27ae60" />
        <circle cx="136" cy="52" r="2.5" fill="#d93829" />
        <circle cx="176" cy="52" r="2.5" fill="#27ae60" />
        {/* Marigold wedding garland over hood */}
        <path
          d="M174 45 Q196 62 222 52"
          fill="none"
          stroke="#ff8c00"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M174 45 Q196 62 222 52"
          fill="none"
          stroke="#ffd54f"
          strokeWidth="3.5"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
        <circle cx="222" cy="53" r="6" fill="#e53935" stroke="#1f2328" strokeWidth="1.3" />
        {/* Wheels */}
        <circle cx="62" cy="78" r="14.5" fill="#1e2226" />
        <circle cx="62" cy="78" r="7" fill="#e5e7eb" />
        <circle cx="62" cy="78" r="3" fill="#4b5563" />
        <circle cx="176" cy="78" r="14.5" fill="#1e2226" />
        <circle cx="176" cy="78" r="7" fill="#e5e7eb" />
        <circle cx="176" cy="78" r="3" fill="#4b5563" />
      </svg>
    );
  }
  const palette =
    kind === 'auto1'
      ? { body: '#f7b924', roof: '#1ca39e', nose: '#ef6c2f', panel: '#f05a4f', fender: '#e85d75' }
      : kind === 'auto2'
      ? { body: '#27c4a5', roof: '#f7c92a', nose: '#7b46b8', panel: '#ef6c57', fender: '#6c3ca3' }
      : { body: '#3da9fc', roof: '#2364aa', nose: '#2d8be0', panel: '#f7c92a', fender: '#ef6c2f' };
  return (
    <svg viewBox="0 0 184 102" className="bob" aria-hidden="true">
      <ellipse cx="92" cy="94" rx="72" ry="5" fill="rgba(0,0,0,.35)" />
      {/* Auto body */}
      <path
        d="M22 70 L28 24 Q35 12 68 12 H122 Q142 12 150 29 L160 70 Z"
        fill={palette.body}
        stroke="#1f2328"
        strokeWidth="2.4"
      />
      {/* Colorful roof canopy */}
      <path
        d="M28 26 Q35 12 68 12 H122 Q137 12 145 24 L28 26 Z"
        fill={palette.roof}
        stroke="#1f2328"
        strokeWidth="2"
      />
      {/* Hanging marigold festoon under roof */}
      <path
        d="M36 27 Q54 34 72 27 Q90 34 108 27"
        fill="none"
        stroke="#ff9800"
        strokeWidth="3.2"
        strokeDasharray="3 3"
      />
      {/* Front nose */}
      <path
        d="M116 13 H122 Q142 13 150 29 L160 70 H122 Z"
        fill={palette.nose}
        stroke="#1f2328"
        strokeWidth="2.2"
      />
      {/* Decorative lower side panel */}
      <path
        d="M24 50 H122 V70 H22 Z"
        fill={palette.panel}
        stroke="#1f2328"
        strokeWidth="2"
      />
      <path d="M28 58 Q44 50 60 58 T92 58 T120 58" fill="none" stroke="#ffd54f" strokeWidth="2.2" />
      {/* Windows */}
      <path d="M36 28 H76 V47 H32 Z" fill="#9ad4f5" stroke="#1f2328" strokeWidth="2" />
      <path d="M84 28 H118 L128 47 H84 Z" fill="#9ad4f5" stroke="#1f2328" strokeWidth="2" />
      <path d="M126 24 H144 L152 46 H132 Z" fill="#bfe6fa" stroke="#1f2328" strokeWidth="2" />
      {/* Headlight & fender */}
      <circle cx="158" cy="56" r="5" fill="#fff59d" stroke="#1f2328" strokeWidth="1.6" />
      <path d="M32 72 A18 18 0 0 1 68 72" fill={palette.fender} stroke="#1f2328" strokeWidth="2.2" />
      <path d="M124 72 A18 18 0 0 1 160 72" fill={palette.fender} stroke="#1f2328" strokeWidth="2.2" />
      {/* Wheels */}
      <circle cx="50" cy="78" r="14" fill="#1e2226" />
      <circle cx="50" cy="78" r="6.5" fill="#f2c96e" />
      <circle cx="50" cy="78" r="2.5" fill="#1e2226" />
      <circle cx="142" cy="78" r="14" fill="#1e2226" />
      <circle cx="142" cy="78" r="6.5" fill="#f2c96e" />
      <circle cx="142" cy="78" r="2.5" fill="#1e2226" />
    </svg>
  );
};

/* ---------- Main Template Body ---------- */
const GulabiPatrikaInner: React.FC = () => {
  const {
    guestName,
    accepted,
    initialRSVPData,
    onAccept,
    wishesEnabled,
    wishes,
    onSubmitWish,
    data,
  } = useGulabiPatrika();

  const rootRef = useRef<HTMLDivElement>(null);
  const [opDone, setOpDone] = useState(
    () => typeof window !== 'undefined' && window.location.hash.includes('op-skip')
  );
  const [replayKey, setReplayKey] = useState(0);

  const trackRef = useRef<HTMLElement>(null);
  const namesRef = useRef<HTMLDivElement>(null);
  const hawaRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  const [cd, setCd] = useState({ days: '00', hrs: '00', min: '00', sec: '00', started: false });
  const [evIdx, setEvIdx] = useState(0);

  const pgcRef = useRef<HTMLElement>(null);
  const rwTrackRef = useRef<HTMLDivElement>(null);
  const rwPlaneRef = useRef<HTMLDivElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const pg6Ref = useRef<HTMLElement>(null);
  const p6FxRef = useRef<HTMLDivElement>(null);
  const [rsvpModalOpen, setRsvpModalOpen] = useState(false);
  const [rsvpForm, setRsvpForm] = useState<RSVPData>(
    initialRSVPData || { guests_count: 1, meal_preference: 'Vegetarian / Jain', arrival_note: '' }
  );

  const wlTrackRef = useRef<HTMLDivElement>(null);
  const [expandedWishes, setExpandedWishes] = useState<Record<string, boolean>>({});
  const [wishName, setWishName] = useState(guestName);
  const [wishText, setWishText] = useState('');
  const [wishStatus, setWishStatus] = useState('');

  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chimeRef = useRef<number | null>(null);

  const toggleMusic = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      if (data.music.musicUrl && audioRef.current) {
        if (next) audioRef.current.play().catch(() => {});
        else audioRef.current.pause();
        return next;
      }
      if (next) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && Ctx) audioCtxRef.current = new Ctx();
        audioCtxRef.current?.resume();
        const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
        let i = 0;
        const playNote = () => {
          const ctx = audioCtxRef.current;
          if (!ctx) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = notes[i++ % notes.length];
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.4);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 1.45);
        };
        playNote();
        chimeRef.current = window.setInterval(playNote, 950);
      } else if (chimeRef.current) {
        clearInterval(chimeRef.current);
        chimeRef.current = null;
      }
      return next;
    });
  }, [data.music.musicUrl]);

  useEffect(() => {
    return () => {
      if (chimeRef.current) clearInterval(chimeRef.current);
    };
  }, []);

  useEffect(() => {
    const tick = () => {
      const target = new Date(`${data.weddingDate}T17:15:00`).getTime();
      const diff = target - Date.now();
      if (Number.isNaN(target) || diff <= 0) {
        setCd({ days: '00', hrs: '00', min: '00', sec: '00', started: true });
        return;
      }
      const d = Math.floor(diff / 86400e3);
      const h = Math.floor((diff % 86400e3) / 3600e3);
      const m = Math.floor((diff % 3600e3) / 60e3);
      const s = Math.floor((diff % 60e3) / 1e3);
      setCd({
        days: String(d).padStart(2, '0'),
        hrs: String(h).padStart(2, '0'),
        min: String(m).padStart(2, '0'),
        sec: String(s).padStart(2, '0'),
        started: false,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data.weddingDate]);

  useEffect(() => {
    if (data.events.length <= 1) return;
    const id = window.setInterval(() => {
      setEvIdx((prev) => (prev + 1) % data.events.length);
    }, 8000);
    return () => clearInterval(id);
  }, [data.events.length]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    root.querySelectorAll('.rv').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data.events.length, wishes.length]);

  useEffect(() => {
    const sizeRunway = () => {
      if (!pgcRef.current || !rwTrackRef.current) return;
      const overflow = Math.max(0, rwTrackRef.current.scrollWidth - window.innerWidth);
      pgcRef.current.style.height = `${window.innerHeight + overflow * 1.15}px`;
    };
    sizeRunway();
    window.addEventListener('resize', sizeRunway);

    const parEls = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-par]') ?? []);
    let ticking = false;

    const updateScroll = () => {
      ticking = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      if (trackRef.current && hawaRef.current) {
        const trackMax = Math.max(1, trackRef.current.offsetHeight * 0.85);
        const p = Math.min(1, Math.max(0, sy / trackMax));
        const sc = 1 + p * 0.03;
        hawaRef.current.style.transform = `translate3d(0,0,0) scale(${sc.toFixed(3)})`;
        if (namesRef.current) {
          namesRef.current.style.opacity = String(Math.max(0, 1 - p * 2.1).toFixed(3));
          namesRef.current.style.transform = `translate3d(0,${(p * 56).toFixed(1)}px,0)`;
        }
        if (cueRef.current) {
          cueRef.current.style.opacity = String(Math.max(0, 1 - p * 4).toFixed(2));
        }
      }
      if (pgcRef.current && rwTrackRef.current) {
        const top = pgcRef.current.offsetTop;
        const maxScroll = Math.max(1, pgcRef.current.offsetHeight - vh);
        const prog = Math.min(1, Math.max(0, (sy - top) / maxScroll));
        const overflow = Math.max(0, rwTrackRef.current.scrollWidth - window.innerWidth);
        rwTrackRef.current.style.transform = `translate3d(${-prog * overflow}px,0,0)`;
        if (rwPlaneRef.current) {
          rwPlaneRef.current.style.left = `${8 + prog * 82}%`;
        }
      }
      for (const el of parEls) {
        const r = el.getBoundingClientRect();
        const k = parseFloat(el.dataset.par || '0');
        el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * k).toFixed(1)}px,0)`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', sizeRunway);
      window.removeEventListener('scroll', onScroll);
    };
  }, [data.storyPhotos.length]);

  const spawnHearts = () => {
    const fx = p6FxRef.current;
    const sec = pg6Ref.current;
    if (!fx || !sec) return;
    const w = sec.clientWidth;
    const h = sec.clientHeight;
    for (let i = 0; i < 48; i++) {
      const el = document.createElement('i');
      el.className = 'p6-h';
      el.style.cssText = `--x:${Math.random() * w}px;--y:${h}px;--s:${14 + Math.random() * 18}px;--rise:${h * (0.45 + Math.random() * 0.5)}px;--d:${3 + Math.random() * 2.5}s;--dl:${Math.random() * 1.2}s;--sx:${(Math.random() - 0.5) * 80}px;--r0:${(Math.random() - 0.5) * 28}deg`;
      el.addEventListener('animationend', () => el.remove());
      fx.appendChild(el);
    }
  };

  const handleAcceptClick = async () => {
    spawnHearts();
    await onAccept();
  };

  const handleRsvpDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAccept(rsvpForm);
    setRsvpModalOpen(false);
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = wishName.trim();
    const m = wishText.trim();
    if (!n || m.length < 2) {
      setWishStatus('Please write your name and wish.');
      return;
    }
    await onSubmitWish(n, m);
    setWishText('');
    setWishStatus(`Thank you, ${n}! Your blessing is on the wall.`);
  };

  const downloadCalendar = () => {
    const dt = data.weddingDate.replace(/-/g, '');
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${data.first} & ${data.second}'s Wedding\nDTSTART:${dt}T114500Z\nDTEND:${dt}T170000Z\nLOCATION:${data.venue}, ${data.city}\nEND:VEVENT\nEND:VCALENDAR`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    link.download = `${data.first}-${data.second}-Wedding.ics`;
    link.click();
  };

  const petalIndices = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
  const saveDateInfo = useMemo(() => fmtSaveDate(data.weddingDate), [data.weddingDate]);

  return (
    <div
      ref={rootRef}
      className={`gulabi-patrika-root${!opDone ? ' op-lock' : ''}${rsvpModalOpen ? ' gp-lock' : ''}`}
    >
      {!opDone && (
        <OpeningEnvelope
          key={replayKey}
          onTapStart={() => {
            if (!playing && data.music.enabled) toggleMusic();
          }}
          onOpened={() => {
            setOpDone(true);
          }}
        />
      )}

      {/* 2. STICKY PARALLAX HERO HAWA MAHAL */}
      <section className="track" ref={trackRef}>
        <div className="stage">
          {data.artwork.hero_sky && data.artwork.hero_sky !== '/assets/gulabi-patrika/hero-sky.jpg' ? (
            <RealPhoto src={data.artwork.hero_sky} alt="" className="hero-sky-bg" />
          ) : (
            <HeroSkyCanvas />
          )}
          <div className="names" ref={namesRef}>
            <p className="ganesh">{data.mangalacharan}</p>
            <h1>
              {data.first}
              <span className="weds">weds</span>
              {data.second}
            </h1>
            <p className="subline">are getting married</p>
            <p className="hero-guest">
              Dear <span className="guest-name">{guestName}</span>, you are invited
            </p>
          </div>
          <div className="hawa-bg" ref={hawaRef}>
            <RealPhoto src={data.artwork.hawa_mahal} alt="Hawa Mahal, Jaipur" />
          </div>
          <HeroFoliage className="hero-tree l" opacity={1} side="l" />
          <HeroFoliage className="hero-tree r" opacity={1} side="r" />
          <div className="hero-cue" ref={cueRef} aria-hidden="true">
            <span>Scroll down</span>
            <i />
          </div>
        </div>
      </section>

      {/* 3. JAIPUR STREET TRAFFIC BAND */}
      <section className="road-scene" aria-hidden="true">
        <div className="lane lane-a">
          <div className="veh rtl" style={{ animationDelay: '-2s' }}>
            <StreetVehicle kind="auto1" />
          </div>
          <div className="veh rtl" style={{ animationDelay: '-8s' }}>
            <StreetVehicle kind="taxi" />
          </div>
        </div>
        <div className="lane lane-b">
          <div className="veh ltr" style={{ animationDelay: '-3s' }}>
            <StreetVehicle kind="auto2" />
          </div>
          <div className="veh ltr" style={{ animationDelay: '-9.5s' }}>
            <StreetVehicle kind="auto3" />
          </div>
        </div>
      </section>

      {/* 4. ORNATE GATE ARCHWAY, MARIGOLD PILLARS, COUNTDOWN & PALACE SKYLINE */}
      <section className="gtrack">
        <GateCrownArch />
        <div className="gate-cols">
          <div className="gate-pillar l" aria-hidden="true" />
          <div className="gnote">
            <div className="gn-deity-photo rv">
              <RealPhoto
                src={data.tradition === 'jain' ? data.artwork.deity_mahavir : data.artwork.deity_ganesh}
                alt={data.tradition === 'jain' ? 'Bhagwan Mahavir' : 'Shri Ganesh'}
              />
            </div>
            <p className="gn-shri rv" lang="hi">
              {data.mangalacharan}
            </p>
            <p className="gn-dear rv">D E A R</p>
            <p className="gn-name rv">
              <span className="q">“</span>
              {guestName}
              <span className="q">”</span>
            </p>
            <p className="gn-quote rv">{data.guestQuote}</p>
            <p className="gn-pre rv">{data.inviteLead}</p>
            <h2 className="gn-n rv">{data.first}</h2>
            <p className="gn-amp rv">&amp;</p>
            <h2 className="gn-n rv">{data.second}</h2>
            <p className="gn-hi rv" lang="hi">
              {data.vivahLabel}
            </p>
            <div className="gn-orn rv">
              <i />
              <span style={{ color: '#c9952e' }}>❦</span>
              <i />
            </div>
            <p className="gn-cdh rv">COUNTING THE DAYS</p>
            <div className="gn-tiles rv">
              <div className="cd-tile">
                <b>{cd.days}</b>
                <span>DAYS</span>
              </div>
              <div className="cd-tile">
                <b>{cd.hrs}</b>
                <span>HOURS</span>
              </div>
              <div className="cd-tile">
                <b>{cd.min}</b>
                <span>MINUTES</span>
              </div>
              <div className="cd-tile">
                <b>{cd.sec}</b>
                <span>SECONDS</span>
              </div>
            </div>
            {cd.started && <p className="gn-cd-sub rv">The celebrations have begun!</p>}

            <p className="gn-dest-lbl rv">THE DESTINATION</p>
            <h3 className="gn-vn rv">{data.venue}</h3>
            <p className="gn-va rv">{data.city}</p>
            <div className="gn-btns rv">
              <a className="gp-btn" href={data.mapUrl} target="_blank" rel="noopener noreferrer">
                Get Directions
              </a>
            </div>
            <p className="gn-end rv">We await your gracious presence</p>
            <p className="gn-sign rv">— {data.familySign} —</p>
          </div>
          <div className="gate-pillar r" aria-hidden="true" />
        </div>

        <div className="palace-skyline-photo">
          <RealPhoto src={data.artwork.palace_skyline} alt="Jal Mahal Palace, Jaipur" />
        </div>
        <div className="garland-festoon" aria-hidden="true" />
        <div className="balustrade-bar" aria-hidden="true" />
      </section>

      {/* 5. REAL PALACE WALL & 3D EVENT DECK (GUEST-FILTERED) */}
      {data.events.length > 0 && (
        <section className="wall">
          <RealPhoto src={data.artwork.palace_wall} alt="City Palace Jaipur" className="wall-photo" />
          <div className="wall-scrim" />
          <div className="wall-head rv">
            <p lang="hi">॥ शुभ कार्यक्रम ॥</p>
            <h2>Wedding Celebrations</h2>
          </div>
          <div className="ev-wrap">
            <div className="ev-deck">
              {data.events.map((ev, i) => {
                const n = data.events.length;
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
                    className="ev-slide"
                    data-theme={ev.event_type || 'others'}
                    data-pos={pos}
                    onClick={() => {
                      if (pos === 'next' || pos === 'prev') setEvIdx(i);
                    }}
                  >
                    <div className="ev-card">
                      <div className="ev-crest" aria-hidden="true">
                        <svg viewBox="0 0 110 48" width="110" height="48">
                          <path d="M5 42 C28 38 40 18 55 8 C70 18 82 38 105 42 Z" fill="#fffaf0" stroke="#c9952e" strokeWidth="2.5" />
                          <circle cx="55" cy="24" r="9" fill="#9e1633" stroke="#f2c96e" strokeWidth="2" />
                        </svg>
                      </div>
                      <div className="ev-art">
                        <RealPhoto
                          src={ev.image}
                          alt={ev.name}
                          fallbackSrc="/assets/gulabi-patrika/ev-reception.jpg"
                        />
                      </div>
                      <div className="ev-body">
                        <h3 className="ev-title">{ev.name}</h3>
                        <ul className="ev-meta">
                          <li>
                            <span>{fmtLongDate(ev.event_date)}</span>
                          </li>
                          <li>
                            <span>{ev.time}</span>
                          </li>
                          <li>
                            <a
                              className="ev-map"
                              href={ev.map_link || data.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {ev.venue} ↗
                            </a>
                          </li>
                        </ul>
                        {ev.note && <p className="ev-note">{ev.note}</p>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="ev-nav">
              <button
                type="button"
                className="ev-arr"
                onClick={() => setEvIdx((prev) => (prev - 1 + data.events.length) % data.events.length)}
                aria-label="Previous event"
              >
                ‹
              </button>
              <div className="ev-pill">
                <div className="ev-dots">
                  {data.events.map((ev, i) => (
                    <button
                      key={ev.id}
                      type="button"
                      aria-label={`Event ${i + 1}`}
                      aria-current={i === evIdx % data.events.length}
                      onClick={() => setEvIdx(i)}
                    />
                  ))}
                </div>
                <span className="ev-count">
                  {(evIdx % data.events.length) + 1} / {data.events.length}
                </span>
              </div>
              <button
                type="button"
                className="ev-arr"
                onClick={() => setEvIdx((prev) => (prev + 1) % data.events.length)}
                aria-label="Next event"
              >
                ›
              </button>
            </div>
          </div>
          <div className="wall-clouds" aria-hidden="true" />
        </section>
      )}

      {/* 6. PATRIKA GATE COURTYARD PHOTO + BALUSTRADE */}
      <section className="pg4">
        <div className="p4-petals" aria-hidden="true">
          {petalIndices.map((i) => (
            <i
              key={i}
              className="p4-petal"
              style={{
                left: `${(i * 6.5) % 100}%`,
                ['--dx' as string]: `${(i % 2 ? 1 : -1) * (40 + i * 5)}px`,
                animationDuration: `${7 + (i % 5) * 1.4}s`,
                animationDelay: `${-i * 0.8}s`,
              }}
            />
          ))}
        </div>
        <RealPhoto
          src={data.artwork.patrika_gate}
          alt="Patrika Gate, Jaipur"
          className="p4-real-photo"
        />
        <div className="p4-overlay-text rv">
          <p className="p4-script">
            {data.first} &amp; {data.second}
          </p>
          <span>Patrika Gate · {data.city}</span>
        </div>
        <div className="p4-terrace" aria-hidden="true" />
      </section>

      {/* 7. MEET THE FAMILIES + HANGING BRASS LANTERNS */}
      <section className="pg5">
        <div className="p5-rod" />
        <div className="p5-top">
          <HangingLantern className="p5-lantern l" />
          <header className="p5-head rv">
            <p className="p5-hi" lang="hi">
              ॥ परिवार से मिलिए ॥
            </p>
            <span className="p5-t1">Meet the</span>
            <span className="p5-t2">BRIDE &amp; GROOM</span>
            <span className="p5-t3">◆ F A M I L Y ◆</span>
          </header>
          <HangingLantern className="p5-lantern r" />
        </div>

        <div className="p5-arch-wrap">
          <div className="p5-arch-frame">
            <RealPhoto
              src={data.artwork.family_arch}
              alt="Ornate Mughal golden arch"
              className="p5-arch-banner"
            />
            <div className="p5-arch-inner">
              <div className="p5-bond rv">
                <b lang="hi">दो परिवार · एक बंधन</b>
                <span>Two families, one bond</span>
              </div>
              <p className="p5-unite rv">Blessed by our elders, united by love</p>
              <div className="p5-fams">
                {data.families.map((fam) => (
                  <div key={fam.side} className="p5-fam rv">
                    <span className="p5-pill">{fam.badge}</span>
                    <div className="p5-portrait-box">
                      <div className="p5-photo">
                        <RealPhoto
                          src={fam.photo}
                          alt={fam.badge}
                          fallbackSrc="/assets/gulabi-patrika/ev-reception.jpg"
                        />
                      </div>
                    </div>
                    <p className="p5-fam-names">{fam.parents}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="peacock-frieze" aria-hidden="true">
        <span>✦ RAJPUTANA HERITAGE</span>
        <span>✦ SHUBH VIVAH ✦</span>
        <span>JAIPUR ROYALTY ✦</span>
      </div>

      {/* 8. HORIZONTAL PHOTO MEMORY RUNWAY */}
      {data.storyPhotos.length > 0 && (
        <section className="pgc" ref={pgcRef}>
          <div className="rw-stage">
            <div className="pc-head">
              <h2>Meet the {data.displayOrder === 'bride' ? 'Bride & Groom' : 'Groom & Bride'}</h2>
            </div>
            <div className="rw-track" ref={rwTrackRef}>
              <i className="rw-line" aria-hidden="true" />
              <div className="rw-plane" ref={rwPlaneRef} aria-hidden="true">
                <svg viewBox="0 0 48 28" width="44" height="28">
                  <path d="M2 14 L46 2 L32 26 L22 17 Z" fill="#ffe9b0" stroke="#7a1829" strokeWidth="1.5" />
                  <path d="M46 2 L22 17" stroke="#c9952e" strokeWidth="1.4" />
                </svg>
              </div>
              <div className="rw-quote">
                <p className="rq-pre">OUR STORY</p>
                <p className="rq-script">{data.storyStart}</p>
                <p className="rq-city" lang="hi">
                  {data.storyStartHi}
                </p>
              </div>
              {data.storyPhotos.map((p, i) => (
                <React.Fragment key={i}>
                  {(i === 1 || i === 3) && (
                    <div className="rw-note">{data.storyNotes[i === 1 ? 0 : 1]}</div>
                  )}
                  <div className={`rw-step ${i % 2 === 0 ? 'up' : 'down'}`}>
                    <button
                      type="button"
                      className="rw-photo"
                      onClick={() => setLightboxIdx(i)}
                      aria-label={`Open photo ${i + 1}`}
                    >
                      <RealPhoto
                        src={p.image}
                        alt={p.caption || `Story photo ${i + 1}`}
                        fallbackSrc="/assets/gulabi-patrika/ev-reception.jpg"
                      />
                    </button>
                    {p.caption && <p className="rw-cap">{p.caption}</p>}
                  </div>
                </React.Fragment>
              ))}
              <div className="rw-note">{data.storyNotes[2]}</div>
              <div className="rw-quote">
                <p className="rq-pre">AND EVERY MOMENT</p>
                <p className="rq-script">blooms…</p>
                <p className="rq-city" lang="hi">
                  {data.storyEndHi}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {lightboxIdx !== null && (
        <div className="rw-lb" onClick={() => setLightboxIdx(null)} role="dialog" aria-modal="true">
          <div className="rw-lb-inner">
            <RealPhoto
              src={data.storyPhotos[lightboxIdx]?.image}
              alt={data.storyPhotos[lightboxIdx]?.caption || 'Story photo'}
            />
          </div>
        </div>
      )}

      {/* 9. VELVET-CURTAINED RSVP STAGE */}
      <section className="pg6" ref={pg6Ref}>
        <div className="curtain l" aria-hidden="true" />
        <div className="curtain r" aria-hidden="true" />
        <div className="p6-fx" ref={p6FxRef} aria-hidden="true" />
        <div className="p6-arch rv">
          <p className="p6-k">R · S · V · P</p>
          <p className="p6-dear">
            Dear <span className="guest-name">{guestName}</span>
          </p>
          <h2 className="p6-title">Will You Join Us?</h2>
          <p className="p6-note">
            Your presence is the greatest blessing we could ask for. Come celebrate the union of{' '}
            {data.first} &amp; {data.second} with our families in {data.city}.
          </p>
          <p className="p6-when">
            {fmtLongDate(data.weddingDate)} · {data.venue}
          </p>
          <button
            type="button"
            className={`p6-btn${accepted ? ' done' : ''}`}
            disabled={accepted}
            onClick={handleAcceptClick}
          >
            {accepted ? 'Accepted with Joy ✓' : 'Joyfully Accept'}
          </button>
          {accepted && (
            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                className="gp-btn alt"
                onClick={() => setRsvpModalOpen(true)}
              >
                {initialRSVPData ? 'Edit RSVP Details' : 'Add Guest Count & Arrival Details'}
              </button>
            </div>
          )}
          <p className="p6-thanks">
            {accepted ? `Thank you, ${guestName}! We can't wait to celebrate with you.` : ''}
          </p>
        </div>
      </section>

      {rsvpModalOpen && (
        <div className="gp-rsvp" onClick={(e) => e.target === e.currentTarget && setRsvpModalOpen(false)}>
          <div className="gp-rsvp-card">
            <button
              type="button"
              className="gp-rsvp-x"
              onClick={() => setRsvpModalOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
            <p className="p6-k">R · S · V · P DETAILS</p>
            <h2 style={{ margin: '0 0 4px' }}>Welcome, {guestName}</h2>
            <form className="gp-rsvp-form" onSubmit={handleRsvpDetailsSubmit}>
              <label>
                <span>Number of Guests</span>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={rsvpForm.guests_count ?? 1}
                  onChange={(e) =>
                    setRsvpForm((prev) => ({ ...prev, guests_count: Number(e.target.value) || 1 }))
                  }
                />
              </label>
              <label>
                <span>Meal Preference</span>
                <select
                  value={rsvpForm.meal_preference || 'Vegetarian / Jain'}
                  onChange={(e) =>
                    setRsvpForm((prev) => ({ ...prev, meal_preference: e.target.value }))
                  }
                >
                  <option value="Vegetarian / Jain">Vegetarian / Jain</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>
                <span>Arrival Note (optional)</span>
                <textarea
                  rows={2}
                  placeholder="Flight/train arrival or special notes..."
                  value={rsvpForm.arrival_note || ''}
                  onChange={(e) =>
                    setRsvpForm((prev) => ({ ...prev, arrival_note: e.target.value }))
                  }
                />
              </label>
              <button type="submit" className="gp-btn" style={{ justifyContent: 'center' }}>
                Save RSVP Details
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 10. HAWA MAHAL ROYAL SHOWCASE (matches 01:08-01:10) */}
      <section className="pg-hawa-show rv">
        <div className="hawa-frame">
          <div className="hawa-card-box">
            <RealPhoto src={data.artwork.hawa_mahal} alt="Hawa Mahal Royal Portrait" />
          </div>
        </div>
        <div className="hawa-crest-band">
          <span style={{ fontSize: 18 }}>❦</span>
          <h3>HAWA MAHAL</h3>
        </div>
      </section>

      {/* 11. GOLDEN ARCH WISHING WALL + COLONNADE */}
      {wishesEnabled && (
        <section className="pg7">
          <div className="p7-head rv">
            <p className="p7-hi" lang="hi">
              शुभकामनाएँ
            </p>
            <h2 className="p7-title">Wishing Wall</h2>
            <p className="p7-sub">
              Leave your blessings for {data.first} &amp; {data.second}
            </p>
          </div>
          <div className="p7-arch">
            <HangingLantern className="p7-lantern-top" />
            <div className="wl">
              <button
                type="button"
                className="wl-nav"
                onClick={() => wlTrackRef.current?.scrollBy({ left: -280, behavior: 'smooth' })}
                aria-label="Previous wish"
              >
                ‹
              </button>
              <div className="wl-track" ref={wlTrackRef}>
                {wishes.map((w) => {
                  const isLong = w.message.length > 110;
                  const isExpanded = Boolean(expandedWishes[w.id]);
                  return (
                    <article key={w.id} className="wc">
                      <p className={isLong && !isExpanded ? 'clamped' : ''}>{w.message}</p>
                      {isLong && (
                        <button
                          type="button"
                          className="wc-more"
                          onClick={() =>
                            setExpandedWishes((prev) => ({ ...prev, [w.id]: !isExpanded }))
                          }
                        >
                          {isExpanded ? 'Show less' : 'Read more'}
                        </button>
                      )}
                      <b>{w.guest_name}</b>
                    </article>
                  );
                })}
              </div>
              <button
                type="button"
                className="wl-nav"
                onClick={() => wlTrackRef.current?.scrollBy({ left: 280, behavior: 'smooth' })}
                aria-label="Next wish"
              >
                ›
              </button>
            </div>
            <form className="wf" onSubmit={handleWishSubmit}>
              <p className="wf-h">Write your wish</p>
              <label>
                <span>Your name</span>
                <input
                  required
                  maxLength={40}
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                />
              </label>
              <label>
                <span>Your wish</span>
                <textarea
                  required
                  rows={2}
                  placeholder="Write a blessing for the couple…"
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                />
              </label>
              <button type="submit" className="gp-btn" style={{ justifySelf: 'center' }}>
                Send Blessing
              </button>
              <p className="wf-msg" role="status">
                {wishStatus}
              </p>
            </form>
          </div>
          <div className="colonnade-div" aria-hidden="true" />
        </section>
      )}

      {/* 12. EMBOSSED SANDSTONE FOOTER */}
      <section className="pg8">
        <div className="p8-content">
          {data.contacts.length > 0 && (
            <div className="rv">
              <p className="p8-hi" lang="hi">
                संपर्क करें
              </p>
              <h2 className="p8-h">For Any Help, Call</h2>
              <div className="p8-people">
                {data.contacts.map((c, idx) => (
                  <div key={idx} className="p8-person">
                    <strong>{c.name}</strong>
                    {c.role && <small>{c.role}</small>}
                    <span>{c.phone}</span>
                    <a className="p8-call" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>
                      Call
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rv">
            <div className="gn-btns" style={{ marginBottom: 18 }}>
              <a className="gp-btn" href={data.mapUrl} target="_blank" rel="noopener noreferrer">
                OPEN IN GOOGLE MAPS
              </a>
            </div>
            <p className="p8-script">Thank You</p>
            <p>For your love and blessings, thank you.</p>
            <p className="p8-save-lbl">SAVE THE DATE</p>
            <p className="p8-save-date">{saveDateInfo.display}</p>
            <p className="p8-save-sub">
              {saveDateInfo.weekday} · {data.city}
            </p>
            <div className="gn-btns">
              <button type="button" className="gp-btn" onClick={downloadCalendar}>
                ADD TO CALENDAR
              </button>
              <button
                type="button"
                className="gp-btn alt"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  setReplayKey((k) => k + 1);
                  setOpDone(false);
                }}
              >
                REPLAY INVITATION
              </button>
            </div>
          </div>

          <div className="rv">
            <p className="p8-hi" lang="hi">
              प्रेम पत्र
            </p>
            <h3 className="p8-h">A Note from Our Hearts</h3>
            <p>
              Dear {guestName},
              <br />
              {data.closingNote}
            </p>
            <p className="p8-sign">
              With all our love,
              <span>
                {data.first} &amp; {data.second}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 13. PARALLAX MOUNTAINS & SUNLIT FORT FINALE */}
      <section className="pg9" aria-hidden="true">
        <div className="p9-stage">
          <div className="p9-layer p9-fort-wrap" data-par="0.035">
            <RealPhoto src={data.artwork.amer_fort} alt="Amer Fort, Jaipur" className="p9-fort" />
          </div>
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="p9-layer p9-front-hills"
          >
            <path
              d="M0 90 V42 Q210 12 460 54 Q720 82 980 54 Q1230 12 1440 42 V90 Z"
              fill="#6b1f2a"
              opacity="0.92"
            />
            <path
              d="M0 42 Q210 12 460 54 Q720 82 980 54 Q1230 12 1440 42"
              fill="none"
              stroke="#d49b2d"
              strokeWidth="3"
            />
          </svg>
        </div>
        <div className="p9-crest-bar" />
      </section>

      {data.music.enabled && (
        <>
          {data.music.musicUrl && <audio ref={audioRef} src={data.music.musicUrl} loop preload="auto" />}
          <button
            type="button"
            className={`gp-music${playing ? ' on' : ''}${opDone ? '' : ' wait'}`}
            onClick={toggleMusic}
            aria-label={playing ? 'Pause music' : 'Play music'}
            aria-pressed={playing}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 17.5V6.2l9-2v11.3" />
              <circle cx="6.5" cy="17.5" r="2.3" fill="currentColor" />
              <circle cx="15.5" cy="15.5" r="2.3" fill="currentColor" />
              {!playing && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </>
      )}
    </div>
  );
};

const GulabiPatrikaTemplate: React.FC<TemplateProps> = (props) => (
  <GulabiPatrikaProvider {...props}>
    <GulabiPatrikaInner />
  </GulabiPatrikaProvider>
);

export default GulabiPatrikaTemplate;
