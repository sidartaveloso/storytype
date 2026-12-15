# @storytype/components

Biblioteca de componentes Vue 3 validados seguindo o padrão **Storytype**.
Battle-tested Vue 3 components following the **Storytype** standard.

Esta biblioteca consolida componentes desenvolvidos ao longo de anos de projetos
reais, refatorados para atender o padrão Storytype: **Atomic Design** +
**Container/Presentation**, tipados em TypeScript e documentados ao vivo no
Storybook.

---

## Instalação

```bash
pnpm add @storytype/components quasar @lucide/vue
```

## Requisitos

- Vue `3.5+`
- Quasar `2+`
- `@lucide/vue` `1+` (par: os ícones do `PlaybackControls` e dos exemplos)
- Node `20.11.1+` / pnpm `10.33+`

## Uso

```ts
import { Button } from '@storytype/components';
```

Imports por camada (uma entrada por pasta de componente, em kebab-case):

```ts
import Avatar from '@storytype/components/atoms/avatar';
import PrintSheet from '@storytype/components/templates/print-sheet';
import '@storytype/components/styles';
```

## Utilitários

TypeScript puro, sem Vue — serve tanto a um servidor que renderiza HTML
estático quanto a uma página Vue.

### `utils/print-geometry`

A aritmética de colocar N itens físicos numa folha para a gráfica: `PAPERS`
(`a4`, `a3`) e `resolvePaper('100x150')`, `computeSheetGrid(paper, cell,
maxColumns?)` (quantas células de arte + sangria + moldura cabem — lança quando
nenhuma cabe), `paginate(items, perPage)`, `pageRuleCss(paper)` (a regra
`@page` literal), `cropMarksCss(cell)` / `cropMarksHtml()` (marcas na linha de
corte, fora da sangria), `sheetPageCss(paper)` e `sheetGridCss(paper, cell,
grid)`.

O template `PrintSheet` (`templates/print-sheet`) é a face Vue da mesma
geometria: uma folha em mm com margem, sangria e marcas de corte `'inside'` ou
`'outside'` da sangria.

`sheetCellContentCss(cell)` é como o conteúdo preenche a célula (um fragmento
embutido, um iframe ou o aviso de célula vazia, recuados de sangria + moldura),
e `sheetCss(paper, cell, grid)` é a folha montada inteira numa folha de estilo:
`@page`, páginas, grade, marcas de corte e conteúdo. Todo construtor de CSS
recebe os nomes de classe (`SheetClassNames`), para caber num CSS que já
existe. `mmToPx(mm)` e `artScale(art, box)` encaixam uma arte desenhada em mm
numa caixa em px — um cartão, uma prévia —, nunca acima de 1.

### `utils/print-fragment`

Um fragmento imprimível é a marcação de um item (um `<article>`, não um
documento) com o próprio `<style>`. `splitFragment(html)` tira o estilo;
`adoptFragmentCss(css)` põe uma cópia de cada folha de estilo distinta no
`document.head`, por mais itens que a usem, e devolve a função que a libera — o
último a liberar a remove. `createFragmentCssSet()` guarda as folhas de estilo
de que um dono precisa agora: `sync(styles)` adota as novas e libera as que
saíram da lista, `releaseAll()` libera todas. A diferença em si é
`planFragmentCssSync(held, wanted)`, pura.

### `composables/use-print-mode`

`usePrintMode({ storageKey? })`: colorido ou preto e branco, guardado no
`localStorage` (chave `storytype-print-mode`; um storage que falha é ignorado),
e `print()`. `printModeClass` é `storytype-print-bw` no preto e branco: ela
redefine `--storytype-print-ink`, `--storytype-print-ink-2` e
`--storytype-print-muted` em cinzas, e o que imprime com elas fica cinza. As
cores padrão são neutras e não têm peso (`:where(:root)`); a marca vai no
`:root` ou num ancestral (`-ink`, `-muted`), e a classe no elemento impresso.
`-ink-2`, um tom de `-ink`, é derivada de novo em todo elemento com a classe
`storytype-print-scope` (o `PrintSheetGrid` já tem), e acompanha a marca posta
acima; para outro tom, defina `-ink-2` nesse próprio elemento. As variáveis e a
classe estão em
`@storytype/components/styles` — importar só o composable não as traz.

```ts
import { usePrintMode } from '@storytype/components/composables/use-print-mode';
import '@storytype/components/styles';
```

### A folha montada: `PrintSheetGrid`

`PrintSheetGrid` (`templates/print-sheet-grid`) põe N itens no papel para a
gráfica: `paper`, `cell` (`CellGeometry`) e `cells`, cada uma com `key` e uma
origem — `{ kind: 'fragment', html }` (embutido, com o CSS adotado uma vez),
`{ kind: 'frame', url }` (a página do item num iframe) ou `{ kind: 'none' }`. O
slot `content` desenha a célula de outro jeito. `cropMarks` (padrão `true`),
`maxColumns`, `printMode` (`'color'` | `'bw'`) e `labels`. Emite `layout` com a
grade e o número de páginas, ou `does-not-fit` com o motivo. De onde vêm os
itens é com quem usa. As cores de tela são propriedades CSS com padrão:
`--storytype-print-sheet-grid-notice-border`, `-notice-bg`, `-notice-color` e
`-page-shadow`; a célula vazia usa `--storytype-print-muted`.

```ts
import PrintSheetGrid from '@storytype/components/templates/print-sheet-grid';
import { PAPERS } from '@storytype/components/utils/print-geometry';
```

### `utils/earcon` e `utils/user-interaction`

O som do alarme, sintetizado pela Web Audio, sem arquivo de áudio:
`alarmPhase(elapsedMs)` (a fase pelo tempo sem reconhecimento: mais alto e mais
frequente aos 20 s, sirene aos 60 s), `buildEarconSchedule` e `buildSiren` (as
agendas, testáveis sem `AudioContext`), `playEarcon(ctx)` e `playSiren(ctx)`.
`onUserInteraction(callback)` espera o primeiro clique, toque ou tecla, que é
quando o navegador libera o áudio.

São a base do painel de bandeja: `AlarmAudio` (`atoms/alarm-audio`),
`ErrorMessage` (`atoms/error-message`), `ConnectionStatus`
(`molecules/connection-status`), `CounterPanel` (`organisms/counter-panel`) e
`TrayBoardScreen` (`templates/tray-board-screen`). Todo texto visível vem das
props, com padrão em inglês. O logo vem de `logoUrl`. As cores são custom
properties de CSS, definidas em qualquer ancestral: `--storytype-counter-panel-bg`,
`-fg` e `-alert`, e `--storytype-connection-status-success`, `-warning`,
`-danger` e `-info`. O painel é escuro: separadores, rótulos e botões são em
branco translúcido.

Import com escopo por camada:

```ts
import Avatar from '@storytype/components/atoms/Avatar';
```

## Player e livro

O `Icon` (`atoms/icon`) desenha um componente de ícone — os do `@lucide/vue`, ou
qualquer componente que aceite `size` e `stroke-width` — com 18px e traço 1,75
por padrão; sem `ariaLabel`, é decorativo. O `Button` (`atoms/button`) é
`outline`, `primary` ou `ghost`, `md` (40px) ou `sm` (32px), com `icon`
opcional à esquerda; `pressed` marca a escolha atual de um grupo
(`aria-pressed`), e sem texto no slot ele vira botão só de ícone, com o nome em
`ariaLabel`. O `PlaybackControls` (`molecules/playback-controls`) junta
anterior, iniciar/pausar/retomar/repetir (conforme o `state`) e próximo com a
posição (`3 of 10`); todo texto vem de `labels` e de `formatPosition`.

O `FlipBook` (`molecules/flip-book`) é um livro aberto em uma página ou em duas
sobre a lombada, com a folha virando em 3D. As páginas são URLs de imagem; a
página aberta é a prop `page`, e arrastar ou deslizar vira a folha e emite
`flip`; até uma página distante, as folhas passam uma a uma, dentro de
`maxPassageMs`. Com `binding: 'top'`, a lombada fica em cima, como num bloco ou
num calendário de parede: as páginas empilham, a folha vira para cima e o
arraste vertical a vira. As funções puras por trás dele — a geometria da virada e o
`visiblePages` — ficam em `utils/page-flip`. É adaptado do flipbook-vue (MIT); a
licença fica ao lado do componente.

Medidas e cores são custom properties de CSS, lidas com padrão, então valem de
qualquer ancestral ou do próprio elemento: `--storytype-button-height`,
`-sm-height`, `-radius`, `-border-color`, `-bg`, `-hover-bg`, `-color`,
`-font-family`, `-font-size`, `-sm-font-size`, `-font-weight`,
`-letter-spacing`, `-transition`, `-primary-bg`, `-primary-hover-bg`,
`-primary-color`, `-pressed-bg`, `-pressed-border-color`, `-pressed-color` e
`-focus-color`; e `--storytype-playback-controls-position-color`,
`-position-font-size`, `-position-font-weight` e `-font-family`.

```ts
import { ChevronRight } from '@lucide/vue';
import Button from '@storytype/components/atoms/button';
import PlaybackControls from '@storytype/components/molecules/playback-controls';
import '@storytype/components/styles';
```

## Leitor

`ContentReader` (`organisms/content-reader`) é uma tela de leitura para
documentos, relatórios, acordos, episódios e histórias: os itens à esquerda
(`ReaderNavigation`), o conteúdo no centro e, à direita, um guia
(`ReaderGuide`) que explica em palavras simples o item em foco. Em cima, os
interruptores da leitura e as ações do projeto (`toolbar-start`,
`toolbar-end`: "pedir modificações", "assinar"). Não tem domínio: o projeto
traz os itens, o conteúdo, as explicações e as ações pelos slots.

`format` diz como o centro aparece; os itens, o guia e os interruptores são os
mesmos:

| `format` | O centro | Slot |
|---|---|---|
| `scroll` | os itens um depois do outro | `item` |
| `sheets` | folhas de papel numeradas sobre a mesa, reduzidas para caber, impressas uma por página; o projeto pagina e marca as âncoras com `data-reader-item` | `sheet`, `cover` |
| `audio` | o player e a transcrição (`AudioTranscriptPlayer`); os itens são partes com `start` e o foco acompanha o áudio | `transcript-line` |
| `stage` | o que o projeto desenhar (um livro, uma grade de quadros) | `stage` |

Quatro estados independentes, cada um um `v-model`: `focused` (o item em
foco), `navigationVisible`, `guideVisible` e `simpleReading`. Todo
`SimpleTerm` (`atoms/simple-term`) dentro do leitor segue `simpleReading` por
`composables/use-simple-reading`: mostra a versão simples do termo marcado, e a
outra versão fica no `title`. `ToggleSwitch` (`atoms/toggle-switch`) desenha
os interruptores.

- **Foco.** Na rolagem, fica em foco o item cujo topo passou da linha de
  leitura. A linha descansa em `readingLine` (0,35 da altura visível) e, perto
  das pontas da rolagem, percorre a tela — do topo, no começo, até a base, no
  fim —, para que todo item ganhe o foco, inclusive os curtos no fim de uma
  página curta. No fim da página, o item escolhido na navegação mantém o foco
  enquanto está na tela. O clique num
  item, a navegação e as setas do guia também o movem; `conductor: 'playback'`
  deixa o foco com o projeto (ou com o áudio). O evento `focus` diz o que o
  moveu.
- **Rolagem.** `scrollMode: 'page'` rola a janela, com a navegação e o guia
  presos ao lado do conteúdo; `'areas'` faz cada coluna rolar sozinha nas telas
  largas.
- **Endereço.** Com `syncAddress`, o hash guarda a leitura
  (`#<item>&guide=0&simple=1&t=42`) e a restaura ao abrir.
- **Telas estreitas.** Abaixo de 1181 px a navegação vira gaveta; abaixo de
  761 px o guia vai logo abaixo do item em foco (`mobileGuide: 'inline'`) ou
  para uma folha que sobe de baixo (`'sheet'`).
- **Impressão.** Só o conteúdo imprime; em `sheets`, uma folha por página.

As regras puras por trás — o item na linha de leitura, o item tocando num
instante, o endereço — estão em `utils/reading-focus`. Todo texto vem de
`labels` (e `audioLabels`), em inglês por padrão. Tamanhos e cores são
propriedades `--storytype-content-reader-*`.

```ts
import ContentReader from '@storytype/components/organisms/content-reader';
import SimpleTerm from '@storytype/components/atoms/simple-term';
import '@storytype/components/styles';
```

## Tour guiado

`GuidedTour` (`organisms/guided-tour`) mostra a uma pessoa, na própria tela,
para que serve cada área: acende uma área por vez, com um balão que traz o
título, um ou mais parágrafos, a posição (`2 of 5`), voltar, avançar e fechar.
Espera a pessoa em cada passo: sem avanço automático e sem contagem regressiva.
Esc fecha; as setas andam.

O texto vem do app, num roteiro por tipo de pessoa (`GuidedTourScript`); o
componente só tem os `labels` e o `formatPosition`, em inglês por padrão.

- **Passos.** `target` é um seletor CSS; o título logo acima dele acende junto.
  Passo sem alvo mostra o balão no centro; passo cujo alvo não está na tela (ou
  está escondido neste tamanho) é pulado. `open` aciona um botão antes do passo,
  como o de um menu que se abre para mostrar um item dele.
- **Telas.** Um passo com `screen` diferente da tela mostrada emite `navigate`
  (`{ screen, step }`); o app vai até lá, atualiza `screen`, e o tour continua
  daquele passo. Funciona com o tour no layout ou desenhado por cada tela.
- **Primeira visita.** Abre sozinho (em `script.startScreen`, quando houver), e
  o navegador guarda que foi visto, em `guided-tour:<id>`. Quem fecha ou conclui
  não o vê de novo sozinho; `v-model:open` ou `start()` mostram de novo a
  qualquer momento.
- **Documentação viva.** `findMissingTourTargets(script, { screen, root })`
  lista os passos de uma tela cujo alvo, ou cujo botão a acionar, não está nela.
  Chamada nos testes do app, falha quando a tela muda e deixa o tour para trás.

As cores são propriedades `--storytype-guided-tour-*`, sobre o `--q-primary`.

```ts
import GuidedTour, { findMissingTourTargets } from '@storytype/components/organisms/guided-tour';

// No teste da tela de documentos do app:
expect(findMissingTourTargets(roteiro, { screen: 'documentos' })).toEqual([]);
```

## Padrão

Todo componente traz 5 arquivos na sua pasta:

```
Avatar/
├── Avatar.vue        # template no topo, <script setup lang="ts">
├── Avatar.types.ts   # AvatarType primeiro, depois Models/Props/Emits/Slots
├── Avatar.stories.ts # stories com play functions + docs ao vivo
├── Avatar.mock.ts    # generateMockData(): AvatarType
└── index.ts          # apenas exports
```

### Porte de qualidade (para todo componente)

1. **Docs com objetivo** — `parameters.docs.description.component` + story
   "Objetivo / Objective" explicando finalidade e quando usar.
2. **Responsividade** — stories em viewports `mobile`, `tablet`, `desktop`
   quando o componente for adaptável.
3. **Slots nomeados** — pontos de personalização expostos como slots nomeados
   documentados em `.types.ts` (`[Nome]Slots`).
4. **Cores no padrão Quasar** — usa CSS custom props / paleta `--q-*`, nunca cor
   fixa no código.
5. **Acessibilidade** — `pnpm test:a11y` (axe via `@storybook/test-runner`) roda
   antes do commit.

## Desenvolvimento

```bash
pnpm install
pnpm storybook     # dev local (http://localhost:6006)
pnpm validate      # analyze + unit + a11y + build
```

## Contribuição

Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

MIT

---

## English

See [README.md](README.md).
