# Rotaverso

Navegação GPS com mapa real e seis mundos originais. Uso pessoal, sem App Store.

## Colocar no iPhone
1. Abra no **Safari**: https://jorganho712.github.io/rotaverso/
2. Toque em Compartilhar › **Adicionar à Tela de Início**.
3. Abra pelo ícone, escolha um mundo e permita a localização.

O endereço é público para quem o tiver, mas chave, lugares e avisos ficam só no seu celular.
Para publicar mudanças: `git add -A`, `git commit -m "mudança"`, `git push`. O site atualiza em cerca de 1 minuto.

## Trânsito ao vivo
1. Crie uma conta gratuita em https://developer.tomtom.com e copie a chave (API key).
2. No app: engrenagem › Trânsito ao vivo › cole a chave › Salvar.

Liga rotas com trânsito, vias coloridas, acidentes, obras, bloqueios e limite de velocidade. O plano gratuito tem cota de uso.

## Tela do carro
Um app web não pode abrir mapa no CarPlay: a Apple exige app nativo com autorização própria. A alternativa está em Ajustes › **Próxima curva no painel**: a seta, a distância e a rua aparecem em "Tocando agora" no CarPlay ou Bluetooth. Isso pausa a música de outros apps.

## De onde vêm os dados
Mapa: OpenFreeMap/OpenStreetMap · Busca: Photon · Rotas sem chave: OSRM (servidor de demonstração) · Radares: OpenStreetMap/Overpass · Fotos: Wikimedia Commons · Detalhes dos lugares: OpenStreetMap · Clima: Open-Meteo · Trânsito: TomTom.
Sua posição ou destino é enviada a esses serviços para eles responderem.

## Limites
- Deixe o app aberto na tela: o iPhone pausa o GPS de apps web em segundo plano ou com a tela bloqueada.
- Seus avisos (polícia, perigo etc.) não são compartilhados com outros motoristas, nem há dados do Waze.
- Radares dependem do que foi cadastrado no OpenStreetMap. Respeite sempre a sinalização real.

## Testar no PC
`node servidor.cjs` e abra http://localhost:8123. Trace uma rota e toque em **Simular**.

## Mudar os mundos
Cores, frases, sons e árvores: `js/themes.js`. Texturas e ícones: `js/art.js`. Carros: `js/car.js`. Busca e fotos: `js/places.js`.
