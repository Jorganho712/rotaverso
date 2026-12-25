// Tela do carro: um app web não pode abrir mapa no CarPlay. O que ele pode é tocar áudio,
// e o carro mostra o título e a capa de quem está tocando. Usamos isso para exibir a próxima manobra.
import { glyphCanvas } from './art.js';
let el, sig = '', pic = {};
const wav = () => { const n = 8000 * 4, b = new DataView(new ArrayBuffer(44 + n)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); s(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128 + (i % 400 === 0 ? 1 : 0)); return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })); };
export const supported = 'mediaSession' in navigator;
export async function start() { if (!supported) return false; if (!el) { el = new Audio(wav()); el.loop = true; } sig = ''; try { await el.play(); navigator.mediaSession.playbackState = 'playing'; for (const a of ['pause', 'stop']) navigator.mediaSession.setActionHandler(a, () => el.play().catch(() => { })); return true; } catch (e) { console.warn('tela do carro:', e.message); return false; } }
export function stop() { el?.pause(); sig = ''; if (supported) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } }
export function show(t, icon, dist, text, eta) {
  if (!el || el.paused) return; const k = [t.name, icon, dist, text, eta].join(); if (k === sig) return; sig = k; const id = t.name + icon;
  if (!pic[id]) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = t.ui.accent; x.fillRect(0, 0, 512, 512); x.drawImage(glyphCanvas(icon, t.art, t.ui.on, 384), 64, 64); pic[id] = c.toDataURL('image/png'); }
  navigator.mediaSession.metadata = new MediaMetadata({ title: `${dist} · ${text}`, artist: eta, album: 'Rotaverso', artwork: [{ src: pic[id], sizes: '512x512', type: 'image/png' }] });
}
