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

function fmtHeroDateParts(s: string): string {
  const d = new Date(`${s}T00:00`);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  const yyyy = d.getFullYear();
  return `${dd} | ${month} | ${yyyy}`;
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
        const steps = 14;
        let lace = '';
        for (let k = 0; k < steps; k++) {
          const t1 = k / steps;
          const t2 = (k + 1) / steps;
          const x1 = (EW / 2) * t1;
          const y1 = fh * t1;
          const x2 = (EW / 2) * t2;
          const y2 = fh * t2;
          const cx = (x1 + x2) / 2 - 4;
          const cy = (y1 + y2) / 2 + 4;
          lace += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="rgba(242,201,110,.78)" stroke-width="1.6"/>`;
          const rx1 = EW - x1;
          const rx2 = EW - x2;
          const rcx = (rx1 + rx2) / 2 + 4;
          lace += `<path d="M${rx1.toFixed(1)} ${y1.toFixed(1)} Q${rcx.toFixed(1)} ${cy.toFixed(1)} ${rx2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="rgba(242,201,110,.78)" stroke-width="1.6"/>`;
        }
        fsvgRef.current.innerHTML = `${lace}<polygon points="2,2 ${EW - 2},2 ${EW / 2},${fh - 2}" fill="none" stroke="rgba(242,201,110,.65)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      }
      if (toRef.current) toRef.current.style.top = `${fh + sd * 0.54}px`;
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
      flapRef.current?.classList.add('opened');
    }, 520);

    setTimeout(() => {
      cardRef.current?.animate(
        [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-44%) scale(1.04)' }],
        { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }
      );
    }, 640);

    setTimeout(() => {
      setCardFront(true);
      const cw = Math.max(240, cardRef.current?.offsetWidth || 300);
      const ch = Math.max(280, cardRef.current?.offsetHeight || 360);
      const sx = Math.min(2.1, (window.innerWidth * 0.88) / cw);
      const sy = Math.min(1.45, (window.innerHeight * 0.62) / ch);
      const targetScale = Math.min(sx, sy);
      cardRef.current?.animate(
        [
          { transform: 'translateY(-44%) scale(1.04)' },
          { transform: `translateY(-4%) scale(${sx.toFixed(2)}, ${Math.max(targetScale, sy * 0.92).toFixed(2)})` },
        ],
        { duration: 720, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'forwards' }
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
        <svg className="op-pk-corner bl" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M4 38 V8 Q4 4 8 4 H38 M10 26 C10 14 16 10 26 10" fill="none" stroke="#f2c96e" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="13" cy="13" r="2.2" fill="#f2c96e" />
        </svg>
        <svg className="op-pk-corner br" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M4 38 V8 Q4 4 8 4 H38 M10 26 C10 14 16 10 26 10" fill="none" stroke="#f2c96e" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="13" cy="13" r="2.2" fill="#f2c96e" />
        </svg>
        <div className="op-to" ref={toRef}>
          <span className="k">DEAR</span>
          <span className="g guest-name">{guestName}</span>
          <span className="i">you are cordially invited</span>
        </div>
      </div>

      <div className="op-ep op-flap" ref={flapRef}>
        <i className="face front" />
        <i className="face back" />
        <svg className="op-fsvg" ref={fsvgRef} preserveAspectRatio="none" aria-hidden="true" />
        <svg className="op-flap-art" viewBox="0 0 180 76" aria-hidden="true">
          <g stroke="#f2c96e" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Left & Right Rajasthani Peacocks */}
            <path d="M46 50 C38 42 36 28 44 20 C48 16 52 18 50 24 C48 29 44 33 46 40 C50 45 58 46 64 50" fill="rgba(242,201,110,0.18)" />
            <path d="M36 46 C22 40 14 32 8 20 M32 49 C18 49 10 44 4 36" />
            <circle cx="8" cy="20" r="2.2" fill="#d92b5e" />
            <circle cx="4" cy="36" r="2.2" fill="#d92b5e" />
            <g transform="translate(180,0) scale(-1,1)">
              <path d="M46 50 C38 42 36 28 44 20 C48 16 52 18 50 24 C48 29 44 33 46 40 C50 45 58 46 64 50" fill="rgba(242,201,110,0.18)" />
              <path d="M36 46 C22 40 14 32 8 20 M32 49 C18 49 10 44 4 36" />
              <circle cx="8" cy="20" r="2.2" fill="#d92b5e" />
              <circle cx="4" cy="36" r="2.2" fill="#d92b5e" />
            </g>
            {/* Center Blooming Lotus */}
            <path d="M90 12 C78 28 76 46 90 58 C104 46 102 28 90 12 Z" fill="#d92b5e" />
            <path d="M74 22 C64 36 68 50 86 58 C82 42 78 30 74 22 Z" fill="#b91d4a" />
            <path d="M106 22 C116 36 112 50 94 58 C98 42 102 30 106 22 Z" fill="#b91d4a" />
            <ellipse cx="90" cy="58" rx="14" ry="4.5" fill="#f2c96e" />
          </g>
        </svg>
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
        vec3 topCol = vec3(0.28, 0.62, 0.92);
        vec3 midCol = vec3(0.56, 0.81, 0.97);
        vec3 horCol = vec3(0.86, 0.94, 1.00);
        vec3 sky = mix(horCol, midCol, smoothstep(0.0, 0.48, uv.y));
        sky = mix(sky, topCol, smoothstep(0.45, 0.96, uv.y));

        float band = smoothstep(0.10, 0.36, uv.y) * (1.0 - smoothstep(0.72, 0.94, uv.y));
        float c1 = fbm(vec2(p.x * 1.9 - t * 0.016, p.y * 2.6 + 1.1));
        float c2 = fbm(vec2(p.x * 3.8 - t * 0.025 + 3.1, p.y * 4.6));
        float raw = c1 * 0.74 + c2 * 0.26;
        float density = smoothstep(0.36, 0.64, raw) * band;
        float highlight = smoothstep(0.44, 0.76, c2) * band;
        vec3 cloudCol = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 1.0, 1.0), 0.6 + 0.4 * highlight);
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

const GateCrownArch: React.FC<{ src?: string }> = ({ src }) => (
  <div className="gate-crown" aria-hidden="true">
    <div className="gate-top-frieze" />
    <img
      src={src || '/assets/lotus-bloom/gate-crown-arch.jpg'}
      alt=""
      className="gate-crown-img"
    />
    {/* Hanging marigold, jasmine & brass bell garlands inside the arch */}
    <svg className="gate-garland l" viewBox="0 0 64 260" aria-hidden="true">
      <line x1="20" y1="0" x2="20" y2="215" stroke="#4f8139" strokeWidth="2.5" />
      <line x1="44" y1="0" x2="44" y2="175" stroke="#4f8139" strokeWidth="2.2" />
      {[18, 42, 66, 90, 114, 138, 162, 186].map((y, idx) => (
        <g key={`gl-${y}`}>
          <circle cx="20" cy={y} r={idx % 2 === 0 ? 8.5 : 6.5} fill={idx % 3 === 0 ? '#ff9800' : idx % 3 === 1 ? '#ffc107' : '#fff7e6'} stroke="#c97a10" strokeWidth="1" />
          <circle cx="20" cy={y} r="2.6" fill="#d92b5e" />
        </g>
      ))}
      {[22, 46, 70, 94, 118, 142].map((y, idx) => (
        <g key={`gr-${y}`}>
          <circle cx="44" cy={y} r={idx % 2 === 0 ? 6 : 7.5} fill={idx % 2 === 0 ? '#fffaf0' : '#ff9800'} stroke="#d49b2d" strokeWidth="1" />
        </g>
      ))}
      <path d="M10 215 Q20 199 30 215 L33 230 H7 Z" fill="#d49b2d" stroke="#7d5210" strokeWidth="1.2" />
      <circle cx="20" cy="235" r="3.5" fill="#8b1931" />
      <path d="M35 175 Q44 161 53 175 L55 188 H33 Z" fill="#d49b2d" stroke="#7d5210" strokeWidth="1.1" />
      <circle cx="44" cy="192" r="3" fill="#8b1931" />
    </svg>
    <svg className="gate-garland r" viewBox="0 0 64 260" aria-hidden="true">
      <line x1="20" y1="0" x2="20" y2="215" stroke="#4f8139" strokeWidth="2.5" />
      <line x1="44" y1="0" x2="44" y2="175" stroke="#4f8139" strokeWidth="2.2" />
      {[18, 42, 66, 90, 114, 138, 162, 186].map((y, idx) => (
        <g key={`rl-${y}`}>
          <circle cx="20" cy={y} r={idx % 2 === 0 ? 8.5 : 6.5} fill={idx % 3 === 0 ? '#ff9800' : idx % 3 === 1 ? '#ffc107' : '#fff7e6'} stroke="#c97a10" strokeWidth="1" />
          <circle cx="20" cy={y} r="2.6" fill="#d92b5e" />
        </g>
      ))}
      {[22, 46, 70, 94, 118, 142].map((y, idx) => (
        <g key={`rr-${y}`}>
          <circle cx="44" cy={y} r={idx % 2 === 0 ? 6 : 7.5} fill={idx % 2 === 0 ? '#fffaf0' : '#ff9800'} stroke="#d49b2d" strokeWidth="1" />
        </g>
      ))}
      <path d="M10 215 Q20 199 30 215 L33 230 H7 Z" fill="#d49b2d" stroke="#7d5210" strokeWidth="1.2" />
      <circle cx="20" cy="235" r="3.5" fill="#8b1931" />
      <path d="M35 175 Q44 161 53 175 L55 188 H33 Z" fill="#d49b2d" stroke="#7d5210" strokeWidth="1.1" />
      <circle cx="44" cy="192" r="3" fill="#8b1931" />
    </svg>
    <HangingLantern className="gate-lamp l" />
    <HangingLantern className="gate-lamp r" />
  </div>
);

const LotusDivider: React.FC<{ className?: string }> = ({ className = 'gp-lotus-div' }) => (
  <div className={className} aria-hidden="true">
    <i />
    <svg viewBox="0 0 48 26" width="42" height="22">
      <path d="M24 3 C19 10 19 18 24 22 C29 18 29 10 24 3 Z" fill="#d92b5e" stroke="#f2c96e" strokeWidth="1" />
      <path d="M15 8 C11 14 14 21 22 22 C20 16 18 11 15 8 Z" fill="#b91d4a" stroke="#f2c96e" strokeWidth="0.9" />
      <path d="M33 8 C37 14 34 21 26 22 C28 16 30 11 33 8 Z" fill="#b91d4a" stroke="#f2c96e" strokeWidth="0.9" />
      <circle cx="24" cy="22" r="2.2" fill="#f2c96e" />
    </svg>
    <i />
  </div>
);

const RsvpBellGarland: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 40 240" className={className} aria-hidden="true">
    <line x1="20" y1="0" x2="20" y2="208" stroke="#e3b659" strokeWidth="2" />
    {[18, 40, 62, 84, 106, 128, 150, 172, 192].map((y, idx) => (
      <g key={y}>
        <circle
          cx="20"
          cy={y}
          r={idx % 3 === 0 ? 6 : 4.5}
          fill={idx % 3 === 1 ? '#b91d4a' : '#fff7e6'}
          stroke="#e3b659"
          strokeWidth="1.1"
        />
      </g>
    ))}
    <path d="M9 208 Q20 192 31 208 L34 224 H6 Z" fill="#e5b95c" stroke="#7d5210" strokeWidth="1.2" />
    <circle cx="20" cy="229" r="3.8" fill="#8b5a14" />
  </svg>
);

const GoldenMinaret: React.FC<{ side: 'l' | 'r' }> = ({ side }) => (
  <svg className={`p7-tw ${side}`} viewBox="0 0 70 420" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`gpTw-${side}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#8a5612" />
        <stop offset="35%" stopColor="#f2c96e" />
        <stop offset="65%" stopColor="#ffeab3" />
        <stop offset="100%" stopColor="#7a490c" />
      </linearGradient>
    </defs>
    <path d="M35 8 L35 20 M21 48 Q35 14 49 48 Z" fill={`url(#gpTw-${side})`} stroke="#5a3208" strokeWidth="1.2" />
    <rect x="16" y="48" width="38" height="10" rx="2" fill="#c9952e" stroke="#5a3208" strokeWidth="1" />
    <rect x="20" y="58" width="30" height="352" fill={`url(#gpTw-${side})`} stroke="#5a3208" strokeWidth="1.2" />
    {[88, 148, 208, 268, 328, 388].map((y) => (
      <g key={y}>
        <rect x="14" y={y} width="42" height="8" rx="2" fill="#b87d1e" stroke="#ffe9b0" strokeWidth="0.9" />
        <path d={`M27 ${y - 26} Q35 ${y - 38} 43 ${y - 26} V${y - 6} H27 Z`} fill="#4a0c18" stroke="#f2c96e" strokeWidth="1" />
      </g>
    ))}
  </svg>
);

const CrimsonLotusSpray: React.FC<{ side: 'l' | 'r' }> = ({ side }) => (
  <svg className={`hawa-spray ${side}`} viewBox="0 0 180 150" aria-hidden="true">
    <g stroke="#f2c96e" strokeWidth="1.3">
      <path d="M18 134 C46 106 84 88 128 84" fill="none" strokeWidth="2.5" />
      <path d="M36 96 C22 68 30 38 56 28 C58 58 50 82 36 96 Z" fill="#b88220" />
      <path d="M84 96 C96 66 122 50 148 54 C132 82 108 94 84 96 Z" fill="#9e6d18" />
      <path d="M58 46 C46 72 48 106 72 124 C96 106 98 72 86 46 C76 58 68 58 58 46 Z" fill="#b91d4a" />
      <path d="M72 28 C54 54 54 96 72 122 C90 96 90 54 72 28 Z" fill="#d92b5e" />
      <path d="M32 74 C24 98 38 122 68 126 C56 102 44 86 32 74 Z" fill="#9e1633" />
      <path d="M112 74 C120 98 106 122 76 126 C88 102 100 86 112 74 Z" fill="#9e1633" />
      <ellipse cx="72" cy="122" rx="16" ry="7" fill="#f2c96e" />
    </g>
  </svg>
);

const FamilyCornerDecor: React.FC = () => (
  <>
    <svg className="p5-deco l" viewBox="0 0 110 120" aria-hidden="true">
      <g stroke="#d49b2d" strokeWidth="1.2">
        <path d="M18 112 Q8 70 28 32 Q42 62 34 112 Z" fill="#4f8139" />
        <path d="M34 112 Q28 76 48 44 Q56 76 46 112 Z" fill="#639a47" />
        <circle cx="24" cy="40" r="9" fill="#e6396b" />
        <ellipse cx="32" cy="100" rx="16" ry="11" fill="#8b4d24" />
        <ellipse cx="58" cy="102" rx="12" ry="9" fill="#a66332" />
        <rect x="66" y="92" width="22" height="16" rx="3" fill="#6b1f2a" />
      </g>
    </svg>
    <svg className="p5-deco r" viewBox="0 0 110 120" aria-hidden="true">
      <g stroke="#d49b2d" strokeWidth="1.2">
        <path d="M88 112 Q96 72 78 36 Q66 64 74 112 Z" fill="#4f8139" />
        <circle cx="80" cy="42" r="8.5" fill="#e6396b" />
        <path d="M22 96 Q24 72 48 70 Q70 70 76 90 L76 112 H66 V98 H54 V112 H44 V98 H32 V112 H22 Z" fill="#8d8b88" />
        <path d="M22 86 Q10 88 12 76" fill="none" stroke="#8d8b88" strokeWidth="5" strokeLinecap="round" />
        <path d="M34 72 H64 L68 88 H30 Z" fill="#b91d4a" />
      </g>
    </svg>
  </>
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

  const [cd, setCd] = useState({ days: '00', hrs: '00', min: '00', sec: '00', started: false, nowMs: Date.now() });
  const [evIdx, setEvIdx] = useState(0);

  const pgcRef = useRef<HTMLElement>(null);
  const rwTrackRef = useRef<HTMLDivElement>(null);
  const rwPlaneRef = useRef<HTMLDivElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const pg6Ref = useRef<HTMLElement>(null);
  const p6FxRef = useRef<HTMLDivElement>(null);
  const [rsvpModalOpen, setRsvpModalOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);
  const [inviteShared, setInviteShared] = useState(false);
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
  const startAppliedRef = useRef(false);

  const stopAmbientChime = useCallback(() => {
    if (chimeRef.current) {
      clearInterval(chimeRef.current);
      chimeRef.current = null;
    }
  }, []);

  const startAmbientChime = useCallback(() => {
    stopAmbientChime();
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current && Ctx) audioCtxRef.current = new Ctx();
    audioCtxRef.current?.resume().catch(() => {});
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
    setPlaying(true);
  }, [stopAmbientChime]);

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (data.music.musicUrl && audio) {
      if (!startAppliedRef.current && data.music.startTime > 0 && audio.currentTime < 0.5) {
        try {
          audio.currentTime = data.music.startTime;
        } catch {
          // Ignore seek before metadata ready
        }
        startAppliedRef.current = true;
      }
      audio
        .play()
        .then(() => {
          stopAmbientChime();
          setPlaying(true);
        })
        .catch(() => {
          startAmbientChime();
        });
      return;
    }
    startAmbientChime();
  }, [data.music.musicUrl, data.music.startTime, startAmbientChime, stopAmbientChime]);

  const stopMusic = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopAmbientChime();
    setPlaying(false);
  }, [stopAmbientChime]);

  const toggleMusic = useCallback(() => {
    if (playing) {
      stopMusic();
    } else {
      startMusic();
    }
  }, [playing, startMusic, stopMusic]);

  useEffect(() => {
    startAppliedRef.current = false;
  }, [data.music.musicUrl, data.music.startTime]);

  useEffect(() => {
    return () => {
      stopAmbientChime();
    };
  }, [stopAmbientChime]);

  useEffect(() => {
    const parseDateTime = (dateStr: string, timeStr?: string): number => {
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
      const iso = `${dateStr}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`;
      return new Date(iso).getTime();
    };

    const tick = () => {
      const now = Date.now();
      const target = parseDateTime(data.weddingDate, data.weddingTime);
      const diff = target - now;
      if (Number.isNaN(target) || diff <= 0) {
        setCd({ days: '00', hrs: '00', min: '00', sec: '00', started: true, nowMs: now });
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
        nowMs: now,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data.weddingDate, data.weddingTime]);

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
      if (trackRef.current && namesRef.current) {
        const trackMax = Math.max(1, trackRef.current.offsetHeight * 0.75);
        const p = Math.min(1, Math.max(0, sy / trackMax));
        namesRef.current.style.opacity = String(Math.max(0.15, 1 - p * 0.85).toFixed(3));
        namesRef.current.style.transform = `translate3d(0,${(p * 24).toFixed(1)}px,0) scale(${(1 - p * 0.03).toFixed(3)})`;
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

  const copyVenueAddress = async () => {
    await navigator.clipboard.writeText(`${data.venue}, ${data.city}`);
    setAddressCopied(true);
    setTimeout(() => setAddressCopied(false), 1800);
  };

  const shareInvitation = async () => {
    const shareUrl = window.location.href;
    const shareTitle = `${data.first} & ${data.second}'s Wedding Invitation`;
    const shareText = `You are cordially invited to celebrate the wedding of ${data.first} & ${data.second} at ${data.venue}, ${data.city}!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // Fall back to clipboard copy
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setInviteShared(true);
    setTimeout(() => setInviteShared(false), 2000);
  };

  const petalIndices = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
  const saveDateInfo = useMemo(() => fmtSaveDate(data.weddingDate), [data.weddingDate]);

  return (
    <div
      ref={rootRef}
      className={`gulabi-patrika-root${!opDone ? ' op-lock' : ''}${rsvpModalOpen || locationModalOpen ? ' gp-lock' : ''}`}
    >
      {!opDone && (
        <OpeningEnvelope
          key={replayKey}
          onTapStart={() => {
            if (!playing && data.music.enabled) startMusic();
          }}
          onOpened={() => {
            setOpDone(true);
          }}
        />
      )}

      {/* 2. WATERCOLOR BOTANICAL & COUPLE INVITATION HERO */}
      <section className="track" ref={trackRef}>
        <div className="stage">
          <div className="hero-wc-art" aria-hidden="true">
            <img src="/assets/gulabi-patrika/hero-watercolor.jpg" alt="" />
          </div>

          <div className="hero-wc-copy" ref={namesRef}>
            <p className="hero-wc-kicker">
              CELEBRATE WITH US AS
              <br />
              WE TIE THE KNOT
            </p>

            <h1 className="hero-wc-names">
              <span>{data.first} &amp;</span>
              <span>{data.second}</span>
            </h1>

            <p className="hero-wc-sub">
              YOUR COMPANY IS AWAITED
              <br />
              FOR <strong className="guest-name">{guestName}</strong>
            </p>

            <p className="hero-wc-date">{fmtHeroDateParts(data.weddingDate)}</p>

            <p className="hero-wc-time">At {data.weddingTime}</p>

            <p className="hero-wc-venue">
              <strong>{data.venue}</strong>
              <br />
              {data.city}
            </p>
          </div>

          <div className="hero-cue" ref={cueRef} aria-hidden="true">
            <span>Scroll down</span>
            <i />
          </div>
        </div>
      </section>

      {/* 3. ROYAL GOLD & MAROON HERITAGE FRIEZE */}
      <div className="hero-royal-frieze" aria-hidden="true">
        <span>✦ {data.vivahLabel}</span>
        <span>✦ {data.city.toUpperCase()} ✦</span>
        <span>SHUBH VIVAH ✦</span>
      </div>

      {/* 4. ORNATE GATE ARCHWAY, MARIGOLD PILLARS, COUNTDOWN & PALACE SKYLINE */}
      <section className="gtrack">
        <GateCrownArch src={data.artwork.floral_gate_top} />
        <div className="gate-cols">
          <div className="gate-pillar l" aria-hidden="true" />
          <div className="gnote">
            <div className="gn-sanctum rv">
              <div className="gn-sanctum-halo" aria-hidden="true" />
              <div className="gn-deity-photo">
                <RealPhoto
                  src={data.tradition === 'jain' ? data.artwork.deity_mahavir : data.artwork.deity_ganesh}
                  alt={data.tradition === 'jain' ? 'Bhagwan Mahavir' : 'Shri Ganesh'}
                  fallbackSrc={
                    data.tradition === 'jain'
                      ? '/assets/gulabi-patrika/deity-mahavir.jpg'
                      : '/assets/gulabi-patrika/deity-ganesh.jpg'
                  }
                />
              </div>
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
            <p className="gn-cd-sub rv">
              {cd.started
                ? 'The celebrations have begun!'
                : `${fmtLongDate(data.weddingDate)} · ${data.weddingTime}`}
            </p>

            <p className="gn-dest-lbl rv">THE DESTINATION</p>
            <h3 className="gn-vn rv">{data.venue}</h3>
            <p className="gn-va rv">{data.city}</p>
            <div className="gn-btns rv">
              <button
                type="button"
                className="gp-btn"
                onClick={() => setLocationModalOpen(true)}
              >
                View Map &amp; Venues
              </button>
              <a className="gp-btn alt" href={data.mapUrl} target="_blank" rel="noopener noreferrer">
                Get Directions
              </a>
            </div>
            <p className="gn-end rv">We await your gracious presence</p>
            <p className="gn-sign rv">— {data.familySign} —</p>
          </div>
          <div className="gate-pillar r" aria-hidden="true" />
        </div>

        <div className="toran-skyline-band">
          <RealPhoto
            src={
              data.artwork.palace_skyline &&
              data.artwork.palace_skyline !== '/assets/gulabi-patrika/palace-skyline.jpg'
                ? data.artwork.palace_skyline
                : '/assets/lotus-bloom/palace-marigold-toran.jpg'
            }
            alt="Palace Domes with Marigold and Jasmine Floral Toran"
          />
        </div>
      </section>

      {/* 5. SANDSTONE FLORAL ARCH WALL & ROYAL CELEBRATIONS CARD DECK */}
      {data.events.length > 0 && (
        <section className="wall">
          {/* Shared scalloped Mehraab arch clipPath in objectBoundingBox units */}
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
            <defs>
              <clipPath id="gp-mehraab-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.50 0.03 Q 0.39 0.05 0.31 0.145 Q 0.18 0.155 0.15 0.28 Q 0.04 0.32 0.04 0.44 L 0.04 0.945 L 0.96 0.945 L 0.96 0.44 Q 0.96 0.32 0.85 0.28 Q 0.82 0.155 0.69 0.145 Q 0.61 0.05 0.50 0.03 Z" />
              </clipPath>
            </defs>
          </svg>
          <RealPhoto src={data.artwork.palace_wall} alt="City Palace Jaipur" className="wall-photo" />
          <div className="wall-scrim" />
          <div className="wall-head rv">
            <p lang="hi">॥ शुभ कर्मणम् ॥</p>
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
                      {/* Top Blooming Lotus Crown Crest */}
                      <div className="ev-crest" aria-hidden="true">
                        <svg viewBox="0 0 140 84" width="132" height="74">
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
                      </div>

                      {/* Hanging Jasmine & Brass Bell Strings */}
                      <svg className="ev-bell-string l" viewBox="0 0 32 260" aria-hidden="true">
                        <line x1="16" y1="0" x2="16" y2="232" stroke="#c89432" strokeWidth="1.8" />
                        {[24, 48, 72, 96, 120, 144, 168, 192].map((y, bIdx) => (
                          <g key={y}>
                            <circle cx="16" cy={y} r={bIdx % 2 === 0 ? 5.2 : 4.2} fill="#fffaf0" stroke="#e3b659" strokeWidth="1" />
                            {bIdx % 2 === 1 && <circle cx="16" cy={y + 10} r="2.6" fill="#d92b5e" />}
                          </g>
                        ))}
                        <path d="M8 232 Q16 218 24 232 L26 244 H6 Z" fill="#d99a32" stroke="#7d5210" strokeWidth="1" />
                        <circle cx="16" cy="248" r="3" fill="#7d5210" />
                      </svg>
                      <svg className="ev-bell-string r" viewBox="0 0 32 260" aria-hidden="true">
                        <line x1="16" y1="0" x2="16" y2="232" stroke="#c89432" strokeWidth="1.8" />
                        {[24, 48, 72, 96, 120, 144, 168, 192].map((y, bIdx) => (
                          <g key={y}>
                            <circle cx="16" cy={y} r={bIdx % 2 === 0 ? 5.2 : 4.2} fill="#fffaf0" stroke="#e3b659" strokeWidth="1" />
                            {bIdx % 2 === 1 && <circle cx="16" cy={y + 10} r="2.6" fill="#d92b5e" />}
                          </g>
                        ))}
                        <path d="M8 232 Q16 218 24 232 L26 244 H6 Z" fill="#d99a32" stroke="#7d5210" strokeWidth="1" />
                        <circle cx="16" cy="248" r="3" fill="#7d5210" />
                      </svg>

                      {/* Gold Corner Filigree (Top & Bottom) */}
                      <svg className="ev-filigree tl" viewBox="0 0 64 64" aria-hidden="true">
                        <path d="M4 48 V10 Q4 4 10 4 H48 M11 32 C11 16 19 11 32 11 M6 20 C16 20 20 16 20 6" fill="none" stroke="#c9952e" strokeWidth="1.8" strokeLinecap="round" />
                        <circle cx="15" cy="15" r="2.4" fill="#c9952e" />
                        <circle cx="28" cy="11" r="1.4" fill="#c9952e" />
                        <circle cx="11" cy="28" r="1.4" fill="#c9952e" />
                      </svg>
                      <svg className="ev-filigree tr" viewBox="0 0 64 64" aria-hidden="true">
                        <path d="M4 48 V10 Q4 4 10 4 H48 M11 32 C11 16 19 11 32 11 M6 20 C16 20 20 16 20 6" fill="none" stroke="#c9952e" strokeWidth="1.8" strokeLinecap="round" />
                        <circle cx="15" cy="15" r="2.4" fill="#c9952e" />
                        <circle cx="28" cy="11" r="1.4" fill="#c9952e" />
                        <circle cx="11" cy="28" r="1.4" fill="#c9952e" />
                      </svg>
                      <svg className="ev-corner-bl" viewBox="0 0 64 64" aria-hidden="true">
                        <path d="M4 48 V10 Q4 4 10 4 H48 M11 32 C11 16 19 11 32 11 M6 20 C16 20 20 16 20 6" fill="none" stroke="#c9952e" strokeWidth="1.6" strokeLinecap="round" />
                        <circle cx="15" cy="15" r="2" fill="#c9952e" />
                      </svg>
                      <svg className="ev-corner-br" viewBox="0 0 64 64" aria-hidden="true">
                        <path d="M4 48 V10 Q4 4 10 4 H48 M11 32 C11 16 19 11 32 11 M6 20 C16 20 20 16 20 6" fill="none" stroke="#c9952e" strokeWidth="1.6" strokeLinecap="round" />
                        <circle cx="15" cy="15" r="2" fill="#c9952e" />
                      </svg>

                      {/* Chhatri Pavilion Watermark */}
                      <svg className="ev-watermark" viewBox="0 0 180 160" aria-hidden="true">
                        <g fill="none" stroke="#b88220" strokeWidth="1.6">
                          <path d="M90 12 L90 22 M70 46 Q90 16 110 46 Z" />
                          <path d="M48 52 H132 L124 46 H56 Z" />
                          <line x1="60" y1="52" x2="60" y2="112" />
                          <line x1="80" y1="52" x2="80" y2="112" />
                          <line x1="100" y1="52" x2="100" y2="112" />
                          <line x1="120" y1="52" x2="120" y2="112" />
                          <path d="M60 70 Q70 58 80 70 M80 70 Q90 58 100 70 M100 70 Q110 58 120 70" />
                          <rect x="44" y="112" width="92" height="14" rx="2" />
                          <rect x="34" y="126" width="112" height="16" rx="2" />
                        </g>
                      </svg>

                      {/* Bottom Pink Lotus Corner Flourishes */}
                      <svg className="ev-lotus l" viewBox="0 0 100 84" aria-hidden="true">
                        <path d="M12 68 Q4 42 24 38 Q30 56 26 70 Z" fill="#3a7d34" stroke="#f0c868" strokeWidth="1.2" />
                        <path d="M66 72 Q86 48 92 60 Q84 74 66 74 Z" fill="#3a7d34" stroke="#f0c868" strokeWidth="1.2" />
                        <path d="M48 16 C36 32 34 54 48 66 C62 54 60 32 48 16 Z" fill="#e6396b" stroke="#ffd885" strokeWidth="1.4" />
                        <path d="M30 28 C20 44 26 62 46 66 C42 48 38 36 30 28 Z" fill="#cf2556" stroke="#ffd885" strokeWidth="1.2" />
                        <path d="M66 28 C76 44 70 62 50 66 C54 48 58 36 66 28 Z" fill="#cf2556" stroke="#ffd885" strokeWidth="1.2" />
                        <path d="M18 44 C14 58 26 68 44 68 C36 56 28 48 18 44 Z" fill="#ff6b92" stroke="#ffd885" strokeWidth="1.1" />
                        <path d="M78 44 C82 58 70 68 52 68 C60 56 68 48 78 44 Z" fill="#ff6b92" stroke="#ffd885" strokeWidth="1.1" />
                        <ellipse cx="48" cy="64" rx="10" ry="5" fill="#ffd166" />
                      </svg>
                      <svg className="ev-lotus r" viewBox="0 0 100 84" aria-hidden="true">
                        <path d="M12 68 Q4 42 24 38 Q30 56 26 70 Z" fill="#3a7d34" stroke="#f0c868" strokeWidth="1.2" />
                        <path d="M66 72 Q86 48 92 60 Q84 74 66 74 Z" fill="#3a7d34" stroke="#f0c868" strokeWidth="1.2" />
                        <path d="M48 16 C36 32 34 54 48 66 C62 54 60 32 48 16 Z" fill="#e6396b" stroke="#ffd885" strokeWidth="1.4" />
                        <path d="M30 28 C20 44 26 62 46 66 C42 48 38 36 30 28 Z" fill="#cf2556" stroke="#ffd885" strokeWidth="1.2" />
                        <path d="M66 28 C76 44 70 62 50 66 C54 48 58 36 66 28 Z" fill="#cf2556" stroke="#ffd885" strokeWidth="1.2" />
                        <path d="M18 44 C14 58 26 68 44 68 C36 56 28 48 18 44 Z" fill="#ff6b92" stroke="#ffd885" strokeWidth="1.1" />
                        <path d="M78 44 C82 58 70 68 52 68 C60 56 68 48 78 44 Z" fill="#ff6b92" stroke="#ffd885" strokeWidth="1.1" />
                        <ellipse cx="48" cy="64" rx="10" ry="5" fill="#ffd166" />
                      </svg>

                      {/* Scalloped Mehraab Arch Photo */}
                      <div className="ev-art">
                        <div className="ev-art-clip">
                          <RealPhoto
                            src={ev.image}
                            alt={ev.name}
                            fallbackSrc="/assets/gulabi-patrika/ev-reception.jpg"
                          />
                        </div>
                        <svg className="ev-art-frame" viewBox="0 0 100 104" preserveAspectRatio="none" aria-hidden="true">
                          <path
                            d="M 50 3.1 Q 39 5.2 31 15.1 Q 18 16.1 15 29.1 Q 4 33.3 4 45.8 L 4 98.3 L 96 98.3 L 96 45.8 Q 96 33.3 85 29.1 Q 82 16.1 69 15.1 Q 61 5.2 50 3.1 Z"
                            fill="none"
                            stroke="#d4a13e"
                            strokeWidth="2.6"
                          />
                          <path
                            d="M 50 6.5 Q 40.5 8.5 33 17.5 Q 21 18.5 18 30.8 Q 7.5 34.8 7.5 46.5 L 7.5 95.2 L 92.5 95.2 L 92.5 46.5 Q 92.5 34.8 82 30.8 Q 79 18.5 67 17.5 Q 59.5 8.5 50 6.5 Z"
                            fill="none"
                            stroke="rgba(242,201,110,0.75)"
                            strokeWidth="0.95"
                          />
                          <circle cx="50" cy="3.1" r="1.8" fill="#c9952e" />
                          <circle cx="4" cy="98.3" r="1.5" fill="#c9952e" />
                          <circle cx="96" cy="98.3" r="1.5" fill="#c9952e" />
                        </svg>
                      </div>

                      <div className="ev-body">
                        {(() => {
                          let hh = 12;
                          let mm = 0;
                          const tm = (ev.time || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
                          if (tm) {
                            hh = parseInt(tm[1], 10);
                            mm = parseInt(tm[2], 10);
                            const mer = (tm[3] || '').toUpperCase();
                            if (mer === 'PM' && hh < 12) hh += 12;
                            if (mer === 'AM' && hh === 12) hh = 0;
                          }
                          const evMs = new Date(`${ev.event_date}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`).getTime();
                          const delta = evMs - cd.nowMs;
                          let label = '';
                          if (!Number.isNaN(evMs)) {
                            if (delta <= -3 * 3600e3) label = 'Celebrated';
                            else if (delta <= 3600e3) label = 'Happening Now';
                            else if (delta < 86400e3) {
                              const hrs = Math.max(1, Math.floor(delta / 3600e3));
                              label = `In ${hrs} hr${hrs > 1 ? 's' : ''}`;
                            } else {
                              const days = Math.ceil(delta / 86400e3);
                              label = `In ${days} day${days > 1 ? 's' : ''}`;
                            }
                          }
                          return label ? <span className="ev-timeline-badge">{label}</span> : null;
                        })()}
                        {ev.hindi_name && (
                          <p className="ev-kicker" lang="hi">
                            {ev.hindi_name}
                          </p>
                        )}
                        <h3 className="ev-title">{ev.name}</h3>
                        <div className="ev-divider" aria-hidden="true">
                          <i />
                          <svg width="24" height="16" viewBox="0 0 24 16">
                            <circle cx="3" cy="8" r="1.5" fill="#c9952e" />
                            <path d="M12 1 L14 6 L19 8 L14 10 L12 15 L10 10 L5 8 L10 6 Z" fill="#c9952e" />
                            <circle cx="21" cy="8" r="1.5" fill="#c9952e" />
                          </svg>
                          <i />
                        </div>
                        <ul className="ev-meta">
                          <li>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <rect x="3" y="4" width="18" height="17" rx="2" />
                              <path d="M3 9h18M8 2v4M16 2v4" />
                            </svg>
                            <span>{fmtLongDate(ev.event_date)}</span>
                          </li>
                          <li>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            <span>{ev.time}</span>
                          </li>
                          <li>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z" />
                              <circle cx="12" cy="11" r="2" />
                            </svg>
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
                ←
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
                →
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

      {/* 6B. OPTIONAL PRE-WEDDING / INVITATION VIDEO FILM */}
      {data.weddingVideoUrl && (() => {
        const ytMatch = data.weddingVideoUrl.match(
          /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
        );
        return (
          <section className="gp-video-sec">
            <div className="gp-video-wrap">
              <p className="gp-video-kicker" lang="hi">॥ शुभ चलचित्र ॥</p>
              <h2 className="gp-video-title">{data.weddingVideoTitle || 'Our Wedding Film'}</h2>
              <div className="gp-video-frame">
                {ytMatch ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${ytMatch[1]}?rel=0`}
                    title={data.weddingVideoTitle || 'Wedding Video'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={data.weddingVideoUrl}
                    controls
                    playsInline
                    preload="metadata"
                  />
                )}
              </div>
            </div>
          </section>
        );
      })()}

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
            <LotusDivider className="gp-lotus-div" />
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
              <LotusDivider className="gp-lotus-div dark" />
              <div className="p5-fams">
                {data.families.map((fam) => {
                  const sideLabel = fam.side === 'bride' ? 'Bride' : 'Groom';
                  return (
                    <div key={fam.side} className="p5-fam rv">
                      <span className="p5-pill">{fam.badge}</span>
                      <div className="p5-portrait-box">
                        <div className="p5-photo-arch">
                          <div className="p5-photo">
                            <RealPhoto
                              src={fam.photo}
                              alt={fam.badge}
                              fallbackSrc="/assets/gulabi-patrika/ev-reception.jpg"
                            />
                          </div>
                          <svg
                            className="p5-photo-frame"
                            viewBox="0 0 100 104"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M 50 3.1 Q 39 5.2 31 15.1 Q 18 16.1 15 29.1 Q 4 33.3 4 45.8 L 4 98.3 L 96 98.3 L 96 45.8 Q 96 33.3 85 29.1 Q 82 16.1 69 15.1 Q 61 5.2 50 3.1 Z"
                              fill="none"
                              stroke="#d4a13e"
                              strokeWidth="2.8"
                            />
                          </svg>
                        </div>
                        <FamilyCornerDecor />
                      </div>
                      <div className="p5-fam-details">
                        {fam.fatherName && (
                          <div className="p5-parent">
                            <strong>{fam.fatherName}</strong>
                            <span>Father of the {sideLabel}</span>
                          </div>
                        )}
                        {fam.fatherName && fam.motherName && <span className="p5-amp">&amp;</span>}
                        {fam.motherName && (
                          <div className="p5-parent">
                            <strong>{fam.motherName}</strong>
                            <span>Mother of the {sideLabel}</span>
                          </div>
                        )}
                        {!fam.fatherName && !fam.motherName && (
                          <p className="p5-fam-names">{fam.parents}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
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
              <LotusDivider className="gp-lotus-div" />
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
        <div className="p6-pil l" aria-hidden="true" />
        <div className="p6-pil r" aria-hidden="true" />
        <div className="curtain l" aria-hidden="true" />
        <div className="curtain r" aria-hidden="true" />
        <div className="p6-g l" aria-hidden="true">
          <RsvpBellGarland className="p6-bell a" />
          <RsvpBellGarland className="p6-bell b" />
        </div>
        <div className="p6-g r" aria-hidden="true">
          <RsvpBellGarland className="p6-bell a" />
          <RsvpBellGarland className="p6-bell b" />
        </div>
        <div className="p6-fx" ref={p6FxRef} aria-hidden="true" />
        <div className="p6-arch rv">
          <svg className="p6-finial" viewBox="0 0 60 44" aria-hidden="true">
            <path d="M30 2 L35 16 H25 Z" fill="#f2c96e" stroke="#8b5a14" strokeWidth="1" />
            <path d="M16 32 Q30 10 44 32 Z" fill="#d92b5e" stroke="#f2c96e" strokeWidth="1.5" />
            <ellipse cx="30" cy="34" rx="18" ry="5" fill="#d49b2d" />
          </svg>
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
            <div className="hawa-sunburst" aria-hidden="true" />
            <div className="hawa-sheen" aria-hidden="true" />
            <div className="hawa-sparkles" aria-hidden="true">
              {[
                { left: '12%', top: '24%', delay: '0s' },
                { left: '22%', top: '14%', delay: '0.7s' },
                { left: '36%', top: '18%', delay: '1.3s' },
                { left: '64%', top: '16%', delay: '0.4s' },
                { left: '78%', top: '22%', delay: '1.1s' },
                { left: '88%', top: '32%', delay: '1.7s' },
              ].map((sp, idx) => (
                <i
                  key={idx}
                  className="hawa-spark"
                  style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
                />
              ))}
            </div>
            <RealPhoto src={data.artwork.hawa_mahal} alt="Hawa Mahal Royal Portrait" />
          </div>
          <CrimsonLotusSpray side="l" />
          <CrimsonLotusSpray side="r" />
        </div>
        <div className="hawa-crest-band">
          <div className="hawa-crest-lotus" aria-hidden="true">
            <svg viewBox="0 0 80 44" width="68" height="36">
              <path d="M40 4 C31 16 31 30 40 38 C49 30 49 16 40 4 Z" fill="#d92b5e" stroke="#f2c96e" strokeWidth="1.2" />
              <path d="M26 14 C20 24 24 34 37 38 C34 28 31 20 26 14 Z" fill="#b91d4a" stroke="#f2c96e" strokeWidth="1.1" />
              <path d="M54 14 C60 24 56 34 43 38 C46 28 49 20 54 14 Z" fill="#b91d4a" stroke="#f2c96e" strokeWidth="1.1" />
              <ellipse cx="40" cy="37" rx="12" ry="4" fill="#f2c96e" />
            </svg>
          </div>
          <h3>HAWA MAHAL · {data.city.toUpperCase()}</h3>

          {(() => {
            const brideFam = data.families.find((f) => f.side === 'bride');
            const groomFam = data.families.find((f) => f.side === 'groom');
            return (
              <div className="hawa-couple-grid">
                <div className="hawa-person-card bride">
                  <div className="hawa-person-avatar">
                    <RealPhoto
                      src={brideFam?.photo || '/assets/gulabi-patrika/family-bride.jpg'}
                      alt={data.brideFullName}
                    />
                  </div>
                  <div>
                    <span className="hawa-person-role">The Bride · दुल्हन</span>
                    <h4 className="hawa-person-name">{data.brideFullName}</h4>
                    {brideFam?.parents && (
                      <p className="hawa-person-parents">D/o {brideFam.parents}</p>
                    )}
                  </div>
                </div>

                <div className="hawa-union-crest">
                  <div className="hawa-union-amp">&amp;</div>
                  <span className="hawa-union-meta">
                    {fmtLongDate(data.weddingDate)}
                  </span>
                </div>

                <div className="hawa-person-card groom">
                  <div className="hawa-person-avatar">
                    <RealPhoto
                      src={groomFam?.photo || '/assets/gulabi-patrika/family-groom.jpg'}
                      alt={data.groomFullName}
                    />
                  </div>
                  <div>
                    <span className="hawa-person-role">The Groom · दूल्हा</span>
                    <h4 className="hawa-person-name">{data.groomFullName}</h4>
                    {groomFam?.parents && (
                      <p className="hawa-person-parents">S/o {groomFam.parents}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 11. GOLDEN ARCH WISHING WALL + COLONNADE */}
      {wishesEnabled && (
        <section className="pg7">
          <div className="p7-head rv">
            <HangingLantern className="p7-spandrel-lamp l" />
            <HangingLantern className="p7-spandrel-lamp r" />
            <p className="p7-hi" lang="hi">
              शुभकामनाएँ
            </p>
            <h2 className="p7-title">Wishing Wall</h2>
            <p className="p7-sub">
              Leave your blessings for {data.first} &amp; {data.second}
            </p>
          </div>
          <div className="p7-stage">
            <GoldenMinaret side="l" />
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
                        <span className="wc-q" aria-hidden="true">“</span>
                        <p className={isLong && !isExpanded ? 'clamped' : ''}>{w.message}</p>
                        {isLong && (
                          <button
                            type="button"
                            className="wc-more"
                            onClick={() =>
                              setExpandedWishes((prev) => ({ ...prev, [w.id]: !isExpanded }))
                            }
                          >
                            {isExpanded ? 'Show less' : 'See more'}
                          </button>
                        )}
                        <b>— {w.guest_name}</b>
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
              <div className="wf-wrap">
                <div className="wf-palace" aria-hidden="true">
                  <RealPhoto
                    src={data.artwork.palace_skyline || '/assets/gulabi-patrika/palace-skyline.jpg'}
                    alt=""
                    fallbackSrc="/assets/gulabi-patrika/palace-skyline.jpg"
                  />
                </div>
                <form className="wf" onSubmit={handleWishSubmit}>
                  <p className="wf-h">Write your wish</p>
                  <label>
                    <span>Your name</span>
                    <input
                      required
                      maxLength={40}
                      placeholder="e.g. Aarav Kapoor"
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
                  <button type="submit" className="wf-btn" aria-label="Send Blessing">
                    <svg viewBox="0 0 110 96" aria-hidden="true">
                      <defs>
                        <linearGradient id="gpHeartBtn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#c92547" />
                          <stop offset="100%" stopColor="#6b1022" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M55 88 C22 68 6 48 6 28 C6 13 18 4 32 4 C42 4 50 10 55 18 C60 10 68 4 78 4 C92 4 104 13 104 28 C104 48 88 68 55 88 Z"
                        fill="url(#gpHeartBtn)"
                        stroke="#f2c96e"
                        strokeWidth="3"
                      />
                    </svg>
                    <span>SEND</span>
                  </button>
                  <p className="wf-msg" role="status">
                    {wishStatus}
                  </p>
                </form>
              </div>
            </div>
            <GoldenMinaret side="r" />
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

          <LotusDivider className="p8-orn" />

          <div className="rv">
            <p className="p8-hi" lang="hi">
              विवाह स्थल
            </p>
            <h2 className="p8-h">THE VENUE</h2>
            <p className="p8-venue-name">{data.venue}</p>
            <p className="p8-venue-city">{data.city}</p>
            <p className="p8-venue-dt">
              {fmtLongDate(data.weddingDate)} · {data.weddingTime}
            </p>
            <div className="gn-btns" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="gp-btn"
                onClick={() => setLocationModalOpen(true)}
              >
                VIEW MAP &amp; CEREMONY VENUES
              </button>
              <a className="gp-btn alt" href={data.mapUrl} target="_blank" rel="noopener noreferrer">
                OPEN IN GOOGLE MAPS
              </a>
            </div>
          </div>

          <LotusDivider className="p8-orn" />

          <div className="rv">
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
              <button type="button" className="gp-btn alt" onClick={shareInvitation}>
                {inviteShared ? 'LINK COPIED ✓' : 'SHARE INVITATION'}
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

          <LotusDivider className="p8-orn" />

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

      {locationModalOpen && (
        <div
          className="gp-rsvp"
          onClick={(e) => e.target === e.currentTarget && setLocationModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Wedding Venue & Location"
        >
          <div className="gp-rsvp-card gp-loc-card">
            <button
              type="button"
              className="gp-rsvp-x"
              onClick={() => setLocationModalOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
            <p className="p6-k">V E N U E · L O C A T I O N</p>
            <h2 style={{ margin: '0 0 2px' }}>{data.venue}</h2>
            <p style={{ margin: '0 0 12px', fontSize: 15, color: 'var(--muted)' }}>
              {data.city} · {fmtLongDate(data.weddingDate)} · {data.weddingTime}
            </p>
            <div className="gp-loc-map">
              <iframe
                title={`${data.venue} Map`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  `${data.venue}, ${data.city}`
                )}&z=14&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="gn-btns" style={{ marginTop: 12, marginBottom: 10 }}>
              <button type="button" className="gp-btn alt" onClick={copyVenueAddress}>
                {addressCopied ? 'Address Copied ✓' : 'Copy Address'}
              </button>
              <a className="gp-btn" href={data.mapUrl} target="_blank" rel="noopener noreferrer">
                Open in Google Maps ↗
              </a>
            </div>
            {data.events.length > 0 && (
              <div className="gp-loc-list">
                <p className="gp-loc-sub">CEREMONY VENUES</p>
                {data.events.map((ev) => (
                  <div key={ev.id} className="gp-loc-item">
                    <div>
                      <strong>{ev.name}</strong>
                      <span>
                        {fmtLongDate(ev.event_date)} · {ev.time} · {ev.venue}
                      </span>
                    </div>
                    <a
                      href={ev.map_link || data.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Map ↗
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {data.music.enabled && (
        <>
          {data.music.musicUrl && (
            <audio
              ref={audioRef}
              src={data.music.musicUrl}
              loop
              preload="auto"
              onLoadedMetadata={() => {
                if (audioRef.current && data.music.startTime > 0 && !startAppliedRef.current) {
                  try {
                    audioRef.current.currentTime = data.music.startTime;
                    startAppliedRef.current = true;
                  } catch {
                    // Ignore seek errors
                  }
                }
              }}
              onPlay={() => {
                stopAmbientChime();
                setPlaying(true);
              }}
              onPause={() => {
                if (!chimeRef.current) setPlaying(false);
              }}
              onEnded={() => {
                if (!chimeRef.current) setPlaying(false);
              }}
              onError={() => {
                if (playing) startAmbientChime();
              }}
            />
          )}
          <button
            type="button"
            className={`gp-music${playing ? ' on' : ''}${opDone ? '' : ' wait'}`}
            onClick={toggleMusic}
            aria-label={playing ? 'Pause the music' : 'Play background music'}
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
