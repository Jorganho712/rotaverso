# Rotaverso

Navegação GPS com mapa real e seis mundos originais. Uso pessoal, sem App Store.

## Colocar no iPhone
O iPhone só libera o GPS em endereço **https**, então o app precisa de uma hospedagem (gratuita).

1. No PC, abra https://app.netlify.com/drop, entre na sua conta e arraste a pasta `rotaverso`.
2. Abra no **Safari** do iPhone o endereço https que aparecer.
3. Toque em Compartilhar › **Adicionar à Tela de Início**.
4. Abra pelo ícone, escolha um mundo e permita a localização.

O endereço é público para quem o tiver, mas chave, lugares e avisos ficam só no seu celular.

## Trânsito ao vivo
1. Crie uma conta gratuita em https://developer.tomtom.com e copie a chave (API key).
2. No app: engrenagem › Trânsito ao vivo › cole a chave › Salvar.

Liga rotas com trânsito, vias coloridas, acidentes, obras, bloqueios e limite de velocidade. O plano gratuito tem cota de uso.

## De onde vêm os dados
Mapa: OpenFreeMap/OpenStreetMap · Busca: Photon · Rotas sem chave: OSRM (servidor de demonstração) · Radares: OpenStreetMap/Overpass · Clima: Open-Meteo · Trânsito: TomTom.
Sua posição ou destino é enviada a esses serviços para eles responderem.

## Limites
- Deixe o app aberto na tela: o iPhone pausa o GPS de apps web em segundo plano ou com a tela bloqueada.
- Seus avisos (polícia, perigo etc.) não são compartilhados com outros motoristas, nem há dados do Waze.
- Radares dependem do que foi cadastrado no OpenStreetMap. Respeite sempre a sinalização real.

## Testar no PC
`node servidor.cjs` e abra http://localhost:8123. Trace uma rota e toque em **Simular**.

## Mudar os mundos
Cores, frases, sons e árvores: `js/themes.js`. Texturas e ícones: `js/art.js`. Carros: `js/car.js`.
