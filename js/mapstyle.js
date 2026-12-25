// Mapa real (OpenStreetMap via OpenFreeMap) vestido com o mundo escolhido.
import { texture, badge } from './art.js';
const POI = { fuel: ['fuel', '#e0621b'], restaurant: ['food', '#d9466f'], fast_food: ['food', '#d9466f'], cafe: ['food', '#a8642f'], bar: ['food', '#8c4bd0'], hospital: ['hospital', '#e5383b'], pharmacy: ['hospital', '#1f9a6a'], parking: ['parking', '#2f6bff'], shop: ['shop', '#1a9aa8'], grocery: ['shop', '#1a9aa8'], school: ['school', '#b07a10'], college: ['school', '#b07a10'], lodging: ['hotel', '#6a55d8'], attraction: ['star', '#d99a00'], museum: ['star', '#d99a00'], stadium: ['star', '#d99a00'] };
const EMPTY = { type: 'FeatureCollection', features: [] };
const zoom = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
export function mapStyle(id, t, key) {
  const P = t.map, cls = (...c) => ['match', ['get', 'class'], c, true, false], pat = k => `pat:${id}:${k}`, omt = { source: 'omt', type: 'fill' };
  const W = { motorway: [5, .6, 12, 4, 16, 20, 19, 90], main: [7, .5, 13, 4, 16, 17, 19, 76], mid: [10, .4, 14, 5, 16, 13, 19, 62], small: [12.500, .4, 15, 5, 17, 17, 19, 48] };
  const G = [['small', ['minor', 'service'], P.road2], ['mid', ['tertiary', 'secondary'], P.road], ['main', ['primary', 'trunk'], P.major], ['motorway', ['motorway'], P.major]];
  const line = (lid, f, color, w, extra = {}) => ({ id: lid, type: 'line', source: 'omt', 'source-layer': 'transportation', filter: f, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w, ...extra } });
  const wide = (w, k) => zoom(...w.map((v, i) => i % 2 ? v * k + (k > 1 ? 1 : 0) : v));
  const glow = t.art === 'cyber' || t.art === 'neon';
  const label = { 'text-font': ['Noto Sans Bold'], 'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']] }, ink = { 'text-color': P.label, 'text-halo-color': P.halo, 'text-halo-width': 1.800 };
  const h = ['coalesce', ['get', 'render_height'], 6];
  const src = { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap · OpenMapTiles · OpenFreeMap' }, route: { type: 'geojson', data: EMPTY }, far: { type: 'geojson', data: EMPTY }, alt: { type: 'geojson', data: EMPTY }, props: { type: 'geojson', data: EMPTY } };
  const live = [];
  if (key) { src.flow = { type: 'raster', tileSize: 256, maxzoom: 20, tiles: [`https://api.tomtom.com/traffic/map/4/tile/flow/relative0/{z}/{x}/{y}.png?tileSize=256&key=${encodeURIComponent(key)}`], attribution: 'Trânsito © TomTom' }; live.push({ id: 'flow', type: 'raster', source: 'flow', paint: { 'raster-opacity': .85 } }); }
  return {
    version: 8, sources: src, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sky: { 'sky-color': P.sky, 'horizon-color': P.horizon, 'fog-color': P.fog, 'sky-horizon-blend': .8, 'horizon-fog-blend': .6, 'fog-ground-blend': .75 },
    light: { anchor: 'viewport', color: '#ffffff', intensity: t.art === 'cyber' ? .15 : .32, position: [1.300, 210, 35] },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-pattern': pat('land') } },
      { ...omt, id: 'grass', 'source-layer': 'landcover', filter: cls('grass', 'farmland', 'wetland'), paint: { 'fill-pattern': pat('grass') } },
      { ...omt, id: 'park', 'source-layer': 'park', paint: { 'fill-pattern': pat('grass') } },
      { ...omt, id: 'pitch', 'source-layer': 'landuse', filter: cls('pitch', 'cemetery', 'playground', 'stadium'), paint: { 'fill-pattern': pat('grass') } },
      { ...omt, id: 'wood', 'source-layer': 'landcover', filter: cls('wood'), paint: { 'fill-pattern': pat('wood') } },
      { ...omt, id: 'sand', 'source-layer': 'landcover', filter: cls('sand', 'rock', 'ice'), paint: { 'fill-pattern': pat('sand') } },
      { ...omt, id: 'water', 'source-layer': 'water', paint: { 'fill-pattern': pat('water') } },
      { id: 'river', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': P.water, 'line-width': zoom(9, 1, 16, 8, 19, 26) } },
      { ...omt, id: 'aero', 'source-layer': 'aeroway', paint: { 'fill-color': P.road2, 'fill-opacity': .6 } },
      line('path', cls('path', 'track'), P.path, zoom(14, 1, 19, 12), { 'line-dasharray': [2, 1.500] }),
      line('rail', cls('rail', 'transit'), P.rail, zoom(11, .8, 19, 10), { 'line-dasharray': [1, .6] }),
      ...G.map(([w, c]) => line('case-' + w, cls(...c), w === 'motorway' && glow ? P.water2 : P.casing, wide(W[w], 1.220))),
      ...G.map(([w, c, col]) => line('road-' + w, cls(...c), col, wide(W[w], 1))),
      ...G.slice(1).map(([w, c]) => ({ ...line('mark-' + w, cls(...c), t.art === 'cyber' ? P.win : t.art === 'neon' ? '#ffd873' : '#ffffff', zoom(14, .5, 19, 3.500), { 'line-dasharray': [6, 7], 'line-opacity': .75 }), minzoom: 14 })),
      ...live,
      { id: 'roadname', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 13, layout: { ...label, 'symbol-placement': 'line', 'text-size': zoom(13, 11, 18, 17) }, paint: ink },
      { id: 'buildings', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14, filter: ['!=', ['get', 'hide_3d'], true], paint: { 'fill-extrusion-pattern': ['step', ['%', h, 3], pat('b0'), 1, pat('b1'), 2, pat('b2')], 'fill-extrusion-height': ['*', ['min', h, 50], .34], 'fill-extrusion-base': ['*', ['coalesce', ['get', 'render_min_height'], 0], .34], 'fill-extrusion-opacity': .93 } },
      { id: 'props', type: 'fill-extrusion', source: 'props', minzoom: 14.500, paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 1 } },
      { id: 'alt', type: 'line', source: 'alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': P.route, 'line-opacity': .45, 'line-width': zoom(8, 4, 16, 12, 19, 40) } },
      ...['far', 'route'].map(source => ({ id: source + '-case', type: 'line', source, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': t.art === 'cyber' ? P.route2 : '#ffffff', 'line-width': zoom(8, 8, 16, 20, 19, 62), 'line-blur': glow ? 3 : 0 } })),
      ...['far', 'route'].map(source => ({ id: source, type: 'line', source, layout: { 'line-join': 'round' }, paint: { 'line-pattern': pat('route'), 'line-width': zoom(8, 5, 16, 14, 19, 46) } })),
      { id: 'poi', type: 'symbol', source: 'omt', 'source-layer': 'poi', minzoom: 15, filter: ['step', ['zoom'], ...[25, 16, 90, 17, 5000].map((v, i) => i % 2 ? v : ['all', ['match', ['get', 'class'], Object.keys(POI), true, false], ['has', 'name'], ['<=', ['get', 'rank'], v]])], layout: { ...label, 'icon-image': ['concat', `poi:${id}:`, ['get', 'class']], 'icon-size': .62, 'text-size': 11, 'text-offset': [0, 1.500], 'text-anchor': 'top', 'text-optional': true, 'text-max-width': 8, 'icon-padding': 8 }, paint: ink },
      { id: 'place', type: 'symbol', source: 'omt', 'source-layer': 'place', maxzoom: 15.500, filter: cls('city', 'town', 'village', 'suburb', 'neighbourhood', 'state'), layout: { ...label, 'text-size': ['match', ['get', 'class'], 'city', 22, 'town', 17, 'state', 15, 13], 'text-transform': ['match', ['get', 'class'], ['suburb', 'neighbourhood'], 'uppercase', 'none'] }, paint: { ...ink, 'text-halo-width': 2.400 } }
    ]
  };
}
export function supplyImages(map, themes, current) {
  const add = (id, t, name) => { const c = texture(t, name); map.addImage(`pat:${id}:${name}`, c.getContext('2d').getImageData(0, 0, c.width, c.height), { pixelRatio: name === 'route' ? 2 : 1 }); };
  map.on('style.load', () => { const id = current(); for (const n of ['land', 'grass', 'wood', 'water', 'sand', 'b0', 'b1', 'b2', 'route']) if (!map.hasImage(`pat:${id}:${n}`)) add(id, themes[id], n); });
  map.on('styleimagemissing', e => {
    const [k, id, name] = e.id.split(':'), t = themes[id]; if (!t || map.hasImage(e.id)) return; let c;
    if (k === 'pat') return add(id, t, name); if (k === 'poi' && POI[name]) c = badge(POI[name][0], t.art, POI[name][1], 96); else return;
    map.addImage(e.id, c.getContext('2d').getImageData(0, 0, c.width, c.height), { pixelRatio: 2 });
  });
}
// Árvores 3D plantadas em parques e matas reais
const inside = (p, rings) => { let r = false; for (const g of rings) for (let i = 0, j = g.length - 1; i < g.length; j = i++) if ((g[i][1] > p[1]) !== (g[j][1] > p[1]) && p[0] < (g[j][0] - g[i][0]) * (p[1] - g[i][1]) / (g[j][1] - g[i][1]) + g[i][0]) r = !r; return r; };
let sig = '';
export function plant(map, t, force) {
  if (map.getZoom() < 14.500 || !map.getSource('props')) return; const c = map.getCenter(), my = 1 / 111320, mx = my / Math.cos(c.lat * Math.PI / 180), gap = t.tree.gap, gx = gap * mx, gy = gap * my, R = 620;
  const s = [t.name, Math.round(c.lng / gx / 5), Math.round(c.lat / gy / 5)].join(); if (s === sig && !force) return;
  const seen = new Set(), out = []; let n = 0;
  for (const [sl, f] of [['park', null], ['landcover', ['match', ['get', 'class'], ['wood', 'grass'], true, false]]]) for (const ft of map.querySourceFeatures('omt', { sourceLayer: sl, ...(f && { filter: f }) })) {
    const polys = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.type === 'MultiPolygon' ? ft.geometry.coordinates : [];
    for (const rings of polys) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const [x, y] of rings[0]) { a = Math.min(a, x); d = Math.max(d, x); b = Math.min(b, y); e = Math.max(e, y); }
      a = Math.max(a, c.lng - R * mx); d = Math.min(d, c.lng + R * mx); b = Math.max(b, c.lat - R * my); e = Math.min(e, c.lat + R * my);
      for (let i = Math.ceil(a / gx); i * gx < d; i++) for (let j = Math.ceil(b / gy); j * gy < e; j++) {
        const k = i + ',' + j; if (n > 650 || seen.has(k)) continue; const q = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, x = (i + (q - .5) * .7) * gx, y = (j + ((q * 7) % 1 - .5) * .7) * gy;
        if (q < .22 || !inside([x, y], rings)) continue; seen.add(k); n++; const z = .8 + q * .6;
        for (const p of t.tree.parts) {
          const star = p[0] === 'star', sq = p[0] === 'sq', [r, lo, hi] = star || sq ? p.slice(1) : p, m = star ? 14 : sq ? 4 : p[3], pts = [];
          for (let u = 0; u <= m; u++) { const an = (u % m) / m * Math.PI * 2 + (sq ? Math.PI / 4 : q * 6), rad = r * z * (sq ? 1.200 : star && u % 2 ? .3 : 1); pts.push([x + Math.cos(an) * rad * mx, y + Math.sin(an) * rad * my]); }
          out.push({ type: 'Feature', properties: { b: lo * z, h: hi * z, c: p.at(-1) }, geometry: { type: 'Polygon', coordinates: [pts] } });
        }
      }
    }
  }
  sig = s; map.getSource('props').setData({ type: 'FeatureCollection', features: out });
}
export const poiLook = c => POI[c] || ['star', '#d99a00'];
