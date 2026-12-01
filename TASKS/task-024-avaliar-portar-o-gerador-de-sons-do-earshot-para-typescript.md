# Task 024 — Avaliar portar o gerador de sons do earshot para TypeScript

Status: pending
Type: docs
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-11-30): avaliar se dá para portar para
TypeScript o código que gera os sons do earshot, para eles virarem código-fonte
como os sintetizados do `@storytype/sounds`. Nas palavras dele: "se a gente
conseguir depois portar, a gente joga dentro do nosso projeto sem que o nosso
projeto cresça. Por quê? Porque ele vai reproduzir durante a execução. Não vai
estar armazenado, ele vai ser, na verdade, código-fonte."

Esta task é só a avaliação. O port, se valer a pena, fica para outra task.
Primeiro passo pedido por ele: "Pesquisar se já tem alguma coisa pronta disso
em TypeScript, se alguém fez um compatível."

## Contexto

- Hoje há duas bibliotecas de som, independentes:
  - `@storytype/sounds`: 25 receitas em TypeScript (`SYNTHESIZED_SOUNDS`), que
    o Web Audio gera na hora do play, sem arquivo. O contrato é a
    `SoundRecipe`: `({ context, destination, at, rate }) => void`.
  - `@storytype/sounds-earshot`: os 922 sons do earshot 1.0.0 como MP3
    (28,7 MB em `files/`). Os sons nascem do código do earshot, de Leon Lin,
    mas só os arquivos renderizados vieram para cá.
- O earshot ([repositório](https://github.com/Leonxlnx/earshot), MIT) gera os
  sons em Python, fora do navegador: o código de cada som fica em
  `earshot/sounds/`. Os 455 sons feitos de gravações em domínio público (CC0)
  partem da gravação guardada como números: `earshot/data/resyn`,
  `data/drums`, `data/textures` e `data/notes`, cada pasta com o seu
  `CREDITS.md`. O earshot renderiza uma tomada nova a partir desses números. O
  `extract:earshot` já lê essas pastas para os créditos.
- Os mapas de som em uso tocam 39 sons do earshot (task-022). São o primeiro
  alvo natural de um port.

## O que responder

- [ ] Já existe algo pronto em TypeScript ou JavaScript? Um port do earshot,
      uma implementação compatível, o próprio site do earshot gerando no
      navegador, ou pacotes npm do mesmo tipo de síntese. Para cada um:
      licença, fidelidade ao earshot e manutenção.
- [ ] Como o earshot gera um som: as primitivas de DSP e as bibliotecas Python
      que usa. Cada som cabe no Web Audio em tempo real (nós e envoltórias) ou
      precisa calcular as amostras em TypeScript e tocar um `AudioBuffer`?
- [ ] Os sons feitos de gravação: quanto pesam os números de que partem
      (`resyn`, `drums`, `textures`, `notes`) comparados aos MP3. Se forem
      grandes, "o projeto não cresce" deixa de valer para esses sons.
- [ ] Fidelidade: o som portado bate com o MP3 da 1.0.0? O earshot sorteia
      variações a cada tomada? Dá para fixar a semente?
- [ ] Custo na hora do play, em celular: tempo de gerar o som antes de ele
      tocar, e se precisa gerar no destravamento (`unlock`) e guardar em
      memória.
- [ ] Licença e créditos: o código do earshot é MIT, e as gravações são CC0
      com crédito a quem gravou. O que um port precisa levar junto.
- [ ] Recomendação: portar tudo, só os 39 sons em uso, só os sons sem
      gravação, ou não portar. Com uma estimativa de esforço e, se ajudar, um
      protótipo de um ou dois sons tocando ao lado do MP3.

## Notes
