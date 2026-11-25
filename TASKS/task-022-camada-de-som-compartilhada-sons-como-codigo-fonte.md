# Task 022 — Camada de som compartilhada: sons como código-fonte

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-11-25): a camada de som que hoje se repete,
copiada, em mais de um projeto passa a morar no Storytype, como pacote
genérico. Os sons de uma interface são tratados como código-fonte: cada
movimento da tela tem um som escolhido com intenção, e uma camada só decide
quando ele toca, quando cala e por quê.

O pacote não depende de Vue: serve a componentes Vue e a TypeScript puro. Cada
projeto continua dono do que é dele: o mapa (qual movimento toca qual som), a
marca sonora e os arquivos de som escolhidos, com as licenças deles.

## Design

Proposta, a confirmar na revisão:

- Pacote novo `packages/sounds`, publicado como **`@storytype/sounds`**
  (nome aprovado por Sidarta Veloso em 2026-11-25: "Aprovo o nome").
  MIT, ESM, tipos, sem dependências de runtime.
- **Pacote de sons:** id → fonte. A fonte é a URL de um arquivo ou uma
  receita, uma função que sintetiza o som na hora pelo Web Audio.
- **Mapa de sons:** movimento → definição, com os sons (variantes), a
  intenção, a natureza (`gesture` ou `milestone`), o sinal visual que
  acompanha, o ganho em dB e o tom em semitons; e a lista dos silêncios
  intencionais, com o porquê de cada um.
- **As regras da camada:**
  - nada toca antes da primeira interação (`pointerdown` ou `keydown`);
  - silenciar e volume ficam lembrados (no `localStorage`, com a chave
    configurável);
  - com `prefers-reduced-motion`, os gestos calam e os marcos ficam;
  - com o microfone aberto, tudo cala;
  - o mesmo movimento duas vezes em menos de 90 ms toca uma;
  - as variantes se revezam, com desvio de ±25 cents e ±1 dB;
  - `play()` diz o que tocou ou por que calou.
- **Motor Web Audio:** carrega e decodifica os arquivos uma vez, toca com
  ganho, taxa e atraso; a receita recebe o contexto, a saída e o instante.
  Receitas sintetizadas de exemplo, sem arquivo e sem licença de terceiros.
- **Estado para a interface:** silenciar, volume, níveis (alto, médio, baixo,
  desligado) e `subscribe`, para um botão acompanhar.
- No `@storytype/components`, o átomo `SoundToggle`, o botão de som, ligado à
  camada, com stories que tocam as receitas sintetizadas.

## Tasks

- [x] Pacote `packages/sounds` com build, testes e tipos
- [x] Camada: regras, variantes, preferências e motivo do silêncio
- [x] Motor Web Audio, com arquivo e receita
- [x] Receitas sintetizadas de exemplo
- [x] Níveis de som e `subscribe`
- [x] Ligação ao navegador: destravar no primeiro gesto, `localStorage`,
      `prefers-reduced-motion`
- [x] `SoundToggle` no `@storytype/components`, com stories
- [x] Changesets; gates

## Critérios de Aceitação

- [x] As regras da camada cobertas por testes, cada uma com o motivo do
      silêncio
- [x] Um som de arquivo e um som sintetizado tocam pelo mesmo `play()`
- [x] O botão de som acompanha o estado (silenciado ou não) e o guarda
- [x] Nenhum projeto de origem citado em código, docs, tasks ou commits
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` limpos no
      pacote novo e em `packages/components`; `storytype analyze` sem cair

## Notes

- Fora de escopo: migrar os projetos que têm a cópia (passo seguinte, a
  pedido de Sidarta Veloso) e publicar no npm.
- O nome `@storytype/sounds` foi aprovado por Sidarta Veloso (2026-11-25); o
  lançamento no npm fica para quando ele pedir. O pacote está em
  `packages/sounds`, na versão `0.0.0`, com changeset `minor`.
- Pastas por serviço, no padrão de módulos do repositório: `sound-layer`
  (as regras e o estado), `web-audio-engine`, `recipes`, `sound-levels` e
  `browser`, cada uma com `.ts`, `.types.ts`, `.test.ts` e `index.ts`. Build
  por `tsup` (um ESM e os tipos), testes no Vitest em Node. O TypeScript do
  pacote é o 5, como o do CLI: o `tsup` monta os tipos com uma opção que o
  TypeScript 6 recusa (`baseUrl`).
- Uma regra do original que é de um projeto só (a cascata de moedas por
  valor) não entra; o genérico dela é `play(movement, { notes })`, várias
  notas conferidas uma vez pelas regras.
- Movimento fora do mapa cala com o motivo `unknown-movement`; mapa que cita
  som fora do pacote é recusado na criação.
- O `SoundToggle` não importa o pacote de sons: recebe uma interface mínima
  (`preferences`, `subscribe`, `toggleMuted`) que a camada cumpre. O
  `@storytype/components` só tem o pacote de sons como dependência de
  desenvolvimento, para as stories (mesa de sons e níveis, com as receitas
  sintetizadas). O nome segue o estado ("Mute sounds" / "Unmute sounds"), sem
  `aria-pressed`, que com o nome mudando diria duas vezes a mesma coisa.
- Gates de 2026-11-25, sem cache (`turbo run … --force`): lint, typecheck e
  build nos 13 alvos; testes: sons 43, CLI 238, componentes 270 specs e 160
  stories no Chromium; `storytype analyze` em 96%, com 19 de 19 componentes
  em 100%; `normalize` sem nada a mudar.
- Publicação: o processo de release do repositório ainda não conhece o pacote
  novo; entra junto com a decisão do nome e o lançamento.
- Complemento de Sidarta Veloso (2026-11-25): os sons em si também vêm para
  o Storytype, como catálogo genérico; ficam de fora os nomes de domínio
  (movimentos, peças e marca de cada projeto), que são do mapa dele.
  - 28 recortes do earshot 0.4.0 (MIT, © 2026 Leon Lin) em
    `packages/sounds/files/earshot`, com `LICENSE-EARSHOT.md`, exportados em
    `@storytype/sounds/files/*`; `EARSHOT_SOUNDS` e `earshotPack(url)` no
    código. O script `extract:earshot` (em `scripts/earshot`, TypeScript
    rodado pelo Node) refaz os recortes a partir do site do earshot, com o
    ffmpeg; o plano e os argumentos do ffmpeg têm testes. Nenhum recorte vem
    de gravação (a família `fit/` fica de fora).
  - 18 sons sintetizados novos, com nomes genéricos (proposta; os nomes são
    decisão de Sidarta Veloso): `cloth-grab`, `cloth-drag`, `whoosh-turn`,
    `thump-short`, `swish-tap`, `fall-slap`, `whoosh-fall`, `fall-side`,
    `slap`, `slide-down`, `settle-soft`, `double-knock`, `hum-falling`,
    `charge-spark`, `ping-bright`, `switch-amplify`, `data-chirps` e
    `boot-arpeggio`, todos sob `synth/`, 25 ao todo. A envoltória e as
    frequências são as das receitas de origem, multiplicadas pela taxa da
    camada; o `switch-amplify` troca o recorte de interruptor que a origem
    carregava por um clique sintetizado, porque uma receita não espera
    arquivo.
  - Story `Sound catalogue` no `SoundToggle`: um botão por som, as receitas
    e os recortes servidos pelo próprio Storybook.
- Crédito a quem criou os sons do earshot (pedido de Sidarta Veloso,
  2026-11-25: "vale a pena dar os créditos a eles", e só para os sons que
  vieram de lá, não para o pacote inteiro): os dois READMEs, o JSDoc de
  `EARSHOT_SOUNDS` e de `earshotPack`, o `LICENSE-EARSHOT.md` e a story do
  catálogo dizem "sons criados por Leon Lin no earshot (MIT)", com o
  repositório e o site, e que o crédito vale só para esses recortes.
  O crédito também como dado (aprovado por Sidarta Veloso em 2026-11-25:
  "Boa, gostei. Gostei, pode aprovar."):
  `EARSHOT_CREDIT` (autor, obra, licença, links e a linha pronta), em cada
  recorte como `credit`, e `creditsFor(ids)`, que dá os créditos só dos sons
  que um app usa. O tipo `SoundCredit` serve a outros catálogos que vierem.
- Área própria dos sons no Storybook (pedido de Sidarta Veloso, 2026-11-25:
  "uma área com essa história só dos sons, e aí sim também dando créditos
  para eles"): a seção `Sounds`, logo depois da introdução, com a página
  `Catalogue` (`.storybook/sounds`): os sintetizados por família (interface;
  corpo, tecido e ar; pequena eletrônica) e os recortes do earshot com o
  crédito em destaque ("Sounds created by Leon Lin in earshot (MIT)", com o
  repositório e o site, e que o crédito vale só para esses recortes). Um
  botão por som. A story `Sound catalogue` saiu do `SoundToggle`, que fica
  com o que é dele.
- O motor retoma o áudio suspenso a cada toque: quando o primeiro gesto não
  conta para o navegador (um clique sintético, uma aba em segundo plano), o
  `AudioContext` fica suspenso e os toques seguintes, que já são gestos de
  verdade, tentam de novo. Conferido no Chromium: depois do clique automático
  da story, um clique de verdade toca, com o contexto em `running`.
- `SoundMap` (pedido de Sidarta Veloso, 2026-11-25: a área dos sons "bem
  parecido" com um mapa de sons que toca tudo em sequência; o nome é
  proposta, para ele decidir): organismo do `@storytype/components` que
  recebe a camada e as definições do mapa. Cada movimento aparece com a
  intenção, a natureza (gesto ou marco), onde toca e o que a tela mostra, e
  tem um botão para ouvir. Opcionais: grupos (cada um com o seu botão),
  sequências de passos (passo sem movimento é silêncio de propósito), os
  silêncios e os créditos (`creditsFor`). "Play all in sequence" toca um som
  a cada `interval` (2 s), com a linha que toca destacada (`aria-current`) e
  rolando até ficar à vista (sem rolagem suave com menos movimento); o mesmo
  botão para. Silenciar, volume e, com `v-model:reduced-motion`, a chave de
  menos movimento. `layout="grid"` para catálogo, textos por `labels`, cores
  por `--storytype-sound-map-*`. Como o `SoundToggle`, não importa o pacote
  de sons: recebe uma interface mínima que a camada cumpre.
  - A página `Sounds` virou um `SoundMap` do catálogo inteiro: sintetizados
    por família, com o que cada som é, e os recortes do earshot por família,
    com o crédito no topo, em cada grupo e na seção de créditos.
  - Stories: Default, Complete, Play all in sequence, Steps, Reduced motion,
    em português, com marca inventada, Responsive e Styles. Conferido no
    Chromium: a sequência avança com o áudio em `running`, nos sintetizados
    e nos recortes.
  - Gates sem cache: 17 de 17; specs dos componentes 281 (11 do
    `SoundMap`); `storytype analyze packages/components` em 96%, com 20 de
    20 componentes em 100%; `normalize` sem nada a mudar.
- Todos os sons no Storytype (decisão de Sidarta Veloso, 2026-11-25: "Todos
  os sons precisam estar dentro do StoryType… todos os sons que já foram,
  que algum dos nossos projetos utiliza, e os mais atuais da Earshot"), num
  catálogo só, sem versão duplicada, e no mesmo nível.
  - O site do earshot passou a publicar a versão 1.0.0 (922 sons, um arquivo
    por som), e os sprites da 0.4.0 saíram do ar. O banco de sons é o mesmo
    nas duas versões; a 1.0.0 é outra tomada de cada som, cerca de 5 dB mais
    alta.
  - Sidarta ouviu o antes e o depois dos 39 sons que os mapas usam e
    escolheu: os 36 que o site publica passam à tomada 1.0.0.
  - Decisão de Sidarta Veloso (2026-11-25): os três membros do banco que o
    site 1.0.0 não publica (`notify/m0`, `notify/m3` e
    `pro_notify/ding_1822`) saem do catálogo, que fica só com a 1.0.0. Os
    substitutos, também decisão dele, já estão no catálogo e são tocados com
    semitons pela camada: `notify/m3` → `note/harp` a −3 semitons,
    `notify/m0` → `note/harp` a 0, `pro_notify/ding_1822` →
    `notify/mid_wood` a +12,6 semitons. A troca nos mapas fica com cada
    projeto.
  - `@storytype/sounds-earshot` (nome decidido por Sidarta Veloso em
    2026-11-25): os 922 sons do earshot 1.0.0, nos 11 grupos dele, todos
    levados a -21 LUFS (o nível dos recortes 0.4.0), nunca acima de -1 dBFS
    de pico real, em MP3 VBR 4: 28,7 MB (no npm, cerca de 28 MB). O SHA-256
    de cada arquivo é conferido nos testes. Dois loops de vento sobem muito
    para chegar ao nível (`wind/mountain`, +21 dB; `wind/window`, +8 dB).
  - O `extract:earshot` traz a versão que o site publica e nunca tira o que já
    está aqui: um id novo entra com o próprio id; uma tomada nova de um id que
    já está aqui entra ao lado, como `id@versão`. Rodar duas vezes não muda
    nada; refeito do zero, o catálogo saiu idêntico byte a byte.
  - Créditos das gravações: 455 sons são feitos de gravações em domínio
    público (CC0 1.0, as 943 listadas nos CREDITS.md do earshot). O script
    liga cada som às gravações dele pelos arquivos de créditos, pelo código do
    earshot na tag da versão (um som feito de outros os nomeia; uma figura de
    notas toca uma marimba gravada se não nomeia outra voz) e pela frase
    "plays the recordings of". 558 gravações e coleções creditadas, em
    `files/CREDITS-RECORDINGS.md` e em cada som; 43 figuras que o site não
    marca como gravação também creditam a marimba (VCSL). Nenhuma fonte ficou
    de fora por licença.
  - `@storytype/sounds` ficou com a camada, os 25 sintetizados e
    `creditsFor(ids, ...catálogos)`, um crédito por obra; o earshot saiu dele
    (o script de recorte da 0.4.0 não roda mais sem os sprites).
  - A marca sonora de um produto fica no produto (decisão de Sidarta Veloso,
    2026-11-25); não entra no Storytype.
  - Storybook: a área `Sounds` tem `Catalogue` (os 25 sintetizados) e
    `earshot` (`sounds--earshot`, os 922 por grupo e família, servidos pelo
    `staticDirs`).
