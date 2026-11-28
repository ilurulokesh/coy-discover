// Generates a placeholder portrait as SVG so the app works fully offline.
function hash(str) {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export async function GET(_req, { params }) {
  const id = String(params.id).slice(0, 16).replace(/[^a-z0-9]/gi, '');
  const h = hash(id);
  const hue = h % 360;
  const hue2 = (hue + 40 + (h % 50)) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 70% 62%)"/>
      <stop offset="1" stop-color="hsl(${hue2} 65% 42%)"/>
    </linearGradient>
  </defs>
  <rect width="400" height="560" fill="url(#g)"/>
  <circle cx="${90 + (h % 220)}" cy="${80 + (h % 90)}" r="${90 + (h % 40)}" fill="#fff" opacity=".10"/>
  <circle cx="200" cy="215" r="72" fill="#fff" opacity=".55"/>
  <path d="M60 560c0-110 62-170 140-170s140 60 140 170z" fill="#fff" opacity=".55"/>
</svg>`;
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
