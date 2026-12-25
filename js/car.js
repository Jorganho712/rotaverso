// Garagem: 3 carros originais por mundo, montados com peças simples.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { rng, shade } from './art.js';

export const MODELS = {
  neon: [['cupe', 'Cupê Maré'], ['aberto', 'Conversível'], ['muscle', 'V8 Clássico']],
  voxel: [['jipe', 'Jipe Cubo'], ['vagao', 'Vagonete'], ['carga', 'Cargueiro']],
  toy: [['mini', 'Pecinha'], ['picape', 'Picape'], ['bus', 'Busão']],
  toon: [['buggy', 'Buggy'], ['van', 'Van Tática'], ['monstro', 'Rodão']],
  kart: [['kart', 'Kart'], ['foguete', 'Foguetinho'], ['banheira', 'Banheira']],
  cyber: [['cunha', 'Cunha'], ['plana', 'Planador'], ['blinda', 'Blindado']]
};
export const WHEELS = ['Lisa', 'Raiada', 'Off-road'];
export const EXTRAS = [['none', 'Nenhum'], ['wing', 'Aerofólio'], ['rack', 'Bagageiro'], ['flag', 'Bandeira'], ['turbo', 'Turbo'], ['board', 'Prancha']];
export const COLORS = ['#ff3b5c', '#ff8a1f', '#ffd22e', '#43c463', '#19b8c9', '#2f6bff', '#8c4bff', '#ff6fb8', '#f5f5f7', '#8b93a3', '#23262e'];
export const GLOWS = ['', '#ff3bd0', '#22e6ff', '#7dff3b', '#ffb01f', '#8c4bff'];
export const DEFAULTS = {
  neon: { model: 'cupe', color: '#ff6fb8', color2: '#19b8c9', wheel: 1, extra: 'wing', glow: '#ff3bd0', plate: 'COSTA' },
  voxel: { model: 'jipe', color: '#43c463', color2: '#8b93a3', wheel: 2, extra: 'rack', glow: '', plate: 'CUBO' },
  toy: { model: 'mini', color: '#ff3b5c', color2: '#ffd22e', wheel: 0, extra: 'none', glow: '', plate: 'PECA 1' },
  toon: { model: 'buggy', color: '#ff8a1f', color2: '#8c4bff', wheel: 2, extra: 'flag', glow: '', plate: 'ILHA' },
  kart: { model: 'kart', color: '#19b8c9', color2: '#ffd22e', wheel: 0, extra: 'turbo', glow: '', plate: 'DOCE' },
  cyber: { model: 'cunha', color: '#23262e', color2: '#22e6ff', wheel: 0, extra: 'none', glow: '#22e6ff', plate: 'S-88' }
};
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function buildCar(style, cfg) {
  const g = new THREE.Group(), wheels = [], spin = [];
  const M = (color, o = {}) => {
    if (o.emit) return new THREE.MeshBasicMaterial({ color });
    if (o.glass) return new THREE.MeshStandardMaterial({ color: style === 'cyber' ? '#0b2a3a' : '#22344f', roughness: .1, metalness: .3 });
    if (style === 'voxel') { const map = tex(8, 8, x => { const r = rng(7); for (let i = 0; i < 64; i++) { x.fillStyle = shade(color, (r() - .5) * .3); x.fillRect(i % 8, i >> 3, 1, 1); } }); map.magFilter = map.minFilter = THREE.NearestFilter; return new THREE.MeshLambertMaterial({ map }); }
    if (style === 'toon' || style === 'kart') return new THREE.MeshToonMaterial({ color });
    if (style === 'toy') return new THREE.MeshPhongMaterial({ color, shininess: 90, specular: '#777777' });
    return new THREE.MeshStandardMaterial({ color, roughness: style === 'cyber' ? .45 : .22, metalness: .25 });
  };
  const A = M(cfg.color), B = M(cfg.color2), GL = M('', { glass: 1 }), DK = M('#22242c'), LT = M('#fff6cf', { emit: 1 }), RD = M('#ff2b3d', { emit: 1 }), CH = M('#d5dae2'), E2 = M(cfg.color2, { emit: 1 });
  const black = new THREE.MeshBasicMaterial({ color: '#141a36', side: THREE.BackSide }), edge = new THREE.LineBasicMaterial({ color: cfg.color2 });
  const add = (geo, m, x, y, z, parent = g) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o);
    if ((style === 'toon' || style === 'kart') && m !== LT && m !== RD) { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new THREE.Vector3()), k = new THREE.Mesh(geo, black); k.scale.set((s.x + .1) / s.x, (s.y + .1) / s.y, (s.z + .1) / s.z); o.add(k); }
    if (style === 'cyber' && (m === A || m === DK || m === GL)) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edge));
    return o;
  };
  const stud = (x, y, z, m) => add(new THREE.CylinderGeometry(.17, .17, .12, 14), m, x, y + .06, z);
  const box = (w, h, l, x, y, z, m, studs) => { const o = add(new THREE.BoxGeometry(w, h, l), m, x, y, z); if (studs && style === 'toy') for (let i = -(w / 2) + .3; i < w / 2 - .1; i += .5) for (let j = -(l / 2) + .3; j < l / 2 - .1; j += .5) stud(x + i, y + h / 2, z + j, m); return o; };
  const cyl = (r, r2, h, x, y, z, m, rx = 0, seg = 18) => { const o = add(new THREE.CylinderGeometry(r, r2, h, seg), m, x, y, z); o.rotation.x = rx; return o; };
  const ball = (r, x, y, z, m) => add(new THREE.SphereGeometry(r, 18, 12), m, x, y, z);
  // perfil lateral [z, y] extrudado na largura
  const prof = (pts, w, m, bev = .07) => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), b = style === 'cyber' ? 0 : bev;
    const e = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
    e.rotateY(-Math.PI / 2); e.computeBoundingBox(); const c = e.boundingBox.getCenter(new THREE.Vector3()); e.translate(-c.x, -c.y, -c.z); return add(e, m, 0, c.y, c.z);
  };
  const wheel = (x, z, r, w) => {
    if (+cfg.wheel === 2) { r *= 1.18; w *= 1.2; } const h = new THREE.Group(); h.position.set(x, r, z); g.add(h); const side = Math.sign(x);
    if (style === 'voxel') { add(new THREE.BoxGeometry(w, r * 1.8, r * 1.8), DK, 0, 0, 0, h); add(new THREE.BoxGeometry(.06, r * .8, r * .8), cfg.wheel == 1 ? B : CH, side * w / 2, 0, 0, h); }
    else {
      const t = new THREE.CylinderGeometry(r, r, w, +cfg.wheel === 2 ? 10 : 22); t.rotateZ(Math.PI / 2); add(t, DK, 0, 0, 0, h);
      const d = new THREE.CylinderGeometry(r * .62, r * .62, .07, 18); d.rotateZ(Math.PI / 2); add(d, +cfg.wheel === 1 ? DK : style === 'cyber' ? E2 : CH, side * w / 2, 0, 0, h);
      if (+cfg.wheel === 1) for (let i = 0; i < 3; i++) { const o = add(new THREE.BoxGeometry(.06, r * 1.35, r * .2), B, side * (w / 2 + .04), 0, 0, h); o.rotation.x = i * Math.PI / 3; }
    }
    wheels.push([h, r]);
  };
  const four = (x, zf, zr, r, w) => { for (const s of [-1, 1]) { wheel(s * x, zf, r, w); wheel(s * x, zr, r, w); } };
  const lights = (x, y, zf, zr, w = .4, h = .16) => { for (const s of [-1, 1]) { box(w, h, .08, s * x, y, zf, LT); box(w, h, .08, s * x, y, zr, RD); } };
  const pilot = (y, z) => { cyl(.3, .4, .6, 0, y, z, B); ball(.36, 0, y + .62, z, A); box(.5, .2, .1, 0, y + .64, z - .33, GL); };
  let an = { roof: 1.45, rz: .4, rear: 1, end: 2.1, w: 1.6 };

  ({
    cupe() { prof([[-2.15, .32], [-2.15, .62], [-1, .9], [1.8, 1.02], [2.15, .85], [2.1, .32]], 1.8, A); prof([[-1, .85], [-.15, 1.36], [.8, 1.38], [1.75, .98]], 1.42, GL); box(1.2, .06, .95, 0, 1.42, .35, A); box(1.84, .1, 3, 0, .4, 0, B); lights(.6, .68, -2.14, 2.18, .42, .12); four(.86, -1.3, 1.3, .38, .3); an.roof = 1.45; },
    aberto() { prof([[-2.2, .35], [-2.2, .75], [-.9, .95], [2, .98], [2.2, .8], [2.15, .35]], 1.8, A); box(1.4, .1, 1.7, 0, 1.02, .35, DK); const w = box(1.4, .45, .06, 0, 1.24, -.62, GL); w.rotation.x = .5; for (const s of [-.36, .36]) { box(.5, .5, .18, s, 1.22, .55, B); box(.5, .12, .5, s, 1.08, .25, B); } lights(.62, .72, -2.24, 2.24); four(.86, -1.35, 1.3, .38, .3); an.roof = 1.45; an.rz = 1; },
    muscle() { prof([[-2.3, .4], [-2.3, .88], [-.7, 1], [2.2, 1], [2.3, .8], [2.25, .4]], 1.9, A); prof([[-.65, .95], [-.15, 1.5], [1, 1.5], [1.7, .98]], 1.5, GL); box(1.35, .07, 1.1, 0, 1.54, .42, B); box(.7, .16, .9, 0, 1.03, -1.35, B); for (const s of [-.3, .3]) box(.16, .03, 1.2, s, 1.01, 1.7, B); box(1.95, .14, .16, 0, .5, -2.33, CH); lights(.68, .76, -2.34, 2.34, .3, .22); four(.9, -1.4, 1.35, .42, .36); an.roof = 1.58; an.end = 2.3; },
    jipe() { box(1.8, .7, 3.6, 0, .85, 0, A); box(1.6, .7, 1.7, 0, 1.55, .5, GL); box(1.8, .16, 1.9, 0, 1.96, .5, A); for (const s of [-.8, .8]) for (const z of [-.35, 1.35]) box(.16, .7, .16, s, 1.55, z, A); box(1.9, .24, .2, 0, .6, -1.9, B); lights(.6, .95, -1.82, 1.82, .36, .3); four(.9, -1.15, 1.15, .45, .36); an = { roof: 2.04, rz: .5, rear: 1.25, end: 1.8, w: 1.7 }; },
    vagao() { box(1.7, .16, 3, 0, .6, 0, DK); for (const s of [-.85, .85]) box(.16, 1, 3, s, 1.1, 0, A); for (const z of [-1.5, 1.5]) box(1.86, 1, .16, 0, 1.1, z, A); box(1.9, .16, 3.2, 0, 1.3, 0, B).scale.y = .8; box(1.45, .3, 2.7, 0, 1.4, 0, M('#6d4a2c')); lights(.55, 1, -1.6, 1.6, .3, .3); four(.75, -.95, .95, .4, .24); an = { roof: 1.58, rz: 0, rear: 1.6, end: 1.5, w: 1.7 }; },
    carga() { box(1.8, 1.4, 1.2, 0, 1.3, -1.3, A); box(1.5, .5, .1, 0, 1.6, -1.92, GL); box(.1, .5, .7, .9, 1.6, -1.3, GL); box(.1, .5, .7, -.9, 1.6, -1.3, GL); box(1.9, 1.3, 2.4, 0, 1.4, .7, B); box(1.96, .16, 2.46, 0, 1.6, .7, A); box(1.6, .2, 3.8, 0, .6, 0, DK); lights(.6, .85, -1.94, 1.94, .36, .26); four(.85, -1.2, 1.2, .45, .36); an = { roof: 2.06, rz: .7, rear: 2.05, end: 1.9, w: 1.8 }; },
    mini() { box(1.8, .5, 3.4, 0, .75, 0, A, 1); box(1.5, .55, 1.6, 0, 1.27, .3, GL); box(1.6, .22, 1.7, 0, 1.65, .3, B, 1); lights(.55, .8, -1.72, 1.72, .32, .24); four(.88, -1.05, 1.05, .42, .34); an = { roof: 1.86, rz: .3, rear: 1.05, end: 1.7, w: 1.6 }; },
    picape() { box(1.8, .5, 3.9, 0, .8, 0, A, 1); box(1.6, .6, 1.2, 0, 1.35, -.35, GL); box(1.7, .22, 1.3, 0, 1.74, -.35, A, 1); for (const s of [-.82, .82]) box(.16, .5, 1.6, s, 1.3, 1.1, B); box(1.8, .5, .16, 0, 1.3, 1.87, B); lights(.55, .85, -1.97, 1.97, .32, .24); four(.88, -1.25, 1.25, .46, .36); an = { roof: 1.95, rz: -.35, rear: 1.55, end: 1.9, w: 1.7 }; },
    bus() { box(1.9, .8, 4.2, 0, .95, 0, A); box(1.8, .6, 4, 0, 1.62, 0, GL); for (const z of [-1.3, 0, 1.3]) box(1.92, .62, .16, 0, 1.62, z, A); box(1.95, .3, 4.2, 0, 2.05, 0, B, 1); box(1.94, .12, 4.22, 0, 1.1, 0, B); lights(.6, .8, -2.12, 2.12, .34, .24); four(.9, -1.35, 1.35, .44, .34); an = { roof: 2.3, rz: 0, rear: 2.2, end: 2.1, w: 1.8 }; },
    buggy() { prof([[-2, .5], [-1.9, .9], [-.6, 1.05], [1.6, 1.1], [1.9, .8], [1.7, .5]], 1.3, A); for (const s of [-.6, .6]) { box(.1, .9, .1, s, 1.45, -.4, B); box(.1, .9, .1, s, 1.45, .95, B); box(.1, .1, 1.45, s, 1.9, .27, B); } box(1.3, .1, .1, 0, 1.9, -.4, B); box(1.3, .1, .1, 0, 1.9, .95, B); pilot(1.15, .4); lights(.42, .85, -2.02, 1.95, .28, .22); four(1, -1.3, 1.25, .52, .44); an = { roof: 1.96, rz: .27, rear: 1.2, end: 1.85, w: 1.5 }; },
    van() { prof([[-2.1, .45], [-2.1, 1.05], [-1.5, 1.25], [-.95, 2], [2, 2.05], [2.1, .45]], 1.8, A, .12); box(1.84, .24, 3.9, 0, .95, 0, B); const w = box(1.4, .72, .08, 0, 1.6, -1.32, GL); w.rotation.x = .63; for (const z of [-.3, .9]) box(1.86, .42, .8, 0, 1.55, z, GL); lights(.6, .85, -2.16, 2.16, .34, .24); four(.9, -1.35, 1.3, .48, .38); an = { roof: 2.15, rz: .5, rear: 2.05, end: 2.1, w: 1.8 }; },
    monstro() { prof([[-1.9, 1], [-1.9, 1.5], [-.7, 1.6], [1.9, 1.6], [1.9, 1]], 1.6, A, .1); prof([[-.7, 1.55], [-.3, 2.15], [.7, 2.15], [1, 1.55]], 1.35, GL); box(1.3, .1, .95, 0, 2.2, .2, B); box(1, .3, 3, 0, .85, 0, DK); lights(.5, 1.28, -2, 2, .34, .26); four(1.05, -1.25, 1.25, .68, .6); an = { roof: 2.25, rz: .2, rear: 1.7, end: 1.9, w: 1.6 }; },
    kart() { prof([[-1.9, .28], [-1.7, .6], [-.6, .72], [.9, .66], [1.4, .9], [1.6, .3]], 1, A, .1); box(1.9, .22, .5, 0, .36, -1.75, B); for (const s of [-.75, .75]) box(.42, .32, 1.3, s, .42, .05, B); box(.9, .8, .18, 0, 1, .95, DK); pilot(.9, .55); lights(.55, .42, -2.03, 1.72, .3, .16); four(.95, -1.15, 1.15, .42, .42); an = { roof: 1.05, rz: 1.1, rear: 1, end: 1.6, w: 1.5 }; },
    foguete() { cyl(.62, .62, 2.4, 0, .85, .2, A, Math.PI / 2); add(new THREE.ConeGeometry(.62, 1.1, 18), B, 0, .85, -1.55).rotation.x = -Math.PI / 2; cyl(.42, .6, .4, 0, .85, 1.55, DK, Math.PI / 2); for (const s of [-1, 1]) { const f = box(.7, .1, .8, s * .8, .95, 1, B); f.rotation.z = s * .35; } box(.1, .8, .8, 0, 1.6, 1, B); pilot(1.15, -.15); four(.92, -.95, 1.05, .4, .36); an = { roof: 1.45, rz: .5, rear: 1.5, end: 1.75, w: 1.5 }; },
    banheira() { prof([[-1.8, 1.15], [-1.6, .45], [1.6, .45], [1.9, 1.35], [1.6, 1.15]], 1.6, A, .12); box(1.35, .16, 2.6, 0, 1.12, 0, M('#8fdcff')); for (const [a, b, r] of [[-.4, -.9, .3], [.3, -.7, .36], [-.35, -.3, .24], [.4, .7, .28], [-.4, .9, .32]]) ball(r, a, 1.25, b, M('#ffffff')); cyl(.07, .07, .6, 0, 1.45, -1.7, CH); box(.12, .12, .5, 0, 1.75, -1.5, CH); pilot(1.2, .3); lights(.5, .75, -1.85, 1.9, .3, .2); four(.9, -1.05, 1.1, .4, .36); an = { roof: 1.35, rz: 1.5, rear: 1.4, end: 1.8, w: 1.5 }; },
    cunha() { prof([[-2.2, .35], [-2.2, .5], [.3, 1.42], [2.1, 1], [2.1, .35]], 1.8, A); prof([[-1.05, .95], [.25, 1.47], [1.2, 1.24], [.4, .9]], 1.5, GL); box(1.6, .06, .08, 0, .56, -2.2, LT); box(1.6, .08, .08, 0, .85, 2.13, RD); four(.86, -1.35, 1.3, .42, .32); an = { roof: 1.45, rz: .4, rear: 1.05, end: 2.1, w: 1.6 }; },
    plana() { prof([[-2.3, .7], [-1, .95], [1.6, 1.05], [2.1, .8], [1.7, .55], [-1.6, .5]], 1.5, A); prof([[-1, .92], [-.2, 1.35], [.8, 1.32], [1.4, 1]], 1.1, GL); for (const s of [-1, 1]) for (const z of [-1.2, 1.2]) { cyl(.48, .42, .2, s * .95, .5, z, DK); cyl(.34, .34, .05, s * .95, .38, z, E2); } box(1.1, .07, .08, 0, .78, -2.2, LT); box(1.2, .08, .08, 0, .82, 2.08, RD); g.userData.hover = 1; an = { roof: 1.38, rz: .3, rear: 1.05, end: 2, w: 1.5 }; },
    blinda() { prof([[-2, .5], [-2.1, 1], [-1.1, 1.3], [-.6, 1.9], [1.5, 1.9], [2.1, 1.3], [2, .5]], 1.9, A); box(1.5, .3, .08, 0, 1.6, -.92, GL).rotation.x = .7; box(1.94, .24, 1.6, 0, 1.55, .4, GL); box(1.7, .08, .1, 0, 1.02, -2.12, LT); box(1.7, .1, .1, 0, 1.05, 2.12, RD); four(.95, -1.3, 1.3, .52, .42); an = { roof: 1.92, rz: .5, rear: 1.8, end: 2.05, w: 1.8 }; }
  }[cfg.model] || (() => {}))();

  ({
    wing() { for (const s of [-.55, .55]) box(.1, .4, .14, s, an.rear + .2, an.end - .25, DK); box(an.w, .1, .5, 0, an.rear + .44, an.end - .2, B); },
    rack() { box(1.2, .08, 1.1, 0, an.roof + .08, an.rz, DK); box(.6, .36, .5, -.22, an.roof + .3, an.rz - .15, B); box(.45, .26, .6, .34, an.roof + .25, an.rz + .1, A); },
    flag() { cyl(.035, .035, 1.8, .6, an.rear + .8, an.end - .2, CH); const f = box(.05, .45, .75, .6, an.rear + 1.45, an.end + .2, B); spin.push(t => f.rotation.y = Math.sin(t * 6) * .3); },
    turbo() { for (const s of [-.35, .35]) { cyl(.17, .2, .4, s, .55, an.end + .1, CH, Math.PI / 2); const f = add(new THREE.ConeGeometry(.15, .8, 10), M('#ffb01f', { emit: 1 }), s, .55, an.end + .6); f.rotation.x = Math.PI / 2; spin.push((t, v) => f.scale.setScalar(.25 + Math.min(v / 14, 1) * (.8 + Math.sin(t * 40) * .2))); } },
    board() { const o = add(new THREE.CapsuleGeometry(.3, 2, 4, 12), B, 0, an.roof + .16, an.rz); o.rotation.x = Math.PI / 2; o.scale.z = .22; },
    none() {}
  }[cfg.extra] || (() => {}))();

  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95, .32), new THREE.MeshBasicMaterial({ map: tex(192, 64, x => { x.fillStyle = '#f7f7f2'; x.fillRect(0, 0, 192, 64); x.fillStyle = cfg.color2; x.fillRect(0, 0, 192, 10); x.fillStyle = '#181b25'; x.font = '800 42px system-ui'; x.textAlign = 'center'; x.fillText((cfg.plate || '').toUpperCase(), 96, 53, 180); }) }));
  pl.position.set(0, .58, an.end + .2); g.add(pl);
  const blob = (color, w, a, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(64, 64, x => { const q = x.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, color + a); q.addColorStop(1, color + '00'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }) })); p.rotation.x = -Math.PI / 2; p.position.y = y; return p; };
  const root = new THREE.Group(); root.add(g, blob('#000000', 3.6, 'aa', .01)); if (cfg.glow) root.add(blob(cfg.glow, 5.4, 'ff', .03));
  root.userData.tick = (t, v, dt) => { for (const [w, r] of wheels) w.rotation.x -= v * dt / r; spin.forEach(f => f(t, v)); g.position.y = g.userData.hover ? .15 + Math.sin(t * 3) * .07 : Math.sin(t * 22) * .008 * Math.min(v, 6); };
  return root;
}

export class CarView {
  constructor(canvas, size) {
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.setSize(size, size, false);
    this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 1, .1, 60); this.s.add(new THREE.HemisphereLight('#ffffff', '#8a7f98', 2.1)); const d = new THREE.DirectionalLight('#ffffff', 2.4); d.position.set(-4, 9, 5); this.s.add(d); this.t = 0;
  }
  drop() { if (!this.car) return; this.s.remove(this.car); this.car.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); this.car = null; }
  set(style, cfg) { this.drop(); this.car = buildCar(style, cfg); this.s.add(this.car); }
  draw(yaw, pitch, v, dt, dist = 12) {
    if (!this.car) return; this.t += dt; const p = pitch * Math.PI / 180;
    this.cam.up.set(0, Math.sin(p), -Math.cos(p)); this.cam.position.set(0, Math.cos(p) * dist, Math.sin(p) * dist); this.cam.lookAt(0, .6, 0);
    this.car.rotation.y = -yaw * Math.PI / 180; this.car.userData.tick(this.t, v, dt); this.r.render(this.s, this.cam);
  }
  dispose() { this.drop(); this.r.dispose(); this.r.forceContextLoss(); }
}
