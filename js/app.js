import { THEMES, ALERTS } from './themes.js';
import { url, texture, badge, shade } from './art.js';
import { mapStyle, supplyImages, plant } from './mapstyle.js';
import { CarView, MODELS, WHEELS, EXTRAS, COLORS, GLOWS, DEFAULTS } from './car.js';
import * as N from './nav.js';
import * as A from './audio.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem('rv:' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('rv:' + k, JSON.stringify(v)); } catch { toast('Não consegui salvar neste aparelho'); } };
const S = { id: load('theme', null), cars: load('cars', {}), places: load('places', {}), recent: load('recent', []), mine: load('reports', []), key: load('ttkey', ''), pos: load('last', [-46.6333, -23.5505]), gps: false, v: 0, head: 0, follow: true, route: null, options: [], sim: 0 };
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
let touching = false; const free = () => { if (S.follow) { S.follow = false; hud(); } };
{ const c = map.getCanvasContainer(), o = { capture: true, passive: true }; c.addEventListener('touchstart', () => { touching = true; if (map.isEasing()) map.stop(); }, o); c.addEventListener('mousedown', () => { touching = true; }, o); c.addEventListener('wheel', free, o);
  for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { touching = e.touches.length > 0; }, o); addEventListener('mouseup', () => { touching = false; }, o); addEventListener('blur', () => { touching = false; }); }
let hold; map.on('touchstart', e => { clearTimeout(hold); if (e.points.length === 1) hold = setTimeout(() => dropped(e.lngLat), 650); }); for (const ev of ['touchend', 'touchmove', 'touchcancel']) map.on(ev, () => clearTimeout(hold)); map.on('contextmenu', e => dropped(e.lngLat));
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
  if (S.nav && S.off < 45) { const lead = S.sim ? 0 : S.v * Math.min(1.2, (now - lastFix) / 1000); shown.d += (Math.min(S.at + lead, S.nav.len) - shown.d) * (S.sim ? 1 : k); shown.p = N.along(S.nav, shown.d); hd = N.heading(S.nav, shown.d); }
  else { shown.p[0] += (target[0] - shown.p[0]) * k; shown.p[1] += (target[1] - shown.p[1]) * k; }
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
  const row = p => h('button', { cls: 'item', onclick: () => { A.play('select'); if (slot) { S.places[slot] = p; save('places', S.places); close(); toast('Salvo!'); return; } S.recent = [p, ...S.recent.filter(r => r.name !== p.name)].slice(0, 8); save('recent', S.recent); preview(p); } }, bdg('flag', T().ui.accent2), h('div', {}, h('b', {}, p.name), h('small', {}, p.sub)), h('em', {}, N.fmtD(N.dist(S.pos, p.at))));
  const idle = () => list.replaceChildren(...(S.recent.length ? S.recent.map(row) : [h('p', { cls: 'note' }, 'Digite um endereço ou lugar. Você também pode segurar o dedo em qualquer ponto do mapa.')]));
  const go = async q => { const n = ++seq; if (q.length < 3) return idle(); list.replaceChildren(h('p', { cls: 'note' }, 'Procurando…')); try { const r = await N.search(q, S.pos); if (n === seq) list.replaceChildren(...(r.length ? r.map(row) : [h('p', { cls: 'note' }, 'Nada encontrado. Tente incluir a cidade.')])); } catch { if (n === seq) list.replaceChildren(h('p', { cls: 'note' }, 'A busca não respondeu. Verifique a internet e tente de novo.')); } };
  const inp = h('input', { type: 'search', placeholder: slot ? `Endereço de ${names[slot]}` : 'Para onde?', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Buscar', oninput: () => { clearTimeout(tm); tm = setTimeout(() => go(inp.value.trim()), 380); } });
  open(h('section', { cls: 'sheet full' }, h('div', { cls: 'hd' }, h('label', { cls: 'field' }, ico('search'), inp), h('button', { cls: 'x', 'aria-label': 'Fechar', onclick: close }, ico('close'))), list)); idle(); inp.focus();
}
/* ---------- rota ---------- */
const line = c => ({ type: 'FeatureCollection', features: c.map(l => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } })) });
function drawRoute() { map.getSource('route')?.setData(line(S.route ? [S.route.line] : [])); map.getSource('alt')?.setData(line(S.nav ? [] : S.options.filter(r => r !== S.route).map(r => r.line))); }
function destPin() { pin?.remove(); pin = S.dest ? new maplibregl.Marker({ element: h('div', { cls: 'pin' }, bdg('flag', T().ui.accent)), anchor: 'bottom' }).setLngLat(S.dest.at).addTo(map) : null; }
async function preview(p) {
  S.dest = p; destPin(); sheet(p.name, h('p', { cls: 'note' }, 'Traçando a rota…'), false, cancel);
  try { const r = await N.routes(S.pos, p.at, S.key); if (S.dest !== p) return; S.options = r; S.route = r[0]; if (r.liveError) toast('Trânsito ao vivo indisponível. Mostrando rota comum.'); showOptions(); fit(); }
  catch { if (S.dest === p) sheet(p.name, [h('p', { cls: 'note' }, 'Não consegui traçar essa rota agora.'), h('button', { cls: 'btn', style: 'width:100%', onclick: () => preview(p) }, 'Tentar de novo')], false, cancel); }
}
function fit() { S.follow = false; const b = new maplibregl.LngLatBounds(); S.route.line.forEach(c => b.extend(c)); map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 }); map.fitBounds(b, { padding: { top: 90, bottom: Math.min(400, innerHeight * .5), left: 50, right: 50 }, pitch: 20, bearing: 0, duration: 900 }); hud(); }
function showOptions() {
  drawRoute(); const best = S.options[0].src === 'tomtom';
  sheet(S.dest.name, [h('p', { cls: 'note' }, S.dest.sub || ''), h('div', { cls: 'alts' }, S.options.map(r => h('button', { cls: 'altr' + (r === S.route ? ' on' : ''), onclick: () => { A.play('select'); S.route = r; showOptions(); } }, h('b', {}, N.fmtT(r.dur)), h('span', {}, N.fmtD(r.len)), r.delay > 60 && h('em', { cls: 'late' }, `+${N.fmtT(r.delay)} de trânsito`)))), h('p', { cls: 'note' }, best ? 'Tempo com trânsito ao vivo.' : 'Tempo sem trânsito. Ligue o trânsito ao vivo nos Ajustes.'), h('div', { cls: 'row' }, h('button', { cls: 'btn alt', onclick: () => go(true) }, 'Simular'), h('button', { cls: 'btn', onclick: () => go(false) }, 'Ir agora'))], false, cancel);
  $('.scrim')?.remove();
}
function cancel() { close(); S.dest = S.route = null; S.options = []; destPin(); drawRoute(); recenter(); }
let lock; const awake = async () => { try { if (S.nav) lock = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
function go(sim) {
  A.unlock(); if (!sim && !S.gps) { startGPS(); return toast('Esperando o sinal do GPS. Toque em “Ir agora” de novo em instantes.'); }
  close(); S.nav = S.route; S.sim = sim ? 1 : 0; S.at = shown.d = 0; S.off = 0; S.miss = 0; S.said = {}; S.done = 0; S.warned = new Set(); document.body.classList.add('nav'); drawRoute(); if (sim) { S.pos = [...S.route.line[0]]; shown.p = [...S.pos]; } shown.head = S.head = N.heading(S.nav, 0);
  recenter(); A.play('start'); A.say(T().voice.start, 1); awake(); loadCameras();
}
function stop(arrived) { const sim = S.sim; S.nav = S.route = S.dest = null; S.options = []; S.sim = S.v = 0; S.limit = 0; S.warn = null; still = 0; target = [...shown.p]; document.body.classList.remove('nav'); destPin(); drawRoute(); lock?.release?.(); lock = null; recenter(); if (arrived) { A.play('arrive'); A.say(T().voice.arrive, 1); toast(T().voice.arrive); } else speechSynthesis?.cancel(); if (sim) S.gps = false; }
function simulate(dt) { const nx = S.nav.steps.find(s => s.at > S.at + 1), d = nx ? nx.at - S.at : 99, bend = Math.abs(N.angle(N.heading(S.nav, S.at), N.heading(S.nav, S.at + 25))), goal = Math.min(15, bend > 25 ? 6 : 15, 5 + d / 5); S.v += (goal - S.v) * Math.min(1, dt * 1.6); S.at = Math.min(S.nav.len, S.at + S.v * S.sim * dt); S.pos = target = N.along(S.nav, S.at); S.off = 0; lastFix = performance.now(); guide(); near(); if (S.at >= S.nav.len - 4) stop(1); }
async function track(p) {
  const s = N.snap(S.nav, p, S.at); S.off = s.off; if (s.off < 45) { S.at = s.at; S.miss = 0; } else if (S.acc < 60 && ++S.miss > 3 && !S.busy) {
    S.busy = 1; A.play('re'); A.say(T().voice.re, 1); toast('Recalculando a rota…'); const was = S.nav; try { const r = await N.routes(p, S.dest.at, S.key); if (S.nav === was) { S.nav = S.route = r[0]; S.at = shown.d = 0; S.said = {}; S.miss = 0; S.off = 0; drawRoute(); hud(); } } catch { S.miss = -4; } S.busy = 0; return;
  } if (!S.nav) return; if (S.nav.len - S.at < 25) return stop(1); guide();
}
let gsig = ''; function guide(force) {
  const r = S.nav, i = r.steps.findIndex(s => s.at > S.at + 4), s = r.steps[i] || r.steps.at(-1) || { at: r.len, icon: 'flag', text: 'Chegada ao destino' }, d = Math.max(0, s.at - S.at), n = i >= 0 && r.steps[i + 1], left = r.len - S.at, sec = r.dur * left / r.len;
  const lim = r.limits?.find(l => S.at >= l.a && S.at < l.b)?.v || 0; if (lim !== S.limit && !force) { S.limit = lim; return hud(); }
  const key = [N.fmtD(d), s.text, Math.round(sec / 20), S.sim].join(); if (key !== gsig || force) {
    gsig = key; const on = T().ui.on;
    $('#man')?.replaceChildren(h('div', { cls: 'panel man' }, ico(s.icon, on), h('div', {}, h('b', {}, N.fmtD(d)), h('p', {}, s.text))), n && n.at - s.at < 250 ? h('div', { cls: 'panel then' }, 'Depois', ico(n.icon)) : '');
    $('#eta')?.replaceChildren(h('div', { cls: 'eta' }, h('b', {}, N.fmtT(sec)), h('span', {}, `${N.fmtD(left)} · chega ${new Date(Date.now() + sec * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`)), S.sim ? h('button', { cls: 'chip', onclick: () => { S.sim = S.sim === 1 ? 3 : S.sim === 3 ? 8 : 1; guide(true); } }, `${S.sim}×`) : '', h('button', { cls: 'btn', onclick: () => { A.play('tap'); stop(); } }, 'Sair'));
  }
  const low = s.text[0]?.toLowerCase() + s.text.slice(1), far = Math.max(250, S.v * 18), close = Math.max(35, S.v * 4), k = s.at.toFixed(0);
  if (d < close) { if (!S.said[k + 'b']) { S.said[k + 'b'] = S.said[k + 'a'] = 1; A.play('turn'); if (s.icon !== 'flag') A.say(s.text, 1); } } else if (d < far && !S.said[k + 'a']) { S.said[k + 'a'] = 1; A.say(`Em ${N.sayD(d)}, ${low}`); }
}
/* ---------- alertas: meus, ao vivo e radares ---------- */
S.live = []; S.cams = [];
const all = () => [...S.mine, ...S.live, ...S.cams];
function pinsDraw(fresh) { const now = Date.now(), k = S.mine.length; S.mine = S.mine.filter(r => r.until > now); if (k !== S.mine.length) save('reports', S.mine); const ids = new Set(all().map(r => r.id)); for (const [id, m] of pins) if (fresh || !ids.has(id)) { m.remove(); pins.delete(id); } for (const r of all()) if (!pins.has(r.id)) { const a = ALERTS[r.kind]; pins.set(r.id, new maplibregl.Marker({ element: h('button', { cls: 'rp', 'aria-label': a.label, onclick: e => { e.stopPropagation(); detail(r); } }, bdg(a.icon, a.color, '')) }).setLngLat(r.at).addTo(map)); } }
const origin = r => r.src === 'live' ? 'Ao vivo · TomTom' : r.src === 'osm' ? 'OpenStreetMap' : 'Marcado por você';
const drop = r => { S.mine = S.mine.filter(x => x !== r); save('reports', S.mine); S.live = S.live.filter(x => x !== r); S.cams = S.cams.filter(x => x !== r); pinsDraw(); };
function detail(r) { A.play('tap'); sheet(ALERTS[r.kind].label, [h('p', { cls: 'note' }, [r.text, origin(r)].filter(Boolean).join(' · ')), h('button', { cls: 'btn', style: 'width:100%', onclick: () => { drop(r); close(); } }, 'Não está mais lá')]); }
function reportUI() { sheet('O que tem na via?', [h('div', { cls: 'grid' }, Object.entries(ALERTS).map(([k, a]) => h('button', { onclick: () => { S.mine.push({ id: 'm' + Date.now(), kind: k, at: [...shown.p], until: Date.now() + a.ttl * 36e5, src: 'me' }); save('reports', S.mine); S.warned?.add(S.mine.at(-1).id); pinsDraw(); close(); A.play('report'); toast(`${a.label} marcado no mapa`); } }, bdg(a.icon, a.color, ''), a.label))), h('p', { cls: 'note', style: 'margin-top:16px' }, 'Seus avisos ficam só neste celular.')]); }
S.warned = new Set();
function near() {
  if (S.v < 1) return; const head = shown.head; let hit, hd = 420; for (const r of all()) { if (S.warned.has(r.id)) continue; const d = N.dist(S.pos, r.at); if (d < hd && Math.abs(N.angle(head, N.bearing(S.pos, r.at))) < 38) { hit = r; hd = d; } }
  if (S.warn && N.dist(S.pos, S.warn.at) > 500) { S.warn = null; hud(); } if (!hit) return; S.warned.add(hit.id); S.warn = hit; A.play('alert'); A.say(T().alerts[hit.kind]); hud(); setTimeout(() => { if (S.warn === hit) { S.warn = null; hud(); } }, 12000);
}
const warnUI = () => { const r = S.warn, a = ALERTS[r.kind]; return h('div', { cls: 'panel alert' }, bdg(a.icon, a.color, ''), h('div', { style: 'flex:1' }, h('b', {}, `${a.label} a ${N.fmtD(N.dist(S.pos, r.at))}`), h('small', {}, r.text || origin(r))), h('button', { onclick: () => { drop(r); S.warn = null; hud(); } }, 'Sumiu')); };
async function loadCameras(n = 0, r = S.nav) { if (!r || S.nav !== r) return; try { const c = await N.cameras(r.line); if (S.nav === r) { S.cams = c; pinsDraw(); } } catch (e) { console.warn('radares:', e.message); if (!n) toast('Radares demorando. Vou continuar tentando.'); if (n < 8) setTimeout(() => loadCameras(n + 1, r), 30000); } }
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
    h('p', { cls: 'lab' }, 'Trânsito ao vivo'), h('p', { cls: 'note' }, S.liveErr || (S.key ? 'Chave salva. Vias coloridas, acidentes, obras e bloqueios atualizam sozinhos.' : 'Crie uma chave gratuita em developer.tomtom.com e cole aqui. Ela fica só neste celular.')), h('label', { cls: 'field' }, key), h('div', { style: 'height:12px' }), h('button', { cls: 'btn', style: 'width:100%', onclick: async () => { S.key = key.value.trim(); S.bad = 0; S.liveErr = ''; save('ttkey', S.key); if (!S.key) { S.live = []; pinsDraw(); } map.setStyle(mapStyle(S.id, T(), S.key), { diff: false }); await refreshLive(); A.play('select'); toast(!S.key ? 'Trânsito ao vivo desligado' : S.liveErr || 'Trânsito ao vivo ligado'); settings(); } }, 'Salvar chave')]);
}
dress(); recenter(); requestAnimationFrame(frame); if (first) welcome(); else { startGPS(); refreshLive(); addEventListener('pointerdown', () => A.unlock(), { once: true }); }
if ('serviceWorker' in navigator && isSecureContext && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(e => console.warn('modo offline:', e.message));
if (location.hostname === 'localhost') window.RV = { S, map, N, A, go, preview, setWorld, garage, settings, shown };
