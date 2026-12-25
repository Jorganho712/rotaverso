// Dados reais: busca, rotas, trânsito, radares e clima. Mais a matemática da navegação.
const R = Math.PI / 180;
export const dist = (a, b) => { const x = (b[0] - a[0]) * R * Math.cos((a[1] + b[1]) / 2 * R), y = (b[1] - a[1]) * R; return Math.hypot(x, y) * 6371008; };
export const bearing = (a, b) => (Math.atan2((b[0] - a[0]) * Math.cos((a[1] + b[1]) / 2 * R), b[1] - a[1]) / R + 360) % 360;
export const angle = (a, b) => ((b - a) % 360 + 540) % 360 - 180;
export const fmtD = m => m < 950 ? `${Math.max(0, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(m < 1e4 ? 1 : 0).replace('.', ',')} km`;
export const fmtT = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
export const sayD = m => m < 950 ? `${Math.round(m / 50) * 50 || 50} metros` : m < 1500 ? '1 quilômetro' : `${(m / 1000).toFixed(m < 5000 ? 1 : 0).replace('.', ',').replace(',0', '')} quilômetros`;
export const get = async (u, o = {}) => { const c = new AbortController(), k = setTimeout(() => c.abort(), o.ms || 15000); try { const r = await fetch(u, { ...o, signal: c.signal }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return await r.json(); } finally { clearTimeout(k); } };

const rua = n => n ? ` ${/^(rodovia|avenida|rua|alameda|estrada|travessa|praça|ponte|marginal)/i.test(n) ? 'na' : 'em'} ${n}`.replace(/^ na (viaduto|túnel)/i, ' no $1') : '';
function osrmStep(s) {
  const { type, modifier: m = '', exit } = s.maneuver, side = /left/.test(m) ? 'esquerda' : 'direita', L = /left/.test(m), n = rua(s.name);
  if (type === 'arrive') return ['flag', 'Chegada ao destino'];
  if (type === 'depart') return ['straight', 'Siga' + n];
  if (/round|rotary/.test(type)) return ['round', `Na rotatória, pegue a ${exit || 1}ª saída` + n];
  if (m === 'uturn') return ['uturn', 'Faça o retorno' + n];
  if (/slight/.test(m) || /ramp|fork|merge/.test(type)) return [m === 'straight' ? 'straight' : L ? 'slightL' : 'slight', m === 'straight' ? 'Siga em frente' + n : `Mantenha-se à ${side}` + n];
  if (/sharp/.test(m)) return [L ? 'sharpL' : 'sharp', `Curva fechada à ${side}` + n];
  if (m === 'straight' || !m) return ['straight', 'Siga em frente' + n];
  return [L ? 'left' : 'right', `Vire à ${side}` + n];
}
const pack = (line, steps, dur, src, x = {}) => { const cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + dist(line[i - 1], line[i])); return { line, cum, len: cum.at(-1), steps, dur, src, ...x }; };
async function osrm(a, b, hd) {
  const u = `https://router.project-osrm.org/route/v1/driving/${a.join()};${b.join()}?steps=true&overview=full&geometries=geojson&alternatives=2`;
  const j = hd == null ? await get(u) : await get(`${u}&bearings=${Math.round(hd) % 360},50;`, { ms: 8000 }).catch(() => get(u)); // sai no sentido em que o carro já está indo
  if (j.code !== 'Ok') throw new Error('Sem rota');
  return j.routes.map(r => { const o = pack(r.geometry.coordinates, [], r.duration, 'osrm'); let d = 0; const st = r.legs[0].steps, k = o.len / (r.distance || 1); for (const s of st) { const [icon, text] = osrmStep(s); if (s.maneuver.type !== 'depart' && !(icon === 'straight' && /new name|notification/.test(s.maneuver.type))) o.steps.push({ at: d * k, icon, text }); d += s.distance; } return o; });
}
const TT = c => /ARRIVE/.test(c) ? 'flag' : /ROUNDABOUT/.test(c) ? 'round' : /UTURN|U_TURN/.test(c) ? 'uturn' : /SHARP_LEFT/.test(c) ? 'sharpL' : /SHARP_RIGHT/.test(c) ? 'sharp' : /BEAR_LEFT|KEEP_LEFT/.test(c) ? 'slightL' : /BEAR_RIGHT|KEEP_RIGHT|EXIT/.test(c) ? 'slight' : /LEFT/.test(c) ? 'left' : /RIGHT/.test(c) ? 'right' : 'straight';
export function parseTomTom(j) {
  return j.routes.map(r => {
    const line = r.legs.flatMap(l => l.points.map(p => [p.longitude, p.latitude])), s = r.summary, o = pack(line, [], s.travelTimeInSeconds, 'tomtom', { delay: s.trafficDelayInSeconds || 0 }), k = o.len / (s.lengthInMeters || 1);
    o.steps = (r.guidance?.instructions || []).filter(i => i.maneuver !== 'DEPART' && !/FOLLOW/.test(i.maneuver)).map(i => ({ at: i.routeOffsetInMeters * k, icon: TT(i.maneuver), text: String(i.message || 'Siga').replace(/<[^>]+>/g, '') }));
    o.limits = (r.sections || []).filter(x => x.maxSpeedLimitInKmh).map(x => ({ a: o.cum[x.startPointIndex], b: o.cum[x.endPointIndex], v: Math.round(x.maxSpeedLimitInKmh) })); return o;
  });
}
const tomtom = async (a, b, key, hd) => parseTomTom(await get(`https://api.tomtom.com/routing/1/calculateRoute/${a[1]},${a[0]}:${b[1]},${b[0]}/json?key=${encodeURIComponent(key)}&traffic=true&maxAlternatives=2&instructionsType=text&language=pt-BR&sectionType=speedLimit&travelMode=car${hd == null ? '' : '&vehicleHeading=' + Math.round(hd) % 360}`));
export async function routes(a, b, key, hd) { if (key) try { return await tomtom(a, b, key, hd); } catch (e) { console.warn('TomTom falhou, usando rota sem trânsito', e.message); return Object.assign(await osrm(a, b, hd), { liveError: e.status || 'rede' }); } return osrm(a, b, hd); }

const KIND = { 1: 'crash', 6: 'traffic', 7: 'closed', 8: 'closed', 9: 'works', 3: 'hazard', 14: 'hazard', 11: 'hazard', 2: 'hazard', 5: 'hazard', 10: 'hazard' };
export async function incidents(b, key) {
  const f = '{incidents{type,geometry{type,coordinates},properties{id,iconCategory,magnitudeOfDelay,events{description},from,to,delay}}}';
  const j = await get(`https://api.tomtom.com/traffic/services/5/incidentDetails?key=${encodeURIComponent(key)}&bbox=${b.map(v => v.toFixed(5)).join()}&fields=${encodeURIComponent(f)}&language=pt-BR&timeValidityFilter=present`);
  return (j.incidents || []).filter(i => KIND[i.properties.iconCategory]).map(i => ({ id: 'tt' + i.properties.id, kind: KIND[i.properties.iconCategory], at: i.geometry.type === 'Point' ? i.geometry.coordinates : i.geometry.coordinates[0], text: [i.properties.events?.[0]?.description, i.properties.from].filter(Boolean).join(' · '), src: 'live' }));
}
export async function cameras(line) {
  let w = 180, s = 90, e = -180, n = -90; for (const [x, y] of line) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); } if ((e - w) * (n - s) > 1.500) return [];
  const ask = host => get(`https://${host}/api/interpreter`, { ms: 25000, method: 'POST', body: new URLSearchParams({ data: `[out:json][timeout:20];node["highway"="speed_camera"](${[s - .002, w - .002, n + .002, e + .002].map(v => v.toFixed(4)).join()});out 400;` }) }), j = await ask('overpass-api.de').catch(() => ask('overpass.private.coffee')).catch(() => ask('overpass.kumi.systems'));
  return j.elements.map(c => ({ id: 'osm' + c.id, kind: 'camera', at: [c.lon, c.lat], text: c.tags?.maxspeed ? `Limite ${c.tags.maxspeed} km/h` : '', src: 'osm' })).filter(c => near(line, c.at) < 35);
}
export const near = (line, p) => { let m = 1e9; for (let i = 1; i < line.length; i++) m = Math.min(m, seg(line[i - 1], line[i], p)[0]); return m; };
export async function weather([lng, lat]) { const j = await get(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(1)}&longitude=${lng.toFixed(1)}&current=temperature_2m,precipitation,weather_code`); return { t: Math.round(j.current.temperature_2m), rain: j.current.precipitation > 0 || j.current.weather_code >= 51 && j.current.weather_code < 80 }; }

function seg(a, b, p) { const k = Math.cos(p[1] * R), bx = (b[0] - a[0]) * k, by = b[1] - a[1], px = (p[0] - a[0]) * k, py = p[1] - a[1], l = bx * bx + by * by, t = l ? Math.max(0, Math.min(1, (px * bx + py * by) / l)) : 0; return [Math.hypot(px - bx * t, py - by * t) * R * 6371008, t]; }
export function snap(r, p, from = 0) { // projeta o GPS na rota, preferindo o trecho seguinte
  let best = [1e9, 0]; for (let i = 1; i < r.line.length; i++) { if (r.cum[i] < from - 60) continue; if (r.cum[i - 1] > from + 1500 && best[0] < 50) break; const [d, t] = seg(r.line[i - 1], r.line[i], p); if (d < best[0] - .5) best = [d, r.cum[i - 1] + (r.cum[i] - r.cum[i - 1]) * t]; } return { off: best[0], at: best[1] };
}
export function along(r, d) { d = Math.max(0, Math.min(r.len, d)); let a = 0, b = r.cum.length - 1; while (b - a > 1) { const m = a + b >> 1; r.cum[m] <= d ? a = m : b = m; } const l = r.cum[b] - r.cum[a] || 1, t = (d - r.cum[a]) / l, p = r.line[a], q = r.line[b]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
export const rest = (r, d, max = Infinity) => { const out = [along(r, d)]; let i = r.cum.findIndex(c => c > d + .5); if (i < 0) return [out[0], r.line.at(-1)]; const end = Math.min(r.len, d + max); for (; i < r.line.length && r.cum[i] < end; i++) out.push(r.line[i]); out.push(along(r, end)); return out; };
// distância até a próxima curva de verdade (para não virar antes do GPS confirmar)
export const bend = (r, d, max = 60) => { const h0 = bearing(along(r, d - 5), along(r, d + 1)); for (let x = 4; x <= max; x += 4) { if (d + x + 4 > r.len) return Math.max(0, r.len - d); if (Math.abs(angle(h0, bearing(along(r, d + x), along(r, d + x + 4)))) > 32) return x; } return max; };
export const heading = (r, d) => bearing(along(r, Math.min(d, r.len - 9) - 2), along(r, Math.min(d + 8, r.len)));
