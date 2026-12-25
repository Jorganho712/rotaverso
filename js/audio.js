// Sons sintetizados na hora, voz em português, motor e rádio procedural.
let ac, master, fx, music, engine, radio, T; export const opts = { voice: true, fx: true, engine: false, radio: false, vol: .8 };
const hz = (b, s) => b * 2 ** (s / 12);
export function unlock() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); fx = ac.createGain(); fx.connect(master); music = ac.createGain(); music.gain.value = .22; music.connect(master); if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance('')); }
  if (ac.state !== 'running') ac.resume(); sync();
}
export function setTheme(t) { T = t; stopEngine(); sync(); }
export function sync() { if (!ac || !T) return; master.gain.value = opts.vol; opts.engine ? startEngine() : stopEngine(); opts.radio ? startRadio() : stopRadio(); }
function note(f, at, d, o = {}) {
  const S = T.snd, v = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); v.type = o.wave || S.wave; v.frequency.setValueAtTime(f, at);
  if (S.slide && !o.flat) v.frequency.exponentialRampToValueAtTime(f * S.slide, at + d * .4);
  if (S.fm && !o.flat) { const m = ac.createOscillator(), a = ac.createGain(); m.frequency.value = f * 1.41; a.gain.value = f * .8; m.connect(a).connect(v.frequency); m.start(at); m.stop(at + d); }
  l.type = 'lowpass'; l.frequency.value = o.cut || S.cut; const p = o.vol || .3; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(p, at + S.a); g.gain.exponentialRampToValueAtTime(.0008, at + S.a + d);
  v.connect(l).connect(g); g.connect(o.out || fx); if (S.echo > .1 && !o.dry) { const y = ac.createDelay(1), e = ac.createGain(); y.delayTime.value = 60 / S.bpm / 2; e.gain.value = S.echo; g.connect(y).connect(e).connect(o.out || fx); }
  v.start(at); v.stop(at + d + .1);
}
let nb; function noise(at, d, cut, vol, out = fx, type = 'highpass') {
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = type; f.frequency.value = cut; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + d); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + d);
}
const MOTIF = { tap: [[2, 0]], select: [[0, 0], [4, .07]], start: [[0, 0], [2, .12], [4, .24], [5, .36]], turn: [[4, 0], [5, .13]], alert: [[5, 0], [3, .14], [5, .28], [3, .42]], report: [[0, 0], [3, .08], [6, .16]], arrive: [[0, 0], [2, .14], [4, .28], [5, .42], [4, .56], [6, .7]], re: [[5, 0], [3, .12], [1, .24]], error: [[1, 0], [0, .16]] };
export function play(n) {
  if (!ac || !T || !opts.fx) return; const S = T.snd, t = ac.currentTime + .01;
  for (const [d, at] of MOTIF[n] || MOTIF.tap) { note(hz(S.base, S.scale[d]), t + at, n === 'tap' ? S.d * .5 : S.d * 1.5, { vol: n === 'tap' ? .14 : .28 }); if (S.knock) noise(t + at, .06, 700, .35, fx, 'lowpass'); }
}
let ptVoice; const pick = () => { const v = speechSynthesis.getVoices(); ptVoice = v.find(x => /pt[-_]BR/i.test(x.lang)) || v.find(x => /^pt/i.test(x.lang)); };
if ('speechSynthesis' in window) { pick(); speechSynthesis.addEventListener?.('voiceschanged', pick); }
export function say(text, urgent) {
  if (!opts.voice || !('speechSynthesis' in window)) return; if (urgent) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; if (ptVoice) u.voice = ptVoice; u.pitch = T.voice.pitch; u.rate = T.voice.rate; u.volume = opts.vol;
  if (music) { u.onstart = () => music.gain.value = .06; u.onend = u.onerror = () => music.gain.value = .22; } speechSynthesis.speak(u);
}
function startEngine() {
  if (engine) return; const a = ac.createOscillator(), b = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain();
  a.type = T.car === 'cyber' ? 'sine' : T.car === 'kart' || T.car === 'toy' ? 'square' : 'sawtooth'; b.type = 'triangle'; l.type = 'lowpass'; l.frequency.value = 260; g.gain.value = .05; a.connect(l); b.connect(l); l.connect(g).connect(master); a.start(); b.start(); engine = { a, b, l, g }; engineSpeed(0);
}
function stopEngine() { if (engine) { engine.a.stop(); engine.b.stop(); engine = null; } }
export function engineSpeed(v) { if (!engine) return; const k = { kart: 1.9, toy: 2.2, cyber: 1.5, voxel: .8, neon: .75, toon: 1 }[T.car], g = (v % 11) / 11, f = (38 + v * 1.1 + g * 26) * k, t = ac.currentTime; engine.a.frequency.setTargetAtTime(f, t, .12); engine.b.frequency.setTargetAtTime(f * (T.car === 'cyber' ? 3.01 : .5), t, .12); engine.l.frequency.setTargetAtTime(220 + v * 16, t, .2); engine.g.gain.setTargetAtTime(.035 + Math.min(v, 30) * .0016, t, .2); }
function startRadio() {
  if (radio) return; let step = 0, next = ac.currentTime + .1;
  radio = setInterval(() => { const S = T.snd, q = 60 / S.bpm / 4; if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + .3) { beat(S, step++, next + (step % 2 ? 0 : q * S.swing), q); next += q; } }, 100);
}
function beat(S, n, t, q) {
  const bar = S.prog[(n >> 4) % 4], i = n % 16, o = { out: music, flat: 1, dry: 1 }, arp = [0, 2, 4, 3, 5, 4, 2, 1], dense = S.bpm > 100;
  if (i % (dense ? 4 : 8) === 0) note(hz(S.base / 4, bar), t, q * 3, { ...o, wave: 'triangle', vol: .8, cut: 500 });
  if (dense ? i % 2 === 0 : [0, 3, 6, 10, 12].includes(i)) note(hz(S.base, bar + S.scale[arp[(i >> 1) + (n >> 5) & 7]]), t, q * 2.6, { ...o, vol: .16 });
  if (i === 0) for (const d of [0, 2, 4]) note(hz(S.base / 2, bar + S.scale[d]), t, q * 14, { ...o, vol: .1, cut: 900 });
  if (S.knock) { if (i === 0 || i === 10) noise(t, .1, 300, .5, music, 'lowpass'); return; }
  if (i % 8 === 0) { const k = ac.createOscillator(), g = ac.createGain(); k.frequency.setValueAtTime(140, t); k.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); k.connect(g).connect(music); k.start(t); k.stop(t + .22); }
  if (i % 8 === 4) noise(t, .13, 1500, .4, music); if (i % 2 === 0) noise(t, .03, 7000, .14, music);
}
function stopRadio() { clearInterval(radio); radio = null; }
