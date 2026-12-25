// Os seis mundos do Rotaverso. Tudo aqui é original: nomes, cores, frases e sons.
// ui = telas · map = cores do mapa · tree = árvores 3D · snd = timbre · voice = narrador
export const THEMES = {
  neon: {
    name: 'Costa Neon', tag: 'Crime, praia e pôr do sol', art: 'neon', car: 'neon',
    font: 'Outfit', title: 'Righteous', fonts: 'Righteous&family=Outfit:wght@400;600;800',
    ui: { panel: '#2a1240f2', ink: '#fff1f7', dim: '#cfaed6', accent: '#ff5fa8', on: '#2a0a24', accent2: '#38e0d0', line: '#ff5fa855', radius: '18px', shadow: '0 8px 30px #1a052bb0' },
    map: { land: '#f3b9a6', land2: '#efab9e', grass: '#6fbf9a', wood: '#3f9a83', wood2: '#2c7a70', sand: '#ffe0a8', water: '#1fa7b8', water2: '#ff9fc0', road: '#5a3a70', road2: '#734a86', major: '#3c2257', casing: '#ffd0dd', path: '#d98f95', rail: '#8d5f8f', b: ['#ff9dbb', '#ffd3a1', '#9fe3dc'], win: '#fff6c8', winOff: '#d483a6', label: '#3a1247', halo: '#ffe6e0', sky: '#7b3fa0', horizon: '#ff9a6b', fog: '#ffc0a0', route: '#ff2f92', route2: '#fff36b' },
    tree: { gap: 34, parts: [[.35, 0, 8, 6, '#a5714f'], ['star', 3.6, 7.6, 8.3, '#1f9a78'], ['star', 2.6, 8.3, 9, '#38c493']] },
    snd: { wave: 'sawtooth', base: 220, scale: [0, 3, 5, 7, 10, 12, 15], a: .012, d: .32, cut: 2200, echo: .32, bpm: 92, prog: [0, -4, 3, -2], swing: 0 },
    voice: { pitch: .8, rate: 1.02, start: 'Bora, chefe. A costa é toda sua.', arrive: 'Chegamos, chefe. Serviço limpo.', re: 'Mudança de planos. Achei outro caminho.' },
    alerts: { police: 'Sirene à frente. Disfarça e tira o pé', crash: 'Batida feia à frente', traffic: 'Avenida travada à frente', hazard: 'Tem coisa na pista', camera: 'Olho eletrônico à frente', works: 'Obra à frente', closed: 'Rua fechada à frente' }
  },
  cubo: {
    name: 'Terra de Cubos', tag: 'Tudo é bloco, até a água', art: 'pixel', car: 'voxel',
    font: 'Pixelify Sans', title: 'Pixelify Sans', fonts: 'Pixelify+Sans:wght@400;600;700',
    ui: { panel: '#3b3f45f5', ink: '#ffffff', dim: '#c3c9cf', accent: '#f0b53c', on: '#2c1f05', accent2: '#5fd0c0', line: '#0000', radius: '0px', shadow: 'inset 3px 3px 0 #ffffff38, inset -3px -3px 0 #00000060, 0 0 0 3px #17191c' },
    map: { land: '#a3bd62', land2: '#94ae55', grass: '#7fae45', wood: '#5b8f3c', wood2: '#467530', sand: '#e6d596', water: '#3f86d6', water2: '#5b9ee6', road: '#b9a27c', road2: '#a8906b', major: '#8f8f96', casing: '#6d5a40', path: '#c9a86f', rail: '#6b5136', b: ['#b98a55', '#9a9aa2', '#c96f4f'], win: '#bfeaf5', winOff: '#5c422a', label: '#ffffff', halo: '#2c3320', sky: '#6fb4f0', horizon: '#c5e6fb', fog: '#d6ecf5', route: '#e8483f', route2: '#ffd75e' },
    tree: { gap: 26, parts: [['sq', .9, 0, 4, '#7a5433'], ['sq', 3.2, 3.4, 6.6, '#4c8a34'], ['sq', 1.9, 6.6, 8.4, '#5da23f']] },
    snd: { wave: 'triangle', base: 262, scale: [0, 2, 4, 7, 9, 12, 14], a: .002, d: .2, cut: 1500, echo: .12, knock: 1, bpm: 74, prog: [0, 5, -3, 4], swing: 0 },
    voice: { pitch: 1, rate: .96, start: 'Mochila pronta. Vamos explorar!', arrive: 'Você chegou. Hora de montar acampamento.', re: 'Trilha errada. Cavando um novo caminho.' },
    alerts: { police: 'Guardas da vila à frente', crash: 'Carroças bateram à frente', traffic: 'Fila de carroças à frente', hazard: 'Buraco no chão à frente', camera: 'Torre de vigia à frente. Olha a velocidade', works: 'Construtores à frente', closed: 'Caminho bloqueado à frente' }
  },
  brinca: {
    name: 'Brincópolis', tag: 'Cidade de brinquedo montável', art: 'toy', car: 'toy',
    font: 'Baloo 2', title: 'Baloo 2', fonts: 'Baloo+2:wght@500;700;800',
    ui: { panel: '#fffffff7', ink: '#20283c', dim: '#5d6883', accent: '#1f6fe5', on: '#ffffff', accent2: '#e8372c', line: '#d5ddec', radius: '16px', shadow: '0 5px 0 #b9c4d8, 0 12px 24px #20304a40' },
    map: { land: '#d9dee6', land2: '#c9d0db', grass: '#58c75a', wood: '#36a849', wood2: '#278c3a', sand: '#f8d978', water: '#3ea6f5', water2: '#76c3fb', road: '#6d7584', road2: '#7d8594', major: '#4f5767', casing: '#ffffff', path: '#eec27a', rail: '#8a6c55', b: ['#f0483e', '#ffc928', '#3f7df0'], win: '#e9f7ff', winOff: '#ffffff', label: '#1f2a44', halo: '#ffffff', sky: '#58b9ff', horizon: '#d8f1ff', fog: '#e6f5ff', route: '#ff7a1a', route2: '#ffd9b0' },
    tree: { gap: 30, parts: [['sq', .7, 0, 3, '#a86a3a'], [2.9, 3, 5.6, 12, '#2fb34a'], [1.6, 5.6, 8, 12, '#4ccc5f'], [.7, 8, 8.7, 10, '#6fe07d']] },
    snd: { wave: 'sine', base: 392, scale: [0, 2, 4, 5, 7, 9, 12], a: .004, d: .16, cut: 5000, echo: .05, slide: 1.5, bpm: 118, prog: [0, 5, 7, 5], swing: .12 },
    voice: { pitch: 1.35, rate: 1.06, start: 'Todas as peças no lugar. Partiu!', arrive: 'Eba! Você chegou!', re: 'Opa! Remontando o caminho.' },
    alerts: { police: 'Patrulha de brinquedo à frente', crash: 'Peças espalhadas. Batida à frente', traffic: 'Muitos carrinhos à frente', hazard: 'Peça solta na pista', camera: 'Sorria! Radar à frente', works: 'Montagem em andamento à frente', closed: 'Rua desmontada à frente' }
  },
  ilha: {
    name: 'Última Ilha', tag: 'Batalha em cores de desenho', art: 'comic', car: 'toon',
    font: 'Barlow Condensed', title: 'Bangers', fonts: 'Bangers&family=Barlow+Condensed:wght@500;700;800',
    ui: { panel: '#163a8cf5', ink: '#ffffff', dim: '#b5cdfb', accent: '#ffe23d', on: '#1b2450', accent2: '#b44dff', line: '#0c1f55', radius: '8px', shadow: '0 0 0 3px #0c1f55, 0 8px 0 #0c1f5580' },
    map: { land: '#a6dc62', land2: '#93cd52', grass: '#6cc93f', wood: '#3aa648', wood2: '#23863e', sand: '#ffe08a', water: '#25b4ee', water2: '#9be9ff', road: '#8d8ba6', road2: '#9d9bb5', major: '#6b6788', casing: '#3d3a5c', path: '#dcb06a', rail: '#7b5a48', b: ['#ff9a4d', '#5fc6d9', '#e8d9b8'], win: '#fff7b0', winOff: '#4a5a8c', label: '#14265e', halo: '#ffffff', sky: '#3f8bff', horizon: '#c9a6ff', fog: '#d9c9ff', route: '#a63dff', route2: '#ffffff' },
    tree: { gap: 30, parts: [[.7, 0, 3, 7, '#8a5530'], [3.6, 2.6, 5, 7, '#1f9a4a'], [2.7, 5, 7.6, 7, '#2fb858'], [1.5, 7.6, 10.4, 7, '#55d66c']] },
    snd: { wave: 'square', base: 196, scale: [0, 4, 7, 9, 12, 16, 19], a: .006, d: .24, cut: 3000, echo: .18, bpm: 104, prog: [0, -3, 5, 7], swing: .08 },
    voice: { pitch: 1.1, rate: 1.12, start: 'Pouso confirmado. Avança!', arrive: 'Vitória! Zona conquistada.', re: 'A zona mudou! Nova rota marcada.' },
    alerts: { police: 'Esquadrão rival à frente', crash: 'Impacto à frente', traffic: 'Zona lotada à frente', hazard: 'Armadilha na pista', camera: 'Drone de vigilância à frente', works: 'Construção à frente', closed: 'Zona bloqueada à frente' }
  },
  turbo: {
    name: 'Turbo Doce', tag: 'Corrida maluca de kart', art: 'candy', car: 'kart',
    font: 'Nunito', title: 'Lilita One', fonts: 'Lilita+One&family=Nunito:wght@600;800;900',
    ui: { panel: '#fff6fbf7', ink: '#4a1a4f', dim: '#875a8a', accent: '#f23b7f', on: '#ffffff', accent2: '#12b5a6', line: '#ffc3dc', radius: '26px', shadow: '0 0 0 4px #ffffff, 0 10px 26px #a0307050' },
    map: { land: '#ffdbe9', land2: '#ffcde0', grass: '#a4e87c', wood: '#74d071', wood2: '#51b95f', sand: '#ffefb0', water: '#7f8cff', water2: '#b9c0ff', road: '#7a4f8f', road2: '#8b5fa0', major: '#5f3778', casing: '#ffffff', path: '#ffb27a', rail: '#a86d8c', b: ['#8fe3f7', '#ffb0d4', '#ffe07a'], win: '#ffffff', winOff: '#ff6fa5', label: '#5a1d63', halo: '#ffffff', sky: '#66d4ff', horizon: '#ffd3ec', fog: '#ffe6f4', route: '#12b886', route2: '#fff04d' },
    tree: { gap: 32, parts: [[.35, 0, 5, 6, '#ffffff'], [3, 4.6, 6, 14, '#ff6fa5'], [2.2, 6, 7.2, 14, '#ffe07a'], [1.2, 7.2, 8.2, 12, '#6fdcf5']] },
    snd: { wave: 'square', base: 330, scale: [0, 4, 7, 12, 16, 19, 24], a: .003, d: .11, cut: 4200, echo: .08, slide: 1.12, bpm: 146, prog: [0, 5, -3, 7], swing: 0 },
    voice: { pitch: 1.5, rate: 1.16, start: 'Três, dois, um, acelera!', arrive: 'Linha de chegada! Que corrida!', re: 'Derrapou! Pegando outro atalho.' },
    alerts: { police: 'Fiscal de prova à frente', crash: 'Karts rodaram à frente', traffic: 'Pelotão embolado à frente', hazard: 'Pista melada à frente', camera: 'Foto da corrida! Radar à frente', works: 'Pista em reforma à frente', closed: 'Curva interditada à frente' }
  },
  cyber: {
    name: 'Setor 88', tag: 'Megacidade noturna hacker', art: 'cyber', car: 'cyber',
    font: 'Rajdhani', title: 'Orbitron', fonts: 'Orbitron:wght@600;800&family=Rajdhani:wght@500;700',
    ui: { panel: '#070d18f2', ink: '#dffcff', dim: '#7fa6b8', accent: '#f4ee2a', on: '#0b0f14', accent2: '#1de9ff', line: '#1de9ff66', radius: '2px', shadow: '0 0 0 1px #1de9ff55, 0 0 24px #1de9ff30' },
    map: { land: '#0a111f', land2: '#13243b', grass: '#0c2a2b', wood: '#0b3330', wood2: '#12574b', sand: '#1f2233', water: '#07285a', water2: '#1470b8', road: '#24405e', road2: '#1c3350', major: '#2f6b8f', casing: '#050912', path: '#1e4350', rail: '#5a2f63', b: ['#152238', '#1c1a38', '#10283a'], win: '#26e4ff', winOff: '#22334f', label: '#a9f4ff', halo: '#050912', sky: '#04060f', horizon: '#3a1254', fog: '#1a0f33', route: '#f4ee2a', route2: '#ff2e88' },
    tree: { gap: 36, parts: [[.3, 0, 7, 5, '#0f6f78'], [2.4, 3, 3.4, 6, '#19e0c0'], [1.8, 4.6, 5, 6, '#19c0e0'], [1.1, 6.2, 6.6, 6, '#c03cff']] },
    snd: { wave: 'sawtooth', base: 147, scale: [0, 1, 5, 7, 8, 12, 13], a: .002, d: .18, cut: 1800, echo: .4, fm: 1, bpm: 110, prog: [0, 1, -4, -2], swing: 0 },
    voice: { pitch: .55, rate: 1.08, start: 'Conexão estabelecida. Rota carregada.', arrive: 'Destino alcançado. Encerrando sessão.', re: 'Desvio detectado. Recalculando.' },
    alerts: { police: 'Patrulha detectada à frente', crash: 'Colisão detectada à frente', traffic: 'Congestionamento de rede à frente', hazard: 'Anomalia na pista', camera: 'Sensor de velocidade à frente', works: 'Manutenção à frente', closed: 'Acesso negado. Via fechada à frente' }
  }
};
export const ALERTS = {
  police: { label: 'Polícia', icon: 'siren', color: '#2f6bff', ttl: 1 }, crash: { label: 'Acidente', icon: 'crash', color: '#e5383b', ttl: 1.5 },
  traffic: { label: 'Trânsito', icon: 'traffic', color: '#f07f13', ttl: .75 }, hazard: { label: 'Perigo', icon: 'hazard', color: '#d99a00', ttl: 3 },
  camera: { label: 'Radar', icon: 'camera', color: '#7a4be0', ttl: 8760 }, works: { label: 'Obra', icon: 'cone', color: '#e0621b', ttl: 168 },
  closed: { label: 'Via fechada', icon: 'closed', color: '#b3203a', ttl: 48 }
};
