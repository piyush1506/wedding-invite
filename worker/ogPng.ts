export interface OgCardParams {
  bride: string;
  groom: string;
  date?: string;
  venue?: string;
  guest?: string;
}

// Compact crisp 5x7 uppercase + punctuation pixel font for zero-dependency Cloudflare Worker PNG generation
const FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
};

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) chunk[4 + i] = type.charCodeAt(i);
  chunk.set(data, 8);
  const crcInput = chunk.subarray(4, 8 + data.length);
  view.setUint32(8 + data.length, crc32(crcInput), false);
  return chunk;
}

async function encodeRgbaPng(width: number, height: number, rgba: Uint8Array): Promise<Uint8Array> {
  const stride = width * 4 + 1;
  const raw = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * stride + 1);
  }

  const cs = new CompressionStream('deflate');
  const writer = cs.writable.getWriter();
  await writer.write(raw);
  await writer.close();
  const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());

  const ihdr = new Uint8Array(13);
  const iv = new DataView(ihdr.buffer);
  iv.setUint32(0, width, false);
  iv.setUint32(4, height, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const c1 = pngChunk('IHDR', ihdr);
  const c2 = pngChunk('IDAT', compressed);
  const c3 = pngChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
  let off = 0;
  for (const part of [sig, c1, c2, c3]) {
    out.set(part, off);
    off += part.length;
  }
  return out;
}

function fillRect(
  rgba: Uint8Array,
  w: number,
  h: number,
  x: number,
  y: number,
  rw: number,
  rh: number,
  r: number,
  g: number,
  b: number,
  a = 255
) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(w, Math.floor(x + rw));
  const y1 = Math.min(h, Math.floor(y + rh));
  const af = a / 255;
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = (py * w + px) * 4;
      if (a >= 255) {
        rgba[i] = r;
        rgba[i + 1] = g;
        rgba[i + 2] = b;
        rgba[i + 3] = 255;
      } else {
        rgba[i] = Math.round(rgba[i] * (1 - af) + r * af);
        rgba[i + 1] = Math.round(rgba[i + 1] * (1 - af) + g * af);
        rgba[i + 2] = Math.round(rgba[i + 2] * (1 - af) + b * af);
        rgba[i + 3] = 255;
      }
    }
  }
}

function strokeRect(
  rgba: Uint8Array,
  w: number,
  h: number,
  x: number,
  y: number,
  rw: number,
  rh: number,
  t: number,
  r: number,
  g: number,
  b: number,
  a = 255
) {
  fillRect(rgba, w, h, x, y, rw, t, r, g, b, a);
  fillRect(rgba, w, h, x, y + rh - t, rw, t, r, g, b, a);
  fillRect(rgba, w, h, x, y, t, rh, r, g, b, a);
  fillRect(rgba, w, h, x + rw - t, y, t, rh, r, g, b, a);
}

function drawTextCentered(
  rgba: Uint8Array,
  w: number,
  h: number,
  rawText: string,
  cy: number,
  scale: number,
  r: number,
  g: number,
  b: number,
  shadow = false
) {
  const text = rawText.toUpperCase().replace(/[^A-Z0-9&.,:'|\- ]/g, ' ');
  if (!text.trim()) return;
  const step = 6 * scale;
  const totalW = text.length * step - scale;
  let sx = Math.round((w - totalW) / 2);
  const sy = Math.round(cy - (7 * scale) / 2);

  for (const ch of text) {
    const glyph = FONT_5X7[ch] || FONT_5X7[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col] === '1') {
          if (shadow) {
            fillRect(
              rgba,
              w,
              h,
              sx + col * scale + Math.max(2, Math.round(scale * 0.4)),
              sy + row * scale + Math.max(2, Math.round(scale * 0.4)),
              scale,
              scale,
              34,
              6,
              14,
              190
            );
          }
          fillRect(rgba, w, h, sx + col * scale, sy + row * scale, scale, scale, r, g, b, 255);
        }
      }
    }
    sx += step;
  }
}

export async function renderOgPng(params: OgCardParams): Promise<Uint8Array> {
  const W = 1200;
  const H = 630;
  const rgba = new Uint8Array(W * H * 4);

  // Rich royal maroon & sandstone gold radial-style backdrop
  for (let y = 0; y < H; y++) {
    const ty = y / H;
    const dy = (y - H * 0.42) / (H * 0.65);
    for (let x = 0; x < W; x++) {
      const dx = (x - W * 0.5) / (W * 0.55);
      const glow = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
      const r = Math.min(255, Math.round(74 + ty * 44 + glow * 65));
      const g = Math.min(255, Math.round(12 + ty * 14 + glow * 28));
      const b = Math.min(255, Math.round(24 + ty * 20 + glow * 16));
      const i = (y * W + x) * 4;
      rgba[i] = r;
      rgba[i + 1] = g;
      rgba[i + 2] = b;
      rgba[i + 3] = 255;
    }
  }

  // Ornamental architectural arch silhouette band at lower edge
  fillRect(rgba, W, H, 40, H - 110, W - 80, 70, 56, 10, 18, 120);

  // Double gold borders + corner motifs
  strokeRect(rgba, W, H, 26, 26, W - 52, H - 52, 4, 229, 185, 92, 240);
  strokeRect(rgba, W, H, 40, 40, W - 80, H - 80, 2, 229, 185, 92, 145);
  fillRect(rgba, W, H, 22, 22, 16, 16, 229, 185, 92, 255);
  fillRect(rgba, W, H, W - 38, 22, 16, 16, 229, 185, 92, 255);
  fillRect(rgba, W, H, 22, H - 38, 16, 16, 229, 185, 92, 255);
  fillRect(rgba, W, H, W - 38, H - 38, 16, 16, 229, 185, 92, 255);

  const bride = (params.bride || 'Ananya').trim();
  const groom = (params.groom || 'Kabir').trim();
  const coupleLine = `${bride} & ${groom}`;

  // Top badge
  drawTextCentered(rgba, W, H, 'SHUBH VIVAH  |  ROYAL WEDDING INVITATION', 102, 3, 229, 185, 92, true);
  fillRect(rgba, W, H, 410, 134, 380, 2, 229, 185, 92, 160);

  // Scale Dulha & Dulhan names cleanly so long names still fit within 1040px
  let nameScale = 12;
  while (nameScale > 6 && coupleLine.length * 6 * nameScale > 1040) {
    nameScale--;
  }
  drawTextCentered(rgba, W, H, coupleLine, 248, nameScale, 255, 246, 224, true);

  drawTextCentered(rgba, W, H, 'ARE GETTING MARRIED', 344, 4, 247, 220, 155, true);

  const metaParts = [params.date, params.venue].filter((s) => s && s.trim());
  const metaText = metaParts.length ? metaParts.join('  |  ') : 'JAIPUR ROYAL CELEBRATIONS';
  let metaScale = 3;
  if (metaText.length * 6 * metaScale > 1040) metaScale = 2;
  drawTextCentered(rgba, W, H, metaText, 410, metaScale, 255, 242, 210, false);

  if (params.guest && params.guest.trim()) {
    const guestLabel = `PERSONAL INVITE: ${params.guest.trim()}`;
    const pillW = Math.min(920, Math.max(420, guestLabel.length * 18 + 64));
    fillRect(rgba, W, H, (W - pillW) / 2, 456, pillW, 50, 118, 18, 38, 220);
    strokeRect(rgba, W, H, (W - pillW) / 2, 456, pillW, 50, 2, 229, 185, 92, 200);
    let gScale = 3;
    if (guestLabel.length * 6 * gScale > pillW - 36) gScale = 2;
    drawTextCentered(rgba, W, H, guestLabel, 481, gScale, 255, 246, 224, false);
  }

  drawTextCentered(rgba, W, H, 'GULABI PATRIKA  |  TAP TO OPEN INVITATION', 554, 3, 229, 185, 92, false);

  return encodeRgbaPng(W, H, rgba);
}
