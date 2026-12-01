import { renderOgPng } from './ogPng';

interface AssetsFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsFetcher;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

interface ResolvedMeta {
  bride: string;
  groom: string;
  date: string;
  venue: string;
  guest: string;
  eventCode: string;
}

function formatReadableDate(iso?: string): string {
  if (!iso) return '15 Nov 2026';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function resolveInviteMeta(url: URL, env: Env): Promise<ResolvedMeta> {
  const parts = url.pathname.split('/').filter(Boolean);
  let eventCode = 'XUMR1';
  let guestCode = '';

  if ((parts[0] === 'invite' || parts[0] === 'invitation') && parts[1]) {
    eventCode = parts[1].toUpperCase();
    guestCode = (parts[2] || '').toUpperCase();
  } else if (parts[0] === 'panel' && parts[1]) {
    eventCode = parts[1].toUpperCase();
  }

  let bride = url.searchParams.get('b') || '';
  let groom = url.searchParams.get('g') || '';
  const coupleParam = url.searchParams.get('couple') || '';
  if (coupleParam && (!bride || !groom)) {
    const split = coupleParam.split(/\s*[&+]\s*/);
    if (split.length >= 2) {
      bride = split[0].trim();
      groom = split[1].trim();
    }
  }

  let date = url.searchParams.get('d') || '';
  let venue = url.searchParams.get('v') || '';
  let guest = url.searchParams.get('guest') || '';

  const supaUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const supaKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (supaUrl && supaKey && (!bride || !groom || guestCode)) {
    try {
      const headers = { apikey: supaKey, Authorization: `Bearer ${supaKey}` };
      const evRes = await fetch(
        `${supaUrl}/rest/v1/events?custom_event_id=eq.${encodeURIComponent(eventCode)}&select=id,details&limit=1`,
        { headers }
      );
      if (evRes.ok) {
        const rows = (await evRes.json()) as Array<{
          id: string;
          details?: {
            bride_name?: string;
            groom_name?: string;
            wedding_date?: string;
            venue_name?: string;
            venue_city?: string;
          };
        }>;
        const ev = rows[0];
        if (ev?.details) {
          bride = bride || ev.details.bride_name || 'Ananya';
          groom = groom || ev.details.groom_name || 'Kabir';
          date = date || formatReadableDate(ev.details.wedding_date);
          venue =
            venue ||
            [ev.details.venue_name, ev.details.venue_city].filter(Boolean).join(', ') ||
            'Kasturi Bagh, Jaipur';
          if (guestCode && !guest) {
            const gRes = await fetch(
              `${supaUrl}/rest/v1/guests?event_id=eq.${encodeURIComponent(ev.id)}&custom_guest_id=eq.${encodeURIComponent(guestCode)}&select=name&limit=1`,
              { headers }
            );
            if (gRes.ok) {
              const gRows = (await gRes.json()) as Array<{ name?: string }>;
              if (gRows[0]?.name) guest = gRows[0].name;
            }
          }
        }
      }
    } catch {
      // Fall back to query/default metadata cleanly
    }
  }

  return {
    bride: bride || 'Ananya',
    groom: groom || 'Kabir',
    date: date || '15 Nov 2026',
    venue: venue || 'Kasturi Bagh, Jaipur',
    guest,
    eventCode,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/og.png') {
      const meta = await resolveInviteMeta(url, env);
      const png = await renderOgPng(meta);
      return new Response(png, {
        status: 200,
        headers: {
          'content-type': 'image/png',
          'cache-control': 'public, max-age=3600',
        },
      });
    }

    let assetResponse = await env.ASSETS.fetch(request);
    let ct = assetResponse.headers.get('content-type') || '';
    if (!ct.includes('text/html')) {
      if (assetResponse.status === 404) {
        assetResponse = await env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
        ct = assetResponse.headers.get('content-type') || '';
      }
      if (!ct.includes('text/html')) {
        return assetResponse;
      }
    }

    const meta = await resolveInviteMeta(url, env);
    const couple = `${meta.bride} & ${meta.groom}`;
    const title = meta.guest
      ? `${couple}'s Wedding — Invitation for ${meta.guest}`
      : `${couple} | Royal Wedding Invitation · Gulabi Patrika`;
    const description = `With the blessings of our elders, you are warmly invited to celebrate the wedding of ${couple} on ${meta.date} at ${meta.venue}.`;

    const ogImageUrl = new URL('/og.png', url.origin);
    ogImageUrl.searchParams.set('b', meta.bride);
    ogImageUrl.searchParams.set('g', meta.groom);
    ogImageUrl.searchParams.set('d', meta.date);
    ogImageUrl.searchParams.set('v', meta.venue);
    if (meta.guest) ogImageUrl.searchParams.set('guest', meta.guest);

    const ogImg = ogImageUrl.toString();

    return new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(title);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', title);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', description);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', ogImg);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', url.toString());
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', title);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', description);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', ogImg);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', description);
        },
      })
      .transform(assetResponse);
  },
};
