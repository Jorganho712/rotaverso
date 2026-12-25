// Texturas e ícones desenhados por código: um desenho-base, seis acabamentos.
const G = {
  siren: 'M5 18h14v3H5zM7 17v-5a5 5 0 0 1 10 0v5zM11 2h2v3.5h-2zM3.2 5.6l1.5-1.5 2.2 2.2-1.5 1.5zM19.3 4.1l1.5 1.5-2.2 2.2-1.5-1.5z',
  crash: 'M12 1l2.6 5.2L20 4l-1.6 5.4L23 12l-4.6 2.6L20 20l-5.4-2.2L12 23l-2.6-5.2L4 20l1.6-5.4L1 12l4.6-2.6L4 4l5.4 2.2zM11 7.5h2v6h-2zM11 14.7h2v2h-2z',
  traffic: 'M8 1h8a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zM12 3a2.2 2.2 0 1 0 .01 0zM12 9.8a2.2 2.2 0 1 0 .01 0zM12 16.6a2.2 2.2 0 1 0 .01 0z',
  hazard: 'M12 2L23 21H1zM10.8 9h2.4v6h-2.4zM10.8 16.4h2.4v2.2h-2.4z',
  camera: 'M2 6h5l2-3h6l2 3h5v14H2zM12 8.3a4.5 4.5 0 1 0 .01 0zM12 10.6a2.2 2.2 0 1 1-.01 0z',
  cone: 'M10 2h4l1.4 5H8.6zM8 9h8l1.4 5H6.6zM6 16h12l.7 3H21v3H3v-3h2.3z',
  closed: 'M12 1.5a10.5 10.5 0 1 0 .01 0zM5 10h14v4H5z',
  fuel: 'M3 2h11v20H3zM5.5 4.5v5h6v-5zM15.5 6.5L17 5l4 4v9a3 3 0 0 1-6 0v-4h2v4a1 1 0 0 0 2 0v-8z',
  food: 'M5 2h1.5v6H8V2h1.5v7a3 3 0 0 1-1.5 2.7V22H6V11.7A3 3 0 0 1 3.5 9V2zM15 2c3.5 1 5 4 5 8v3h-2.6v9H15z',
  hospital: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  parking: 'M6 2h7a6 6 0 0 1 0 12h-3v8H6zM10 6v4h3a2 2 0 0 0 0-4z',
  shop: 'M4 8h16l1.5 14h-19zM7.5 8a4.5 4.5 0 0 1 9 0h-2a2.5 2.5 0 0 0-5 0z',
  school: 'M12 3l11.5 5L12 13 .5 8zM5 11.5l7 3 7-3V17c-3 3-11 3-14 0z',
  hotel: 'M2 5h2.4v8H22v7h-2.4v-3H4.4v3H2zM6 8h5v4H6zM12 8h7a3 3 0 0 1 3 4H12z',
  star: 'M12 1l3.2 7.2 7.8.8-5.9 5.2 1.7 7.8L12 18l-6.8 4 1.7-7.8L1 9l7.8-.8z',
  home: 'M12 2L1 12h3v10h6v-6h4v6h6V12h3z', work: 'M8 6V3h8v3h6v14H2V6zM10 6h4V4.8h-4z',
  search: 'M10 2a8 8 0 1 0 4.8 14.4l5.3 5.3 2-2-5.3-5.3A8 8 0 0 0 10 2zM10 5a5 5 0 1 1-.01 0z',
  car: 'M4.6 10.2L7 5h10l2.4 5.2L21 12v7h-2.6v2H15v-2H9v2H5.6v-2H3v-7zM8.6 7l-1.3 3h9.4l-1.3-3zM5.5 13h3.2v2.2H5.5zM15.3 13h3.2v2.2h-3.2z',
  world: 'M12 1l10 5.5v11L12 23 2 17.5v-11zM12 4L6.3 7.2l5.7 3 5.7-3zM4.5 9.6v6.6l6.2 3.4v-6.7zM19.5 9.6l-6.2 3.3v6.7l6.2-3.4z',
  gear: 'M10 1h4l.6 3 2.4 1 2.6-1.7 2.8 2.8L20.7 8.700l1 2.300 2.300 0v4l-3 .6-1 2.400 1.700 2.600-2.800 2.800-2.600-1.700-2.400 1-.6 3h-4l-.6-3-2.400-1-2.600 1.700-2.800-2.800 1.700-2.600-1-2.400-3-.6v-4l3-.6 1-2.400L1.600 6.100l2.800-2.800L7 5l2.400-1zM12 8a4 4 0 1 0 .01 0z',
  locate: 'M12 2l8.500 20L12 17l-8.500 5z', close: 'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z', flag: 'M4 1h2.500v22H4zM8 2h14l-4.500 5.500L22 13H8z',
  straight: 'M12 2l7 8.500h-5V22h-4V10.500H5z', right: 'M14 2l8 7.500-8 7.500v-5.500H9V22H5V7.500h9z', slight: 'M21 3v11l-3.800-3.800L12 15.500V22H8v-8.200l6.400-6.400L10 3z',
  sharp: 'M5 22V4h4l7.500 9 4-3.500V21H9.500l4-3.500L9 12v10z', uturn: 'M4 22V9a6.500 6.500 0 0 1 13 0v4h4.500L15 20.500 8.500 13H13V9a2.500 2.500 0 0 0-5 0v13z',
  round: 'M12 .5l5 5.500h-3.300v2.800a7 7 0 1 1-3.400 0V6H7zM12 12.300a3.200 3.200 0 1 0 .01 0z'
};
const MIRROR = { left: 'right', slightL: 'slight', sharpL: 'sharp' };
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const shade = (hex, k) => { // k>0 clareia, k<0 escurece
  const n = parseInt(hex.slice(1, 7), 16), t = k > 0 ? 255 : 0, a = Math.abs(k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join('');
};
export const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);

function glyph(x, name, cx, cy, size, fill, stroke, lw) {
  x.save(); x.translate(cx, cy); x.scale(size / 24, size / 24);
  if (MIRROR[name]) { x.scale(-1, 1); name = MIRROR[name]; }
  x.translate(-12, -12); const p = new Path2D(G[name] || G.star);
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw * 24 / size; x.lineJoin = 'round'; x.stroke(p); }
  if (fill) { x.fillStyle = fill; x.fill(p, 'evenodd'); }
  x.restore();
}
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

// Só o desenho (botões e setas)
export function glyphCanvas(name, art, color, s = 96) {
  if (art === 'pixel') {
    const a = cv(22), x = a.getContext('2d'); glyph(x, name, 11, 11, 21, color);
    const d = x.getImageData(0, 0, 22, 22); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0);
    const c = cv(s), y = c.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(a, 0, 0, s, s); return c;
  }
  const c = cv(s), x = c.getContext('2d');
  if (art === 'neon' || art === 'cyber') { x.shadowColor = color; x.shadowBlur = s * .08; }
  if (art === 'comic') { x.translate(s / 2, s / 2); x.transform(1, 0, -.08, 1, 0, 0); x.translate(-s / 2, -s / 2); }
  const soft = art === 'toy' || art === 'candy';
  glyph(x, name, s / 2, s / 2, s * .8, color, soft ? color : null, s * .06); return c;
}
// Emblema completo (alertas, pontos do mapa)
export function badge(name, art, color, s = 96) {
  if (art === 'pixel') {
    const n = 24, a = cv(n), x = a.getContext('2d');
    x.fillStyle = '#17191c'; x.fillRect(0, 0, n, n); x.fillStyle = color; x.fillRect(1, 1, n - 2, n - 2);
    x.fillStyle = shade(color, .4); x.fillRect(1, 1, n - 2, 2); x.fillRect(1, 1, 2, n - 2);
    x.fillStyle = shade(color, -.4); x.fillRect(1, n - 3, n - 2, 2); x.fillRect(n - 3, 1, 2, n - 2);
    x.drawImage(glyphCanvas(name, 'pixel', '#ffffff', 22), 4, 4, 16, 16);
    const c = cv(s), y = c.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(a, 0, 0, s, s); return c;
  }
  const c = cv(s), x = c.getContext('2d'), m = s / 2, u = s / 96;
  if (art === 'toy') {
    x.fillStyle = shade(color, -.35); rr(x, 6 * u, 14 * u, 84 * u, 78 * u, 14 * u); x.fill();
    for (const px of [26, 70]) { x.fillStyle = shade(color, -.12); rr(x, (px - 13) * u, 2 * u, 26 * u, 14 * u, 5 * u); x.fill(); x.fillStyle = shade(color, .3); rr(x, (px - 13) * u, 2 * u, 26 * u, 6 * u, 4 * u); x.fill(); }
    x.fillStyle = color; rr(x, 6 * u, 10 * u, 84 * u, 74 * u, 14 * u); x.fill(); x.fillStyle = '#ffffff45'; rr(x, 12 * u, 14 * u, 72 * u, 9 * u, 5 * u); x.fill();
    glyph(x, name, m, m + 3 * u, 50 * u, shade(color, -.4)); glyph(x, name, m, m, 50 * u, '#fff');
  } else if (art === 'neon') {
    x.fillStyle = '#241036'; x.beginPath(); x.arc(m, m, 39 * u, 0, 7); x.fill(); x.shadowColor = color; x.shadowBlur = 14 * u; x.strokeStyle = shade(color, .35); x.lineWidth = 5 * u; x.stroke(); x.stroke();
    x.shadowBlur = 10 * u; glyph(x, name, m, m, 44 * u, '#fff');
  } else if (art === 'comic') {
    x.translate(m, m); x.rotate(-.09); x.translate(-m, -m); x.fillStyle = '#101a45'; x.beginPath(); x.moveTo(10 * u, 14 * u); x.lineTo(90 * u, 6 * u); x.lineTo(86 * u, 88 * u); x.lineTo(6 * u, 84 * u); x.fill();
    x.fillStyle = color; x.beginPath(); x.moveTo(16 * u, 20 * u); x.lineTo(83 * u, 13 * u); x.lineTo(80 * u, 80 * u); x.lineTo(13 * u, 77 * u); x.fill(); x.save(); x.clip();
    x.fillStyle = '#ffffff40'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6 - i; j++) { x.beginPath(); x.arc((20 + i * 10) * u, (22 + j * 10) * u, (4 - i * .55) * u, 0, 7); x.fill(); } x.restore();
    glyph(x, name, m, m, 50 * u, '#fff', '#101a45', 9 * u);
  } else if (art === 'candy') {
    x.fillStyle = '#fff'; x.beginPath(); x.arc(m, m, 44 * u, 0, 7); x.fill();
    for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? '#fff' : color; x.lineWidth = 8 * u; x.beginPath(); x.arc(m, m, 39 * u, i * Math.PI / 6, (i + 1) * Math.PI / 6); x.stroke(); }
    const g = x.createRadialGradient(m - 10 * u, m - 14 * u, 2, m, m, 36 * u); g.addColorStop(0, shade(color, .45)); g.addColorStop(1, color); x.fillStyle = g; x.beginPath(); x.arc(m, m, 33 * u, 0, 7); x.fill();
    glyph(x, name, m, m, 40 * u, '#fff', '#fff', 2 * u);
  } else {
    x.beginPath(); [[24, 5], [91, 5], [91, 70], [72, 91], [5, 91], [5, 24]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * u, b * u)); x.closePath(); x.fillStyle = '#060b15ee'; x.fill(); x.save(); x.clip();
    x.fillStyle = color + '40'; for (let i = 0; i < 96; i += 6) x.fillRect(0, i * u, s, 2 * u); x.restore(); x.shadowColor = color; x.shadowBlur = 9 * u; x.strokeStyle = shade(color, .3); x.lineWidth = 4 * u; x.stroke();
    glyph(x, name, m, m, 48 * u, shade(color, .75));
  }
  return c;
}

// Texturas repetíveis do mapa
export function texture(t, kind) {
  const P = t.map, art = t.art, S = 64, c = cv(S), x = c.getContext('2d'), r = rng(kind.length * 977 + kind.charCodeAt(0) * 31 + kind.charCodeAt(kind.length - 1));
  const base = { land: P.land, grass: P.grass, wood: P.wood, water: P.water, sand: P.sand }[kind], alt = { land: P.land2, wood: P.wood2, water: P.water2 }[kind] || shade(base || '#888888', -.12);
  if (kind === 'route') {
    x.fillStyle = P.route; x.fillRect(0, 0, S, S); x.fillStyle = P.route2;
    if (art === 'pixel') { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = shade(P.route, (r() - .5) * .3); x.fillRect(i * 8, j * 8, 8, 8); } x.fillStyle = P.route2; x.fillRect(16, 24, 32, 16); }
    else if (art === 'toy') { x.beginPath(); x.arc(32, 34, 17, 0, 7); x.fillStyle = shade(P.route, -.25); x.fill(); x.beginPath(); x.arc(32, 30, 17, 0, 7); x.fillStyle = shade(P.route, .3); x.fill(); }
    else if (art === 'cyber') { x.fillRect(0, 28, 38, 8); x.fillStyle = '#0a0f18'; x.fillRect(44, 0, 6, 64); }
    else { x.beginPath(); x.moveTo(14, 8); x.lineTo(34, 8); x.lineTo(54, 32); x.lineTo(34, 56); x.lineTo(14, 56); x.lineTo(34, 32); x.fill(); }
    return c;
  }
  if (kind[0] === 'b') {
    const b = P.b[+kind[1]], lit = () => r() > .45 ? P.win : P.winOff; x.fillStyle = b; x.fillRect(0, 0, S, S);
    if (art === 'pixel') { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = shade(b, (r() - .5) * .16 - (j % 4 === 3 ? .16 : 0)); x.fillRect(i * 4, j * 4, 4, 4); } x.fillStyle = P.winOff; x.fillRect(16, 12, 32, 32); x.fillStyle = P.win; x.fillRect(20, 16, 24, 24); x.fillStyle = P.winOff; x.fillRect(30, 16, 4, 24); x.fillStyle = '#ffffff'; x.fillRect(20, 16, 6, 6); }
    else if (art === 'toy') { for (let j = 0; j < 4; j++) { x.fillStyle = shade(b, -.22); x.fillRect(0, j * 16 + 14, S, 2); x.fillRect(j % 2 ? 0 : 32, j * 16, 2, 16); x.fillStyle = shade(b, .25); x.fillRect(0, j * 16, S, 2); } x.fillStyle = P.winOff; x.fillRect(18, 16, 28, 30); x.fillStyle = P.water2; x.fillRect(22, 20, 20, 22); }
    else if (art === 'neon') { x.fillStyle = shade(b, .35); x.fillRect(0, 0, S, 4); x.fillStyle = shade(b, -.15); x.fillRect(0, 60, S, 4); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = lit(); rr(x, i * 32 + 6, j * 28 + 9, 20, 15, 4); x.fill(); } }
    else if (art === 'comic') { x.fillStyle = shade(b, -.12); x.beginPath(); x.moveTo(0, 64); x.lineTo(64, 0); x.lineTo(64, 64); x.fill(); x.lineWidth = 4; x.strokeStyle = '#2b2f5c'; x.fillStyle = P.win; x.beginPath(); x.moveTo(17, 18); x.lineTo(47, 14); x.lineTo(46, 46); x.lineTo(18, 48); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(32, 16); x.lineTo(32, 47); x.stroke(); }
    else if (art === 'candy') { x.fillStyle = shade(b, .4); for (let i = 0; i < 2; i++) x.fillRect(i * 32, 0, 16, S); x.fillStyle = P.winOff; x.beginPath(); x.arc(32, 32, 15, 0, 7); x.fill(); x.fillStyle = P.win; x.beginPath(); x.arc(32, 32, 10, 0, 7); x.fill(); }
    else { x.fillStyle = shade(b, .12); for (let j = 0; j < 4; j++) x.fillRect(0, j * 16, S, 1); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = r(); x.fillStyle = q > .84 ? P.win : q > .76 ? '#ff3c96' : P.winOff; x.fillRect(i * 11 + 2, j * 16 + 5, 7, 6); } }
    return c;
  }
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  const tuft = (n, f) => { for (let i = 0; i < n; i++) f(6 + r() * 52, 6 + r() * 52); };
  if (art === 'pixel') { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const q = r(); x.fillStyle = q > .72 ? alt : shade(base, (q - .4) * .16); x.fillRect(i * 4, j * 4, 4, 4); } if (kind === 'water') { x.fillStyle = shade(alt, .25); x.fillRect(8, 16, 20, 4); x.fillRect(36, 44, 16, 4); } }
  else if (art === 'toy') { for (const [a, b] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { x.fillStyle = shade(base, -.13); x.beginPath(); x.arc(a + 1.500, b + 2.500, 9.500, 0, 7); x.fill(); x.fillStyle = shade(base, .16); x.beginPath(); x.arc(a, b, 9.500, 0, 7); x.fill(); x.fillStyle = base; x.beginPath(); x.arc(a + .500, b + 1, 8.200, 0, 7); x.fill(); } }
  else if (art === 'cyber') { x.strokeStyle = alt; x.lineWidth = kind === 'land' ? 1.500 : 2; x.strokeRect(0, 0, S, S); if (kind === 'water') for (let j = 8; j < 64; j += 16) { x.beginPath(); x.moveTo(8, j); x.lineTo(40, j); x.stroke(); } if (kind === 'wood') { x.beginPath(); x.moveTo(32, 12); x.lineTo(50, 46); x.lineTo(14, 46); x.closePath(); x.stroke(); } }
  else if (kind === 'water') { x.strokeStyle = alt; x.lineWidth = art === 'comic' ? 4 : 3; x.lineCap = 'round'; x.globalAlpha = .7; for (const [a, b, w] of [[6, 14, 24], [36, 32, 20], [12, 50, 18]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + w / 4, b - 6, a + w / 2, b); x.quadraticCurveTo(a + w * .75, b + 6, a + w, b); x.stroke(); } }
  else if (kind === 'wood') tuft(6, (a, b) => { x.fillStyle = alt; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.fillStyle = shade(base, .15); x.beginPath(); x.arc(a - 2, b - 2, 4, 0, 7); x.fill(); });
  else if (art === 'candy') { x.fillStyle = kind === 'grass' ? shade(base, .22) : alt; if (kind === 'grass') { x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); } else tuft(5, (a, b) => { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); }); }
  else if (art === 'comic') { x.strokeStyle = alt; x.lineWidth = 3; x.lineCap = 'round'; tuft(4, (a, b) => { x.beginPath(); x.moveTo(a - 4, b - 5); x.lineTo(a, b); x.lineTo(a + 5, b - 6); x.stroke(); }); }
  else { x.fillStyle = alt; tuft(9, (a, b) => x.fillRect(a, b, 3, 3)); }
  return c;
}
const urls = new Map();
export const url = (kind, name, art, color, s) => { const k = [kind, name, art, color, s].join(); if (!urls.has(k)) urls.set(k, (kind === 'g' ? glyphCanvas : badge)(name, art, color, s).toDataURL()); return urls.get(k); };
