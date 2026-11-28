export function loadPackFonts(fonts?: string[]): void {
  if (!fonts || fonts.length === 0 || typeof document === 'undefined') return;
  const families = fonts.map((f) => f.replace(/\s+/g, '+'));
  const id = `pack-fonts-${families.join('-').replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (document.getElementById(id)) return;

  if (!document.getElementById('preconnect-google-fonts')) {
    const pre1 = document.createElement('link');
    pre1.id = 'preconnect-google-fonts';
    pre1.rel = 'preconnect';
    pre1.href = 'https://fonts.googleapis.com';
    document.head.appendChild(pre1);

    const pre2 = document.createElement('link');
    pre2.rel = 'preconnect';
    pre2.href = 'https://fonts.gstatic.com';
    pre2.crossOrigin = 'anonymous';
    document.head.appendChild(pre2);
  }

  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  const query = families
    .map((f) => (f.includes(':') ? `family=${f}` : `family=${f}:wght@400;500;600;700`))
    .join('&');
  link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
  document.head.appendChild(link);
}
