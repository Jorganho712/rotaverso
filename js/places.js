// Busca só na região, detalhes e fotos reais dos lugares.
import { dist, get } from './nav.js';
const KEY = { fuel: ['Posto', 'fuel', 'posto', 'amenity:fuel', 7311], market: ['Mercado', 'shop', 'mercado', 'shop:supermarket', 7332], pharmacy: ['Farmácia', 'hospital', 'farmacia', 'amenity:pharmacy', 7326], food: ['Comida', 'food', 'restaurante', 'amenity:restaurant', 7315], parking: ['Estacionar', 'parking', 'estacionamento', 'amenity:parking', 7369], hospital: ['Hospital', 'hospital', 'hospital', 'amenity:hospital', 7321] };
export const CATS = Object.entries(KEY).map(([id, [label, icon]]) => ({ id, label, icon }));
const box = ([x, y], km) => { const a = km / 111, b = a / Math.cos(y * Math.PI / 180); return [x - b, y - a, x + b, y + a].map(v => v.toFixed(3)).join(); };
let home; const country = async ([x, y]) => home ??= await get(`https://photon.komoot.io/reverse?lat=${y.toFixed(1)}&lon=${x.toFixed(1)}`, { ms: 6000 }).then(j => j.features[0]?.properties.countrycode || null).catch(() => undefined);
const fromPhoton = (j, at) => j.features.map(f => { const p = f.properties, st = [p.street, p.housenumber].filter(Boolean).join(', '); return { name: p.name || st || 'Local', sub: [...new Set([p.name ? st : '', p.district, p.city, p.state])].filter(Boolean).join(' · '), at: f.geometry.coordinates, osm: p.osm_type + p.osm_id, cc: p.countrycode, d: dist(at, f.geometry.coordinates) }; });
const photon = async (q, at, km, tag, limit = 15) => fromPhoton(await get(`https://photon.komoot.io/api/?limit=${limit}&q=${encodeURIComponent(q)}&lat=${at[1].toFixed(2)}&lon=${at[0].toFixed(2)}${km ? '&bbox=' + box(at, km) : ''}${tag ? '&osm_tag=' + tag : ''}`), at);
export const fromTomTom = (j, at) => (j.results || []).map(r => ({ name: r.poi?.name || r.address?.freeformAddress || 'Local', sub: r.address?.freeformAddress || '', at: [r.position.lon, r.position.lat], phone: r.poi?.phone, d: dist(at, [r.position.lon, r.position.lat]) }));
const tomtom = async (q, at, km, key, cat) => fromTomTom(await get(`https://api.tomtom.com/search/2/${cat ? 'categorySearch' : 'search'}/${encodeURIComponent(q)}.json?key=${encodeURIComponent(key)}&lat=${at[1].toFixed(4)}&lon=${at[0].toFixed(4)}&radius=${km * 1000}&limit=15&language=pt-BR${cat ? '&categorySet=' + cat : '&typeahead=true'}`), at);
const tidy = l => { const s = new Set(); return l.sort((a, b) => a.d - b.d).filter(p => { const k = p.name.toLowerCase() + Math.round(p.at[0] * 900) + Math.round(p.at[1] * 900); return !s.has(k) && s.add(k); }).slice(0, 12); };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const full = (q, l) => { const w = norm(q).split(/[^a-z0-9]+/).filter(x => x.length > 2 && !/^\d+$/.test(x)); return l.filter(p => { const t = norm(p.name + ' ' + p.sub); return w.every(x => t.includes(x)); }); };
// Procura por perto. Só vai mais longe se não achar nada ou se você escrever outra cidade; nunca sai do seu país.
export async function search(q, at, key) {
  let loc; for (const km of [30, 120]) { const r = (await Promise.all([photon(q, at, km), key ? tomtom(q, at, km, key).catch(() => []) : []])).flat().filter(p => p.d < km * 1400); if (r.length && (full(q, r).length || !/\s/.test(q.trim()))) return { list: tidy(r), far: km > 30 }; if (r.length && !loc) loc = r; }
  const cc = await country(at), r = (await photon(q, at, 0, '', 30)).filter(p => cc ? p.cc === cc : p.d < 6e5), hit = full(q, r); return hit.length || !loc ? { list: tidy(hit.length ? hit : r), far: true } : { list: tidy(loc), far: false };
}
export async function category(id, at, key) {
  const [, , q, tag, cat] = KEY[id]; for (const km of [6, 25]) { const r = (await Promise.all([photon(q, at, km, tag).catch(() => []), photon(q, at, km, tag.replace('shop:supermarket', 'shop:convenience'), 8).catch(() => []), key ? tomtom(q, at, km, key, cat).catch(() => []) : []])).flat(); if (r.length > 2 || km === 25) return { list: tidy(r), far: false }; }
}
// id do mapa: número do OSM + 1 dígito com o tipo
export const osmId = id => { const n = Math.floor(id / 10), t = { 1: 'N', 2: 'W', 3: 'R' }[id % 10]; return n > 0 && t ? t + n : null; };
const plain = h => { const d = new DOMParser().parseFromString(h || '', 'text/html'); return d.body.textContent.trim().slice(0, 60); };
const API = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&iiurlwidth=640&iiextmetadatafilter=Artist%7CLicenseShortName&';
const pics = j => Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => p.imageinfo?.[0]).filter(i => i?.thumburl && /jpe?g|png|webp/.test(i.mime)).map(i => ({ src: i.thumburl, page: i.descriptionurl, by: [plain(i.extmetadata?.Artist?.value), i.extmetadata?.LicenseShortName?.value].filter(Boolean).join(' · ') }));
export async function details(osm) {
  const t = { N: 'node', W: 'way', R: 'relation' }[osm?.[0]]; if (!t) return {}; const g = (await get(`https://api.openstreetmap.org/api/0.6/${t}/${osm.slice(1)}.json`, { ms: 9000 })).elements[0].tags || {};
  const web = g.website || g['contact:website'] || ''; return { sub: [[g['addr:street'], g['addr:housenumber']].filter(Boolean).join(', '), g['addr:suburb'], g['addr:city']].filter(Boolean).join(' · '), hours: g.opening_hours, phone: g.phone || g['contact:phone'], web: /^https?:\/\//i.test(web) ? web : '', wikidata: /^Q\d+$/.test(g.wikidata || '') ? g.wikidata : '', file: /^File:/.test(g.wikimedia_commons || '') ? g.wikimedia_commons : '' };
}
export async function photos(at, info = {}) {
  const own = []; let file = info.file; if (!file && info.wikidata) try { const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&property=P18&entity=${info.wikidata}`, { ms: 8000 }), v = j.claims?.P18?.[0]?.mainsnak?.datavalue?.value; if (v) file = 'File:' + v; } catch { }
  const [a, b] = await Promise.all([file ? get(API + 'titles=' + encodeURIComponent(file), { ms: 9000 }).then(pics).catch(() => []) : [], get(API + `generator=geosearch&ggsnamespace=6&ggsradius=120&ggslimit=8&ggscoord=${at[1].toFixed(5)}%7C${at[0].toFixed(5)}`, { ms: 9000 }).then(pics).catch(() => [])]);
  own.push(...a); return { own, near: b.filter(p => !own.some(o => o.page === p.page)) };
}
const DAY = { Mo: 'seg', Tu: 'ter', We: 'qua', Th: 'qui', Fr: 'sex', Sa: 'sáb', Su: 'dom', PH: 'feriados', off: 'fechado' };
export const hoursPt = h => h === '24/7' ? 'Aberto 24 horas' : h.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, m => DAY[m]).replace(/;\s*/g, ' · ');
