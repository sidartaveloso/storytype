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
  (proposta: o Storytype é em inglês; o nome é decisão de Sidarta Veloso).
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

- [ ] Pacote `packages/sounds` com build, testes e tipos
- [ ] Camada: regras, variantes, preferências e motivo do silêncio
- [ ] Motor Web Audio, com arquivo e receita
- [ ] Receitas sintetizadas de exemplo
- [ ] Níveis de som e `subscribe`
- [ ] Ligação ao navegador: destravar no primeiro gesto, `localStorage`,
      `prefers-reduced-motion`
- [ ] `SoundToggle` no `@storytype/components`, com stories
- [ ] Changesets; gates

## Critérios de Aceitação

- [ ] As regras da camada cobertas por testes, cada uma com o motivo do
      silêncio
- [ ] Um som de arquivo e um som sintetizado tocam pelo mesmo `play()`
- [ ] O botão de som acompanha o estado (silenciado ou não) e o guarda
- [ ] Nenhum projeto de origem citado em código, docs, tasks ou commits
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` limpos no
      pacote novo e em `packages/components`; `storytype analyze` sem cair

## Notes

- Fora de escopo: migrar os projetos que têm a cópia (passo seguinte, a
  pedido de Sidarta Veloso) e publicar no npm.
