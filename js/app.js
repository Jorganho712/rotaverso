import { THEMES, ALERTS } from './themes.js';
import { url, texture, badge, shade } from './art.js';
import { mapStyle, supplyImages, plant, poiLook } from './mapstyle.js';
import { CarView, MODELS, WHEELS, EXTRAS, COLORS, GLOWS, DEFAULTS } from './car.js';
import * as N from './nav.js';
import * as A from './audio.js';
import * as L from './places.js';
import * as C from './carscreen.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem('rv:' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('rv:' + k, JSON.stringify(v)); } catch { toast('Não consegui salvar neste aparelho'); } };
const S = { id: load('theme', null), cars: load('cars', {}), places: load('places', {}), recent: load('recent', []), mine: load('reports', []), key: load('ttkey', ''), pos: load('last', [-46.6333, -23.5505]), gps: false, v: 0, head: 0, follow: true, route: null, options: [], sim: 0, on: true, carScreen: load('carscreen', false) };
Object.assign(A.opts, load('sound', {}));
const first = !THEMES[S.id]; if (first) S.id = 'neon';
const T = () => THEMES[S.id], $ = s => document.querySelector(s), car = () => ({ ...DEFAULTS[T().car], ...S.cars[S.id] });
function h(tag, p = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) k === 'cls' ? e.className = v : k.startsWith('on') ? e[k] = v : v != null && v !== false && e.setAttribute(k, v === true ? '' : v); e.append(...kids.flat().filter(x => x != null && x !== false)); return e; }
const css = v => getComputedStyle(document.body).getPropertyValue(v).trim();
const ico = (n, c = T().ui.ink) => h('img', { cls: 'g', src: url('g', n, T().art, c, 96), alt: '' });
const bdg = (n, c, cls = 'bd') => h('img', { cls, src: url('b', n, T().art, c, 112), alt: '' });
let tt; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3600); };

/* ---------- mapa ---------- */
const map = new maplibregl.Map({ container: 'map', style: mapStyle(S.id, T(), S.key), center: S.pos, zoom: 16.2, pitch: 58, maxPitch: 78, attributionControl: { compact: true }, fadeDuration: 150 });
supplyImages(map, THEMES, () => S.id); map.once('idle', () => $('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
map.on('error', e => { const u = String(e.error?.url || ''), st = e.error?.status; if (/tomtom/.test(u) && (st === 403 || st === 401) && !S.bad) { S.bad = 1; toast('A chave da TomTom foi recusada. Confira nos Ajustes.'); } else if (!/tomtom/.test(u)) console.warn('mapa:', e.error?.message); });
map.on('style.load', () => { drawRoute(); map.once('idle', () => plant(map, T(), 1)); });
map.on('moveend', () => { if (!moving()) plant(map, T()); });
setInterval(() => plant(map, T()), 4000);
const carEl = h('canvas', { cls: 'car', 'aria-label': 'Seu carro' }); carEl.width = carEl.height = 264;
const view = new CarView(carEl, 132), me = new maplibregl.Marker({ element: carEl }).setLngLat(S.pos).addTo(map);
let pin; const pins = new Map();
for (const ev of ['dragstart', 'rotatestart', 'pitchstart', 'zoomstart']) map.on(ev, e => { if (e.originalEvent) free(); });
// Enquanto há dedo na tela a câmera automática espera; mexer nela cancelaria o gesto.
let touching = false, freeAt = 0; const free = () => { freeAt = performance.now(); if (S.follow) { S.follow = false; hud(); } };
{ const c = map.getCanvasContainer(), o = { capture: true, passive: true }; c.addEventListener('touchstart', () => { touching = true; if (map.isEasing()) map.stop(); }, o); c.addEventListener('mousedown', () => { touching = true; }, o); c.addEventListener('wheel', free, o);
  for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { touching = e.touches.length > 0; }, o); addEventListener('mouseup', () => { touching = false; }, o); addEventListener('blur', () => { touching = false; }); }
let hold; map.on('touchstart', e => { clearTimeout(hold); if (e.points.length === 1) hold = setTimeout(() => dropped(e.lngLat), 650); }); for (const ev of ['touchend', 'touchmove', 'touchcancel']) map.on(ev, () => clearTimeout(hold)); map.on('contextmenu', e => dropped(e.lngLat));
map.on('click', e => { // ícones do mapa são tocáveis, com folga para o dedo
  const { x, y } = e.point, f = map.getLayer('poi') && map.queryRenderedFeatures([[x - 14, y - 14], [x + 14, y + 14]], { layers: ['poi'] }).map(q => ({ q, d: map.project(q.geometry.coordinates).dist(e.point) })).sort((a, b) => a.d - b.d)[0]?.q; if (!f) return;
  A.unlock(); A.play('select'); place({ name: f.properties['name:pt'] || f.properties.name || 'Lugar', sub: '', at: [...f.geometry.coordinates], osm: L.osmId(f.id), cls: f.properties.class });
});
const dropped = l => { if (S.nav) return; A.play('select'); preview({ name: 'Ponto no mapa', sub: `${l.lat.toFixed(5)}, ${l.lng.toFixed(5)}`, at: [l.lng, l.lat] }); };

/* ---------- mundo ---------- */
function dress() {
  const t = T(), b = document.body; b.className = t.art + (S.nav ? ' nav' : ''); const u = t.ui, st = { ...u, sky: t.map.sky, solid: u.panel.slice(0, 7), font: `"${t.font}"`, title: `"${t.title}"` };
  for (const [k, v] of Object.entries(st)) b.style.setProperty('--' + k, v);
  $('#fonts').href = `https://fonts.googleapis.com/css2?family=${t.fonts}&display=swap`; A.setTheme(t); view.set(t.car, car()); hud(); pinsDraw(true); if (S.dest) destPin();
}
function setWorld(id) {
  if (id === S.id) return; S.id = id; save('theme', id); const w = $('#wipe'); dress(); w.replaceChildren(T().name, h('small', {}, T().tag)); w.classList.add('on'); A.play('start');
  map.setStyle(mapStyle(id, T(), S.key), { diff: false }); const off = () => w.classList.remove('on'); setTimeout(off, 1100);
}
/* ---------- posição e animação ---------- */
const shown = { p: [...S.pos], head: 0, d: 0, v: 0 }; let target = [...S.pos], lastFix = 0, last = performance.now(), still = 0;
const moving = () => S.nav || S.v > .7;
function fix(p, v, head, acc) {
  S.gps = true; S.acc = acc; const gap = N.dist(S.pos, p); if (v == null || v < 0) v = lastFix && gap > 6 ? Math.min(gap / Math.max(.5, (performance.now() - lastFix) / 1000), 60) : 0;
  if (head == null || isNaN(head)) { if (gap > 6) S.head = N.bearing(S.pos, p); } else if (v > 1) S.head = head;
  lastFix = performance.now(); S.v = v; S.pos = p; target = p; still = 0; if (gap > 2000) shown.p = [...p]; if (S.nav) track(p); near();
}
let watch; function startGPS() {
  if (watch != null) return; if (!('geolocation' in navigator) || !isSecureContext) return toast('GPS só funciona em endereço https. Veja o LEIA-ME.');
  watch = navigator.geolocation.watchPosition(g => { if (S.sim) return; const c = g.coords, was = S.gps; fix([c.longitude, c.latitude], c.speed, c.heading, c.accuracy); if (!was) { shown.p = [...S.pos]; recenter(); refreshLive(); } save('last', S.pos); }, e => { if (e.code === 1) { navigator.geolocation.clearWatch(watch); watch = null; toast('Sem acesso ao GPS. Libere em Ajustes › Privacidade › Localização.'); } }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return;
  if (S.sim && S.nav) simulate(dt); const k = 1 - Math.exp(-dt * 3.2); shown.v += (S.v - shown.v) * k; let hd = S.head;
  const lead = Math.min(1.2, (now - lastFix) / 1000) * S.v;
  if (S.nav && S.on) {
    // avança pela rota, mas espera na esquina até o GPS mostrar que você virou mesmo
    const goal = S.sim ? S.at : Math.min(S.at + Math.min(lead, S.bend ?? lead), S.nav.len); shown.d += (goal - shown.d) * (S.sim ? 1 : k); const q = N.along(S.nav, shown.d), j = S.sim ? 1 : 1 - Math.exp(-dt * 9);
    shown.p[0] += (q[0] - shown.p[0]) * j; shown.p[1] += (q[1] - shown.p[1]) * j; const rh = S.sim ? N.heading(S.nav, shown.d) : N.bearing(N.along(S.nav, shown.d - 5), N.along(S.nav, shown.d + 2)); if (S.sim || S.v < 2 || Math.abs(N.angle(rh, S.head)) < 45) hd = rh;
  } else { // fora da rota: posição e direção reais do GPS
    const go = S.v > 2 && !S.sim ? lead : 0, a = S.head * Math.PI / 180, q = [target[0] + Math.sin(a) * go / 111320 / Math.cos(target[1] * Math.PI / 180), target[1] + Math.cos(a) * go / 111320]; shown.p[0] += (q[0] - shown.p[0]) * k; shown.p[1] += (q[1] - shown.p[1]) * k;
  }
  if (S.nav) trimRoute(now); if (S.nav && !S.follow && !touching && now - freeAt > 12000 && !$('#layer .sheet')) recenter();
  shown.head += N.angle(shown.head, hd) * (1 - Math.exp(-dt * 5)); me.setLngLat(shown.p); still += dt;
  if (S.follow && !touching && !map.isEasing() && (still < 3 || moving())) { const z = S.nav ? 17.6 - Math.min(shown.v / 30, 1) * 1.5 : map.getZoom(), b = map.getBearing(); map.jumpTo({ center: shown.p, bearing: b + N.angle(b, shown.head) * (1 - Math.exp(-dt * 2.6)), zoom: S.nav ? map.getZoom() + (z - map.getZoom()) * dt * 1.5 : z }); }
  view.draw(shown.head - map.getBearing(), Math.min(map.getPitch(), 74), shown.v, dt, 13.5 + Math.max(0, 15.5 - map.getZoom()) * 5); A.engineSpeed(shown.v);
  const kmh = Math.round(shown.v * 3.6), e = $('.speed b'); if (e && e.textContent !== String(kmh)) { e.textContent = kmh; $('.speed').classList.toggle('over', !!S.limit && kmh > S.limit + 3); }
}
// o mapa acompanha qualquer mudança de tela (girar, abrir pelo ícone, barra do Safari)
let size = ''; function resized() { const c = map.getContainer(), t = map.transform, now = c.clientWidth + 'x' + c.clientHeight, stale = t.width !== c.clientWidth || t.height !== c.clientHeight; if (stale) map.resize(); if (!stale && now === size) return; size = now; if (S.follow) recenter(); }
addEventListener('resize', () => setTimeout(resized, 120)); setInterval(resized, 1000);
function recenter() { S.follow = true; still = 0; const nav = S.nav; map.easeTo({ center: shown.p, bearing: shown.head, pitch: nav ? 66 : 58, zoom: nav ? 17.3 : Math.max(map.getZoom(), 16), padding: { top: innerHeight * (nav ? .36 : .16), bottom: 0, left: 0, right: 0 }, duration: 700 }); hud(); }

/* ---------- telas principais ---------- */
const fab = (n, label, f, cls = '') => h('button', { cls: 'fab ' + cls, 'aria-label': label, onclick: () => { A.unlock(); A.play('tap'); f(); } }, ico(n));
function hud() {
  const u = T().ui, kids = [];
  if (S.nav) kids.push(h('div', { cls: 'top', id: 'man' }));
  else kids.push(h('button', { cls: 'top panel search', onclick: () => { A.unlock(); A.play('tap'); searchUI(); } }, ico('search'), h('span', {}, 'Para onde?'), S.wx && h('b', { cls: 'wx' }, `${S.wx.t}°`)));
  kids.push(h('div', { cls: 'fabs' }, !S.nav && fab('car', 'Garagem', garage), fab('world', 'Trocar de mundo', worlds), fab('gear', 'Ajustes', settings)));
  kids.push(h('button', { cls: 'rep', 'aria-label': 'Avisar algo na via', onclick: () => { A.unlock(); A.play('tap'); reportUI(); } }, bdg('hazard', '#f07f13')));
  if (!S.follow) kids.push(fab('locate', 'Centralizar no carro', recenter, 'loc'));
  kids.push(h('div', { cls: 'panel speed' }, h('b', {}, '0'), h('small', {}, 'km/h'))); if (S.limit) kids.push(h('div', { cls: 'limit', 'aria-label': 'Limite de velocidade' }, S.limit));
  kids.push(S.nav ? h('div', { cls: 'panel bar', id: 'eta' }) : h('div', { cls: 'panel bar' }, [['home', 'Casa'], ['work', 'Trabalho'], ['car', 'Meu carro']].map(([k, l]) => h('button', { cls: 'tab', onclick: () => { A.unlock(); A.play('tap'); k === 'car' ? garage() : S.places[k] ? preview(S.places[k]) : searchUI(k); } }, ico(k, u.ink), l))));
  if (S.warn) kids.push(warnUI()); $('#hud').replaceChildren(...kids); if (S.nav) guide(true);
}
let cleanup; function open(el) { close(); const l = $('#layer'); l.replaceChildren(...[].concat(el)); } function close() { cleanup?.(); cleanup = null; $('#layer').replaceChildren(); }
const sheet = (title, body, full, back = close) => open([!full && h('button', { cls: 'scrim', 'aria-label': 'Fechar', onclick: back }), h('section', { cls: 'sheet' + (full ? ' full' : ''), role: 'dialog', 'aria-label': title }, h('div', { cls: 'hd' }, h('h2', {}, title), h('button', { cls: 'x', 'aria-label': 'Fechar', onclick: () => { A.play('tap'); back(); } }, ico('close'))), body)].filter(Boolean));

function searchUI(slot) {
  const list = h('div'), names = { home: 'sua casa', work: 'seu trabalho' }; let seq = 0, tm;
  const note = t => h('p', { cls: 'note' }, t), row = p => h('button', { cls: 'item', onclick: () => { A.play('select'); if (slot) { keepPlace(slot, p); close(); return; } S.recent = [p, ...S.recent.filter(r => r.name !== p.name || r.sub !== p.sub)].slice(0, 8); save('recent', S.recent); preview(p); } }, bdg('flag', T().ui.accent2), h('div', {}, h('b', {}, p.name), h('small', {}, p.sub)), h('em', {}, N.fmtD(N.dist(S.pos, p.at))));
  const idle = () => list.replaceChildren(...(S.recent.length ? S.recent.map(row) : [note('Digite um endereço ou lugar. Você também pode segurar o dedo em qualquer ponto do mapa ou tocar em um ícone.')]));
  const run = async f => { const n = ++seq; list.replaceChildren(note('Procurando perto de você…')); try { const r = await f(); if (n === seq) list.replaceChildren(...(r.list.length ? [r.far && note('Nada bem perto. Estes são os mais próximos:'), ...r.list.map(row)].filter(Boolean) : [note('Nada encontrado na sua região. Para outra cidade, escreva o nome dela junto.')])); } catch { if (n === seq) list.replaceChildren(note('A busca não respondeu. Verifique a internet e tente de novo.')); } };
  const go = q => q.length < 3 ? (seq++, idle()) : run(() => L.search(q, S.pos, S.key));
  const inp = h('input', { type: 'search', placeholder: slot ? `Endereço de ${names[slot]}` : 'Para onde?', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Buscar', oninput: () => { clearTimeout(tm); tm = setTimeout(() => go(inp.value.trim()), 380); } });
  const cats = h('div', { cls: 'cats' }, L.CATS.map(c => h('button', { cls: 'chip', onclick: () => { clearTimeout(tm); A.play('tap'); inp.value = ''; inp.blur(); run(() => L.category(c.id, S.pos, S.key)); } }, ico(c.icon), c.label)));
  open(h('section', { cls: 'sheet full' }, h('div', { cls: 'hd' }, h('label', { cls: 'field' }, ico('search'), inp), h('button', { cls: 'x', 'aria-label': 'Fechar', onclick: close }, ico('close'))), !slot && cats, list)); idle(); if (slot) inp.focus();
}
const keepPlace = (slot, p) => { S.places[slot] = p; save('places', S.places); toast(slot === 'home' ? 'Casa salva' : 'Trabalho salvo'); };
/* ---------- lugar: fotos, detalhes e rota ---------- */
function place(p, back = close) {
  const [icon, color] = poiLook(p.cls), info = h('div', { cls: 'info' }), pic = h('div', { cls: 'pics' }, h('p', { cls: 'note' }, 'Procurando fotos…')), eta = h('p', { cls: 'note' }, `A ${N.fmtD(N.dist(S.pos, p.at))} de você`), at = p.at.map(v => v.toFixed(6)), here = () => pic.isConnected;
  const link = (t, u) => h('a', { cls: 'btn alt', href: u, target: '_blank', rel: 'noopener' }, t), go = () => { A.play('tap'); if (S.nav) stop(); preview(p); };
  sheet(p.name, [h('div', { cls: 'place' }, bdg(icon, color), h('div', {}, eta, info)), pic, h('button', { cls: 'btn', style: 'width:100%', onclick: go }, S.nav ? 'Mudar destino para cá' : 'Ver rota até aqui'), h('div', { cls: 'row', style: 'margin-top:10px' }, link('Vista da rua', `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${at[1]},${at[0]}`), link('Mais fotos', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + at[1] + ',' + at[0])}`)), h('div', { cls: 'row', style: 'margin-top:10px' }, [['home', 'Salvar como casa'], ['work', 'Salvar como trabalho']].map(([k, t]) => h('button', { cls: 'chip', onclick: () => { A.play('select'); keepPlace(k, p); } }, t)))], false, back);
  N.routes(S.pos, p.at, S.key).then(r => { if (here()) eta.textContent = `${N.fmtT(r[0].dur)} de carro · ${N.fmtD(r[0].len)}${r[0].src === 'tomtom' ? ' · com trânsito' : ''}`; }).catch(() => { });
  L.details(p.osm).catch(() => ({})).then(async d => {
    const tel = String(d.phone || p.phone || '').split(';')[0].trim(); if (here()) info.replaceChildren(...[(p.sub || d.sub) && h('p', {}, p.sub || d.sub), d.hours && h('p', {}, L.hoursPt(d.hours)), tel && h('a', { href: 'tel:' + tel.replace(/[^+\d]/g, '') }, tel), d.web && h('a', { href: d.web, target: '_blank', rel: 'noopener' }, 'Site')].filter(Boolean));
    const f = await L.photos(p.at, d); if (!here()) return; const fig = x => h('a', { href: x.page, target: '_blank', rel: 'noopener' }, h('img', { src: x.src, alt: 'Foto de ' + p.name, loading: 'lazy' }), h('small', {}, x.by)), all = [...f.own, ...f.near];
    pic.replaceChildren(...(all.length ? [h('p', { cls: 'lab' }, f.own.length ? 'Fotos do lugar e arredores' : 'Fotos dos arredores'), h('div', { cls: 'strip' }, all.map(fig))] : [h('p', { cls: 'note' }, 'Sem fotos livres deste lugar. Toque em “Mais fotos” ou “Vista da rua”.')]));
  });
}
/* ---------- rota ---------- */
const line = c => ({ type: 'FeatureCollection', features: c.map(l => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } })) });
const NEAR = 2500; let cutAt = 0, cutD = 0, farFrom = 0;
function drawRoute() {
  const r = S.route, put = (id, l) => map.getSource(id)?.setData(line(l)); put('alt', S.nav ? [] : S.options.filter(o => o !== r).map(o => o.line)); if (!r) { put('route', []); put('far', []); return; }
  const d = S.nav ? shown.d : 0; cutD = d; farFrom = Math.min(r.len, d + NEAR); put('route', [N.rest(r, d, farFrom - d)]); put('far', farFrom < r.len - 1 ? [N.rest(r, farFrom)] : []);
}
function trimRoute(now) { // apaga a linha que já ficou para trás do carro
  const r = S.nav; if (now - cutAt < 120 || shown.d - cutD < 1.5) return; cutAt = now; if (farFrom - shown.d < 600 && farFrom < r.len - 1) return drawRoute(); cutD = shown.d; map.getSource('route')?.setData(line([N.rest(r, shown.d, farFrom - shown.d)]));
}
function destPin() { pin?.remove(); pin = S.dest ? new maplibregl.Marker({ element: h('div', { cls: 'pin' }, bdg('flag', T().ui.accent)), anchor: 'bottom' }).setLngLat(S.dest.at).addTo(map) : null; }
async function preview(p) {
  S.dest = p; destPin(); sheet(p.name, h('p', { cls: 'note' }, 'Traçando a rota…'), false, cancel);
  try { const r = await N.routes(S.pos, p.at, S.key); if (S.dest !== p) return; S.options = r; S.route = r[0]; if (r.liveError) toast('Trânsito ao vivo indisponível. Mostrando rota comum.'); showOptions(); fit(); }
  catch { if (S.dest === p) sheet(p.name, [h('p', { cls: 'note' }, 'Não consegui traçar essa rota agora.'), h('button', { cls: 'btn', style: 'width:100%', onclick: () => preview(p) }, 'Tentar de novo')], false, cancel); }
}
function fit() { S.follow = false; const b = new maplibregl.LngLatBounds(); S.route.line.forEach(c => b.extend(c)); map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 }); map.fitBounds(b, { padding: { top: 90, bottom: Math.min(400, innerHeight * .5), left: 50, right: 50 }, pitch: 20, bearing: 0, duration: 900 }); hud(); }
function showOptions() {
  drawRoute(); const best = S.options[0].src === 'tomtom';
  sheet(S.dest.name, [h('p', { cls: 'note' }, S.dest.sub || ''), h('div', { cls: 'alts' }, S.options.map(r => h('button', { cls: 'altr' + (r === S.route ? ' on' : ''), onclick: () => { A.play('select'); S.route = r; showOptions(); } }, h('b', {}, N.fmtT(r.dur)), h('span', {}, N.fmtD(r.len)), r.delay > 60 && h('em', { cls: 'late' }, `+${N.fmtT(r.delay)} de trânsito`)))), h('button', { cls: 'chip', style: 'margin-bottom:10px', onclick: () => { const d = S.dest; A.play('tap'); place(d, () => { if (S.dest === d && S.route) showOptions(); else close(); }); } }, 'Fotos e detalhes'), h('p', { cls: 'note' }, best ? 'Tempo com trânsito ao vivo.' : 'Tempo sem trânsito. Ligue o trânsito ao vivo nos Ajustes.'), h('div', { cls: 'row' }, h('button', { cls: 'btn alt', onclick: () => go(true) }, 'Simular'), h('button', { cls: 'btn', onclick: () => go(false) }, 'Ir agora'))], false, cancel);
  $('.scrim')?.remove();
}
function cancel() { close(); S.dest = S.route = null; S.options = []; destPin(); drawRoute(); recenter(); }
let lock; const awake = async () => { try { if (S.nav) lock = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
function go(sim) {
  A.unlock(); if (!sim && !S.gps) { startGPS(); return toast('Esperando o sinal do GPS. Toque em “Ir agora” de novo em instantes.'); }
  close(); S.nav = S.route; S.sim = sim ? 1 : 0; S.at = shown.d = 0; S.off = 0; S.miss = 0; S.on = true; S.bend = 60; S.reAt = 0; S.said = {}; S.done = 0; S.warned = new Set(); document.body.classList.add('nav'); drawRoute(); if (sim) { S.pos = [...S.route.line[0]]; shown.p = [...S.pos]; } shown.head = S.head = N.heading(S.nav, 0);
  recenter(); A.play('start'); A.say(T().voice.start, 1); awake(); loadCameras(); carScreen();
}
function stop(arrived) { const sim = S.sim; S.nav = S.route = S.dest = null; S.options = []; S.sim = S.v = 0; S.limit = 0; S.warn = null; still = 0; target = [...shown.p]; document.body.classList.remove('nav'); C.stop(); destPin(); drawRoute(); lock?.release?.(); lock = null; recenter(); if (arrived) { A.play('arrive'); A.say(T().voice.arrive, 1); toast(T().voice.arrive); } else speechSynthesis?.cancel(); if (sim) S.gps = false; }
function simulate(dt) { const nx = S.nav.steps.find(s => s.at > S.at + 1), d = nx ? nx.at - S.at : 99, bend = Math.abs(N.angle(N.heading(S.nav, S.at), N.heading(S.nav, S.at + 25))), goal = Math.min(15, bend > 25 ? 6 : 15, 5 + d / 5); S.v += (goal - S.v) * Math.min(1, dt * 1.6); S.at = Math.min(S.nav.len, S.at + S.v * S.sim * dt); S.pos = target = N.along(S.nav, S.at); S.off = 0; lastFix = performance.now(); S.on = true; guide(); near(); if (S.at >= S.nav.len - 4) stop(1); }
function track(p) {
  const r = S.nav, s = N.snap(r, p, S.at), tol = Math.max(14, Math.min((S.acc || 10) * 1.3, 32)), h = x => N.bearing(N.along(r, s.at + x - 5), N.along(r, s.at + x + 5));
  const turn = Math.min(...[-14, 0, 14].map(x => Math.abs(N.angle(S.head, h(x))))), ok = s.off < tol && (S.v < 2.5 || turn < 50); S.off = s.off;
  if (ok) { if (!S.on) { shown.d = s.at; } S.on = true; S.miss = 0; S.at = s.at; S.bend = N.bend(r, s.at); if (r.len - S.at < 25) return stop(1); return guide(); }
  // Direção ou distância não batem com a rota: mostra o GPS real já no primeiro sinal.
  if (S.on) { S.on = false; S.miss = 0; } if (S.v > 1.5) S.miss++;
  if (S.miss >= 2 && (S.acc || 0) < 60 || S.miss >= 1 && s.off > 60) reroute();
}
async function reroute() {
  if (S.busy || performance.now() - S.reAt < 3500) return; S.busy = 1; S.reAt = performance.now(); const was = S.nav; toast('Recalculando a rota…'); A.play('re');
  try { const r = (await N.routes(S.pos, S.dest.at, S.key, S.v > 2 ? S.head : null))[0]; if (S.nav === was) { adopt(r); A.say(T().voice.re, 1); track(S.pos); loadCameras(); } } catch { if (S.nav === was) toast('Sem resposta das rotas. Tentando de novo.'); } S.busy = 0;
}
function adopt(r) { S.nav = S.route = r; S.at = shown.d = 0; S.said = {}; S.miss = 0; S.on = true; S.bend = N.bend(r, 0); S.limit = 0; drawRoute(); hud(); }
// Com trânsito ao vivo: a cada 4 min procura caminho melhor e atualiza a previsão
setInterval(async () => { if (!S.nav || S.sim || !S.key || S.busy || !S.on || document.hidden) return; const was = S.nav, left = was.dur * (was.len - S.at) / was.len; try { const r = (await N.routes(S.pos, S.dest.at, S.key, S.v > 2 ? S.head : null))[0]; if (S.nav !== was || r.src !== 'tomtom' || !S.on) return; if (r.dur < left - 120) { const m = Math.round((left - r.dur) / 60); adopt(r); toast(`Rota mais rápida: ${m} min a menos`); A.say(`Achei um caminho ${m} minutos mais rápido.`); } else if (Math.abs(r.len - (was.len - S.at)) < 300) { was.dur = r.dur * was.len / (was.len - S.at); guide(true); } } catch { } }, 240000);
async function carScreen() { if (S.carScreen && !await C.start()) toast('Este aparelho não liberou a tela do carro'); else guide(true); }
let gsig = ''; function guide(force) {
  if (!S.nav) return; const r = S.nav, i = r.steps.findIndex(s => s.at > S.at + 4), s = r.steps[i] || r.steps.at(-1) || { at: r.len, icon: 'flag', text: 'Chegada ao destino' }, d = Math.max(0, s.at - S.at), n = i >= 0 && r.steps[i + 1], left = r.len - S.at, sec = r.dur * left / r.len;
  const lim = r.limits?.find(l => S.at >= l.a && S.at < l.b)?.v || 0; if (lim !== S.limit && !force) { S.limit = lim; return hud(); }
  const key = [N.fmtD(d), s.text, Math.round(sec / 20), S.sim].join(); if (key !== gsig || force) {
    gsig = key; const on = T().ui.on;
    $('#man')?.replaceChildren(h('div', { cls: 'panel man' }, ico(s.icon, on), h('div', {}, h('b', {}, N.fmtD(d)), h('p', {}, s.text))), n && n.at - s.at < 250 ? h('div', { cls: 'panel then' }, 'Depois', ico(n.icon)) : '');
    $('#eta')?.replaceChildren(h('div', { cls: 'eta' }, h('b', {}, N.fmtT(sec)), h('span', {}, `${N.fmtD(left)} · chega ${new Date(Date.now() + sec * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`)), S.sim ? h('button', { cls: 'chip', onclick: () => { S.sim = S.sim === 1 ? 3 : S.sim === 3 ? 8 : 1; guide(true); } }, `${S.sim}×`) : '', h('button', { cls: 'btn', onclick: () => { A.play('tap'); stop(); } }, 'Sair'));
  }
  C.show(T(), s.icon, N.fmtD(d < 300 ? Math.round(d / 50) * 50 : Math.round(d / 100) * 100), s.text, `${N.fmtT(sec)} · ${N.fmtD(left)}`);
  const low = s.text[0]?.toLowerCase() + s.text.slice(1), far = Math.max(250, S.v * 18), close = Math.max(35, S.v * 4), k = s.at.toFixed(0);
  if (d < close) { if (!S.said[k + 'b']) { S.said[k + 'b'] = S.said[k + 'a'] = 1; A.play('turn'); if (s.icon !== 'flag') A.say(s.text, 1); } } else if (d < far && !S.said[k + 'a']) { S.said[k + 'a'] = 1; A.say(`Em ${N.sayD(d)}, ${low}`); }
}
/* ---------- alertas: meus, ao vivo e radares ---------- */
S.live = []; S.cams = [];
const all = () => [...S.mine, ...S.live, ...S.cams];
function pinsDraw(fresh) { const now = Date.now(), k = S.mine.length; S.mine = S.mine.filter(r => r.until > now); if (k !== S.mine.length) save('reports', S.mine); const ids = new Set(all().map(r => r.id)); for (const [id, m] of pins) if (fresh || !ids.has(id)) { m.remove(); pins.delete(id); } for (const r of all()) if (!pins.has(r.id)) { const a = ALERTS[r.kind]; pins.set(r.id, new maplibregl.Marker({ element: h('button', { cls: 'rp', 'aria-label': a.label, onclick: e => { e.stopPropagation(); detail(r); } }, bdg(a.icon, a.color, '')) }).setLngLat(r.at).addTo(map)); } }
const origin = r => r.src === 'live' ? 'Ao vivo · TomTom' : r.src === 'osm' ? 'OpenStreetMap' : 'Marcado por você';
const drop = r => { S.mine = S.mine.filter(x => x !== r); save('reports', S.mine); S.live = S.live.filter(x => x !== r); S.cams = S.cams.filter(x => x !== r); pinsDraw(); };
function detail(r) { A.play('tap'); sheet(ALERTS[r.kind].label, [h('p', { cls: 'note' }, [r.text, origin(r)].filter(Boolean).join(' · ')), h('div', { cls: 'row' }, h('button', { cls: 'btn alt', onclick: () => { drop(r); close(); } }, 'Não está mais lá'), h('button', { cls: 'btn', onclick: () => place({ name: ALERTS[r.kind].label, sub: r.text || origin(r), at: r.at }) }, 'Fotos e rota'))]); }
function reportUI() { sheet('O que tem na via?', [h('div', { cls: 'grid' }, Object.entries(ALERTS).map(([k, a]) => h('button', { onclick: () => { S.mine.push({ id: 'm' + Date.now(), kind: k, at: [...shown.p], until: Date.now() + a.ttl * 36e5, src: 'me' }); save('reports', S.mine); S.warned?.add(S.mine.at(-1).id); pinsDraw(); close(); A.play('report'); toast(`${a.label} marcado no mapa`); } }, bdg(a.icon, a.color, ''), a.label))), h('p', { cls: 'note', style: 'margin-top:16px' }, 'Seus avisos ficam só neste celular.')]); }
S.warned = new Set();
function near() {
  if (S.v < 1) return; const head = shown.head; let hit, hd = 420; for (const r of all()) { if (S.warned.has(r.id)) continue; const d = N.dist(S.pos, r.at); if (d < hd && Math.abs(N.angle(head, N.bearing(S.pos, r.at))) < 38) { hit = r; hd = d; } }
  if (S.warn && N.dist(S.pos, S.warn.at) > 500) { S.warn = null; hud(); } if (!hit) return; S.warned.add(hit.id); S.warn = hit; A.play('alert'); A.say(T().alerts[hit.kind]); hud(); setTimeout(() => { if (S.warn === hit) { S.warn = null; hud(); } }, 12000);
}
const warnUI = () => { const r = S.warn, a = ALERTS[r.kind]; return h('div', { cls: 'panel alert' }, bdg(a.icon, a.color, ''), h('div', { style: 'flex:1' }, h('b', {}, `${a.label} a ${N.fmtD(N.dist(S.pos, r.at))}`), h('small', {}, r.text || origin(r))), h('button', { onclick: () => { drop(r); S.warn = null; hud(); } }, 'Sumiu')); };
async function loadCameras(n = 0, r = S.nav) { if (!r || S.nav !== r) return; const old = load('cams', []); S.cams = old.filter(c => N.near(r.line, c.at) < 35); pinsDraw(); try { const c = await N.cameras(r.line); save('cams', [...c, ...old.filter(o => !c.some(x => x.id === o.id))].slice(0, 600)); if (S.nav === r) { S.cams = c; pinsDraw(); } } catch (e) { console.warn('radares:', e.message); if (!n && !S.cams.length) toast('Radares demorando. Vou continuar tentando.'); if (n < 8) setTimeout(() => loadCameras(n + 1, r), 30000); } }
async function refreshLive() {
  N.weather(S.pos).then(w => { S.wx = w; $('#rain').hidden = !w.rain; if (!S.nav) hud(); }).catch(() => { }); if (!S.key) return;
  try { const [x, y] = S.pos, d = .09; S.live = await N.incidents([x - d, y - d, x + d, y + d], S.key); S.liveErr = ''; pinsDraw(); } catch (e) { S.liveErr = e.status === 403 || e.status === 401 ? 'Chave recusada pela TomTom.' : 'Trânsito ao vivo sem resposta agora.'; }
}
setInterval(() => { if (!document.hidden) refreshLive(); }, 120000);

/* ---------- mundos ---------- */
function scene(t) { // miniatura desenhada com as texturas do próprio mundo
  const c = h('canvas'); c.width = 340; c.height = 380; const x = c.getContext('2d'), P = t.map, fill = k => x.createPattern(texture(t, k), 'repeat'), g = x.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, P.sky); g.addColorStop(1, P.horizon); x.fillStyle = g; x.fillRect(0, 0, 340, 380);
  const poly = (f, ...p) => { x.fillStyle = f; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.fill(); };
  [[0, 44, 58], [58, 74, 44], [214, 56, 50], [264, 22, 76]].forEach(([a, b, w], i) => { x.fillStyle = fill('b' + i % 3); x.fillRect(a, b, w, 130 - b); });
  poly(fill('land'), [0, 124], [340, 124], [340, 380], [0, 380]); poly(fill('water'), [0, 170], [96, 150], [30, 380], [0, 380]); poly(fill('grass'), [244, 140], [340, 150], [340, 300], [292, 260]);
  poly(P.casing, [152, 124], [190, 124], [300, 380], [46, 380]); poly(P.major, [156, 124], [186, 124], [284, 380], [62, 380]); poly(fill('route'), [168, 160], [178, 160], [206, 380], [140, 380]);
  x.drawImage(badge('siren', t.art, ALERTS.police.color, 96), 26, 176, 66, 66); x.drawImage(badge('fuel', t.art, '#e0621b', 96), 252, 178, 60, 60); return c;
}
const cards = f => h('div', { cls: 'worlds' }, Object.entries(THEMES).map(([id, t]) => h('button', { cls: 'card' + (id === S.id ? ' on' : ''), 'aria-pressed': id === S.id, onclick: () => f(id) }, scene(t), h('span', {}, h('b', { style: `font-family:"${t.title}",system-ui` }, t.name), t.tag))));
const allFonts = () => { if (!$('#ff')) document.head.append(h('link', { id: 'ff', rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${Object.values(THEMES).map(t => 'family=' + t.fonts).join('&')}&display=swap` })); };
function worlds() { allFonts(); sheet('Escolha seu mundo', cards(id => { close(); setWorld(id); }), true); }
function welcome() {
  allFonts(); open(h('section', { cls: 'sheet full' }, h('h1', { style: 'font-size:38px;margin:8px 0 6px' }, 'Rotaverso'), h('p', { cls: 'note', style: 'font-size:17px' }, 'Escolha o mundo por onde você vai dirigir. Dá para trocar quando quiser.'), cards(id => { A.unlock(); close(); if (id === S.id) { save('theme', id); A.play('start'); } else setWorld(id); startGPS(); refreshLive(); }), h('p', { cls: 'note' }, 'Ajuste tudo antes de sair. Ao volante, olhos na rua e respeite a sinalização real.')));
}
/* ---------- garagem ---------- */
function garage() {
  const c = car(), style = T().car, cv = h('canvas', { cls: 'stage' }), body = h('div'); cv.width = cv.height = 600; let gv, yaw = 215, drag, run = true, l = performance.now();
  const put = p => { Object.assign(c, p); S.cars[S.id] = { ...c }; save('cars', S.cars); gv.set(style, c); view.set(style, c); }, set = p => { A.play('select'); put(p); paint(); };
  const sw = (key, list) => h('div', { cls: 'chips' }, list.map(v => h('button', { cls: 'sw' + (c[key] === v ? ' on' : '') + (v ? '' : ' no'), style: v && `background:${v}`, 'aria-label': v ? 'Cor ' + v : 'Sem luz', onclick: () => set({ [key]: v }) }))), ch = (key, list) => h('div', { cls: 'chips' }, list.map(([v, n]) => h('button', { cls: 'chip' + (c[key] === v ? ' on' : ''), onclick: () => set({ [key]: v }) }, n)));
  const lab = (t, e) => [h('p', { cls: 'lab' }, t), e], paint = () => body.replaceChildren(...[lab('Modelo', ch('model', MODELS[style])), lab('Pintura', sw('color', COLORS)), lab('Detalhes', sw('color2', COLORS)), lab('Rodas', ch('wheel', WHEELS.map((n, i) => [i, n]))), lab('Acessório', ch('extra', EXTRAS)), lab('Luz embaixo', sw('glow', GLOWS)), lab('Placa', h('label', { cls: 'field' }, h('input', { type: 'text', maxlength: 8, value: c.plate, 'aria-label': 'Texto da placa', onchange: e => put({ plate: e.target.value.trim() }) })))].flat());
  sheet('Garagem', [cv, body], true); gv = new CarView(cv, 300); gv.set(style, c); paint();
  cv.onpointerdown = e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (drag != null) { yaw += (e.clientX - drag) * .7; drag = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => drag = null;
  const spin = n => { if (!run) return; requestAnimationFrame(spin); const dt = Math.min(.05, (n - l) / 1000); l = n; if (drag == null) yaw += dt * 22; gv.draw(yaw, 68, 5, dt, 13.5); }; spin(l); cleanup = () => { run = false; gv.dispose(); };
}
/* ---------- ajustes ---------- */
function settings() {
  const o = A.opts, keep = () => { save('sound', o); A.unlock(); }, tog = (k, n) => { const b = h('button', { cls: 'tog', role: 'switch', 'aria-checked': String(o[k]), onclick: () => { o[k] = !o[k]; b.setAttribute('aria-checked', o[k]); keep(); A.play('select'); if (k === 'voice' && o.voice) A.say(T().voice.start, 1); } }, n, h('i')); return b; };
  const key = h('input', { type: 'password', placeholder: 'Chave da TomTom', value: S.key, autocomplete: 'off', 'aria-label': 'Chave da TomTom' });
  sheet('Ajustes', [tog('voice', 'Voz do narrador'), tog('fx', 'Sons do mundo'), tog('engine', 'Ronco do motor'), tog('radio', 'Rádio do mundo'), h('p', { cls: 'lab' }, 'Volume'), h('input', { type: 'range', min: 0, max: 1, step: .05, value: o.vol, 'aria-label': 'Volume', oninput: e => { o.vol = +e.target.value; keep(); } }),
    h('p', { cls: 'lab' }, 'Tela do carro'), h('button', { cls: 'tog', role: 'switch', 'aria-checked': String(S.carScreen), onclick: e => { S.carScreen = !S.carScreen; save('carscreen', S.carScreen); e.currentTarget.setAttribute('aria-checked', S.carScreen); A.play('select'); S.carScreen ? S.nav && carScreen() : C.stop(); } }, 'Próxima curva no painel', h('i')), h('p', { cls: 'note' }, 'Com o celular no CarPlay ou Bluetooth, a seta e a distância aparecem em “Tocando agora”. Pausa a música de outros apps.'), h('p', { cls: 'lab' }, 'Trânsito ao vivo'), h('p', { cls: 'note' }, S.liveErr || (S.key ? 'Chave salva. Vias coloridas, acidentes, obras e bloqueios atualizam sozinhos.' : 'Crie uma chave gratuita em developer.tomtom.com e cole aqui. Ela fica só neste celular.')), !S.key && h('a', { cls: 'btn alt', style: 'display:block;margin-bottom:12px', href: 'https://developer.tomtom.com/user/register', target: '_blank', rel: 'noopener' }, 'Criar chave grátis'), h('label', { cls: 'field' }, key), h('div', { style: 'height:12px' }), h('button', { cls: 'btn', style: 'width:100%', onclick: async () => { S.key = key.value.trim(); S.bad = 0; S.liveErr = ''; save('ttkey', S.key); if (!S.key) { S.live = []; pinsDraw(); } map.setStyle(mapStyle(S.id, T(), S.key), { diff: false }); await refreshLive(); A.play('select'); toast(!S.key ? 'Trânsito ao vivo desligado' : S.liveErr || 'Trânsito ao vivo ligado'); settings(); } }, 'Salvar chave')]);
}
dress(); recenter(); requestAnimationFrame(frame); if (first) welcome(); else { startGPS(); refreshLive(); addEventListener('pointerdown', () => A.unlock(), { once: true }); }
if ('serviceWorker' in navigator && isSecureContext && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(e => console.warn('modo offline:', e.message));
if (location.hostname === 'localhost') window.RV = { fix, L, C, place, searchUI, S, map, N, A, go, preview, setWorld, garage, settings, shown };
