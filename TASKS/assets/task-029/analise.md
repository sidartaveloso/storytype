# Task-029 — Análise das prévias de publicação (prepara a task-028)

Data: 2026-12-04. Rodada no sandcastle, com `/repositorios` montado somente leitura.

Os caminhos e nomes dos projetos privados de origem ficam numa cópia privada desta análise. Aqui, cada peça é citada pelo que faz.

## 1. As peças da task-028

### Entrada comum

Todas as prévias recebem o mesmo tipo de publicação, sem depender de um padrão de divulgação:

- `autor`: nome, subtítulo (cargo, "membro do grupo"), avatar (URL opcional, com iniciais como
  reserva);
- `texto`: texto puro. Cada meio interpreta do seu jeito: markdown no Discord, `*negrito*` no
  WhatsApp, hashtags no LinkedIn e no Instagram;
- `midias[]`: lista, e não imagem única. Cada item tem `tipo: 'imagem' | 'video' | 'documento'`,
  `src`, `alt`, `cartaz` (poster, obrigatório no vídeo para a captura estática), `duracao` opcional
  e, no documento, `paginas[]` (imagens das páginas) e `titulo`;
- `quando`: `Date` ou ISO;
- `repercussao` opcional: reações por tipo, comentários (com respostas), compartilhamentos e
  visualizações;
- `link` opcional, que vira o adesivo de link na Story;
- `marca` da faixa de simulação: texto, cor e símbolo, vindos do projeto. Nenhuma marca fica no
  Storytype.

### Formatos por meio

| Meio | Formatos | Observações |
| --- | --- | --- |
| LinkedIn | texto; texto com imagem; carrossel de documento; vídeo | "…ver mais" depois de ~3 linhas; reações por tipo; comentários com respostas |
| WhatsApp (grupo) | texto; imagem com legenda; vídeo com legenda; Status (9:16) | balão com nome do remetente, hora e ✓✓; formatação `*_~```` |
| Instagram | post de imagem (1:1 e 4:5); carrossel; vídeo/Reels (9:16); Story (9:16, em sequência, com barra de progresso) | legenda com "mais"; pontos e contador "1/5" no carrossel |
| Discord | mensagem em markdown; anexo de imagem ou vídeo | nome colorido, hora, embed de link |

Ponto para Sidarta decidir: a task-028 pede "stories de cada uma". **O LinkedIn encerrou os Stories em
2021, e o Discord nunca os teve.** Story de verdade só existe no Instagram e no WhatsApp (Status).
Para LinkedIn e Discord, a sugestão é não ter Story e registrar isso na própria task-028.

### As peças, e onde cada uma mora

Segue o desenho aceito na task-028: `utils/` em TS puro, que devolve dados ou HTML e serve a quem
gera página estática ou captura com Playwright; componentes e composables Vue para quem usa Vue.
Componente em pasta kebab-case com o conjunto de arquivos em PascalCase
(`.vue/.types.ts/.spec.ts/.stories.ts/.mock.ts/index.ts`); util e composable em kebab-case
(`padroes/estrutura-de-modulos.md`).

| # | Peça | Onde | Nível / pasta sugerida |
| --- | --- | --- | --- |
| 1 | Tipos da publicação (autor, mídia, repercussão, marca) | `utils/` | `utils/publication-preview/publication-preview.types.ts` |
| 2 | Iniciais de um nome | `utils/` | `utils/initials/` |
| 3 | Número compacto ("1,2 mil", "12 mi") por locale | `utils/` | `utils/compact-number/` (`Intl.NumberFormat`, `notation: 'compact'`) |
| 4 | Tempo relativo por meio ("3 h", "há 3 horas", "3h", "Hoje às 14:05") | `utils/` | `utils/relative-time/` (`Intl.RelativeTimeFormat`, sem dayjs) |
| 5 | Texto do WhatsApp (`*negrito*`, `_itálico_`, `~riscado~`, monoespaçado, links) para HTML seguro | `utils/` | `utils/whatsapp-text/` |
| 6 | Markdown do Discord (negrito, itálico, sublinhado, riscado, código, bloco, citação, spoiler, títulos, listas, links, menções) para HTML seguro | `utils/` | `utils/discord-markdown/` |
| 7 | Texto de feed (hashtags, menções, corte "…ver mais" por linhas) | `utils/` | `utils/feed-text/` |
| 8 | Proporções e recorte de mídia (1:1, 4:5, 1.91:1, 9:16) | `utils/` | `utils/media-aspect/` |
| 9 | Sequência de Story: duração de cada item (imagem fixa, vídeo pela duração), item atual e progresso a partir do tempo decorrido | `utils/` | `utils/story-sequence/` |
| 10 | HTML estático de cada prévia (LinkedIn, WhatsApp, Instagram, Discord, Story pelo cartaz) | `utils/` | `utils/linkedin-preview/`, `utils/whatsapp-preview/`, `utils/instagram-preview/`, `utils/discord-preview/`, `utils/story-preview/` |
| 11 | Avatar com imagem, iniciais de reserva e anel de Story | Vue | atom `avatar`, que já existe e será estendido (ver §2) |
| 12 | Ícones das reações e das ações (curtir, comentar, compartilhar, enviar, salvar, ✓✓) | Vue | atom `icon`, que já existe, mais um conjunto próprio de SVG. Sem logos das plataformas |
| 13 | Faixa de simulação com a marca de fora (texto, cor e símbolo) | Vue | atom `simulation-banner` |
| 14 | Tocador de vídeo com cartaz (estático para a captura; toca, mudo, na Story) | Vue | atom `media-video` |
| 15 | Barra de progresso da Story (segmentos) | Vue | atom `story-progress` |
| 16 | Balão de mensagem (rabicho, remetente, hora, ✓✓, mídia com legenda) | Vue | molecule `message-bubble`, sobre um atom `speech-bubble` (ver §2) |
| 17 | Cabeçalho de autor (avatar, nome, subtítulo, quando, "seguir") | Vue | molecule `author-header` |
| 18 | Barra de reações (ícones por tipo, total, comentários, compartilhamentos) | Vue | molecule `reaction-bar` |
| 19 | Comentário com respostas e avatares | Vue | molecule `comment-item` e organism `comment-thread` |
| 20 | Carrossel de mídia (imagem e vídeo; pontos, contador, setas, swipe e teclado) | Vue | molecule `media-carousel` + composable `use-carousel` |
| 21 | Carrossel de documento (páginas, título, "3 / 12") | Vue | molecule `document-carousel` (usa o `use-carousel`) |
| 22 | Conteúdo em markdown do Discord | Vue | molecule `markdown-content` (renderiza o HTML do util 6) |
| 23 | Adesivo/cartão de link (link direto da Story; prévia de link no WhatsApp e no Discord) | Vue | molecule `link-card` |
| 24 | Tocador de Story (9:16, toque à esquerda/direita, segurar para pausar, avança sozinho) | Vue | composable `use-story-player` (usa o util 9) |
| 25 | Prévia do LinkedIn | Vue | organism `linkedin-post-preview` |
| 26 | Prévia do grupo de WhatsApp | Vue | organism `whatsapp-chat-preview` |
| 27 | Prévia do Instagram (post, carrossel, Reels) | Vue | organism `instagram-post-preview` |
| 28 | Prévia do Discord | Vue | organism `discord-message-preview` |
| 29 | Story (Instagram e Status do WhatsApp), com barra de progresso e link | Vue | organism `story-preview` |
| 30 | Moldura de celular (9:16, barra de status) e coluna de feed no desktop | Vue | template `device-frame` |
| 31 | Mesa de aprovação: a mesma publicação em todos os meios, lado a lado, com a faixa | Vue | template `publication-preview-board` |

Sobre o Quasar: o `@storytype/components` depende dele (o `Avatar` usa `q-avatar`). Sugiro que esta
família não use Quasar. O HTML dos `utils/` não pode depender dele, e o componente Vue fica igual ao
HTML estático se os dois usarem o mesmo CSS. O primeiro consumidor, um exemplo de referência
público, também não precisaria trazer o Quasar.

## 2. O que já existe nos outros projetos

Busca nos outros repositórios de Sidarta, montados somente leitura (cerca de 3.700 arquivos `.vue`, sem contar `node_modules` e `dist`), e nos catálogos de componentes que eles têm: os `storybook-static/index.json`, os READMEs e as listas de componentes, num total de mais de 1.200 entradas.

A versão com os caminhos de origem fica num repositório privado de Sidarta. Aqui, cada componente é citado pelo que faz, e a origem aparece como "projeto privado", a não ser quando o projeto é público (o taskin).

A prévia fiel do LinkedIn citada na task-028 existe, num projeto privado, fora do que esta rodada tinha montado. Ela é render puro (os dados entram, o HTML sai): reações por tipo, comentários com avatar e a faixa de simulação. É candidata a **mover** para o P18, com a marca vinda de fora.

### Componentes úteis encontrados

Esforço: baixo, médio ou alto. "Mover" quer dizer: trazer para o Storytype, passar pelo `normalize`,
deixar a marca personalizável por prop ou variável CSS e fazer o projeto de origem importar do
`@storytype/components`.

| Componente (origem) | O que faz | O que falta para a task-028 | Proposta | Esforço |
| --- | --- | --- | --- | --- |
| `sidartaveloso/taskin/packages/design-vue/src/components/atoms/Avatar.vue` (+ `.types.ts`, `.test.ts`, stories) | Imagem com reserva de iniciais (primeiro e último nome); volta às iniciais quando a imagem falha (`@error`); tamanhos sm a xl; sem dependências | Anel de Story; cor de fundo derivada do nome | **Fundir no `avatar` do Storytype**, que já existe mas usa `q-avatar` e não trata imagem quebrada. O Storytype ganha a reserva no erro e o anel e perde o Quasar nesse atom. O design-vue do taskin passa a importar daqui | baixo |
| `sidartaveloso/taskin/packages/design-vue/src/components/atoms/speech-bubble/SpeechBubble.vue` (340 l., `speech-bubble-shapes.ts`) | Balão com rabicho em SVG, lado esquerdo ou direito, várias formas, tema por `--speech-bubble-*` | Forma "mensagem" (rabicho reto no canto superior); slot de rodapé para hora e ✓✓ | **Mover** como atom `speech-bubble`, com as formas do mascote como variantes. O `message-bubble` se compõe dele. O mascote do taskin passa a importar daqui | médio |
| `sidartaveloso/taskin/packages/design-vue/src/components/atoms/ProgressBar.vue` | Barra acessível (`role=progressbar`) | Segmentos e animação por tempo | **Referência** para o `story-progress`; mover não compensa | — |
| Carrossel de imagens de um projeto privado (140 l.) | Carrossel com setas, swipe, laço, spinner e reserva no erro | Pontos, contador, slide de vídeo; depende de `QCarousel` | **Reescrever** como `media-carousel` + `use-carousel`, com `scroll-snap` e sem Quasar, mantendo a API simples dele. Depois, o projeto de origem troca o dele pelo do Storytype | médio |
| Faixa de miniaturas de um projeto privado (470 l.) | Faixa de miniaturas com `tablist`, `scroll-snap`, setas e reordenação; só Vue | — | **Mover** como molecule `thumbnail-strip`: é a base da navegação por miniaturas do carrossel de documento e dos destaques de Story. O projeto de origem passa a importar daqui | baixo |
| Navegação de páginas de um leitor de relatórios, num projeto privado (94 l.) | Contador "3 / 10" e pontos de página; só CSS | Setas | **Mover** como molecule `page-indicator` (pontos e contador), usada pelos dois carrosséis. O leitor de relatórios de origem passa a importar daqui | baixo |
| Composable de leitura no celular de um projeto privado | Gesto de toque para virar página | É vertical e pensado para relatório | **Referência** para o swipe do `use-carousel` e do `use-story-player` | — |
| Visualizador de imagens de um projeto privado (2.451 l.) | Lightbox com zoom, tela cheia, teclado e swipe | Grande demais: traz edição e variações | **Referência** de teclado e tela cheia. Lightbox fica fora da task-028 | — |
| Painel de indicadores de um projeto privado | `Intl.NumberFormat('pt-BR', { notation: 'compact' })` | Está dentro de um painel de domínio | **Extrair a ideia** para `utils/compact-number` (uma linha; não há o que mover) | baixo |
| Chat de um projeto privado | `getInitials()` e `formatDateTime()` | Componente acoplado ao domínio e ao Quasar | Extrair só a ideia para `utils/initials` e `utils/relative-time` | baixo |
| Story de vitrine de um app privado (moldura de celular em CSS) | Moldura de celular em CSS (360×800, raio 48 px) para mostrar uma tela | Barra de status, recorte da câmera | **Mover** o CSS como template `device-frame`. O app de origem passa a usar o template nas suas stories de vitrine | baixo |
| `sidartaveloso/sidartaveloso/apps/site/src/components/atoms/aviso-edicao-ia/AvisoEdicaoIA.vue` (121 l.) | Selo com painel (fecha com Esc e com clique fora) que avisa uso de IA; rótulos de um pacote de identidade | Outro texto e outra forma (faixa) | **Referência** de acessibilidade para o `simulation-banner`. O aviso de IA pode virar variante dele mais tarde, mas isso não entra agora | — |
| Módulo de markdown de um projeto privado (165 l.) | Markdown com `marked`, escape do HTML cru, slugs de título | Dialeto do Discord (spoiler, menção, `>>>`, sublinhado `__`) | **Referência** de escape. O `utils/discord-markdown` é próprio e sem dependência (decisão abaixo) | — |
| Miniatura de PDF de um projeto privado | Desenha a 1ª página de um PDF com `pdfjs-dist`, com cache e injeção para testes | Todas as páginas | **Fora do Storytype por ora**: o carrossel de documento recebe as páginas já como imagens. Se um dia o Storytype renderizar PDF, este é o ponto de partida | — |
| Componente de ícone de um projeto privado (35 l.) | Mapa nome → paths SVG, no estilo do Lucide | Ícones de reação e de ação | **Referência**. O Storytype já usa `@lucide/vue` no atom `icon`; os ícones de reação são SVG próprios | — |
| Linha do tempo de um projeto privado (avatar, perfil, hora) | Avatar e perfil com Options API | — | Descartar: o avatar do taskin é melhor | — |

Sem nada aproveitável nos repositórios montados: o tocador de Story, a barra de progresso
segmentada, o tocador de vídeo com cartaz, a barra de reações, os comentários com respostas, o
cartão de link e as próprias prévias por meio. Esses são feitos do zero, com a Automattic e a Skyra
(task-028) apenas como referência de medidas.

## 3. Ordem sugerida

1. **Base pura**: tipos da publicação; iniciais, número compacto, tempo relativo e proporções de
   mídia. Sem Vue, rápido de testar, e tudo depende disso.
2. **Movimentos de baixo risco**: avatar (fusão), `page-indicator`, `thumbnail-strip`,
   `device-frame`. Cada um com o projeto de origem atualizado numa task própria lá.
3. **Átomos novos**: `simulation-banner`, `media-video`, `story-progress`, ícones de reação;
   `speech-bubble` movido.
4. **Texto**: `whatsapp-text`, `discord-markdown`, `feed-text`.
5. **Moléculas**: `author-header`, `reaction-bar`, `comment-item`/`comment-thread`,
   `message-bubble`, `media-carousel` (+ `use-carousel`), `document-carousel`, `markdown-content`,
   `link-card`.
6. **Prévias, uma por meio**, cada uma com o HTML estático em `utils/` e o organism Vue, nesta ordem:
   LinkedIn (é a que já tem consumidor), WhatsApp, Instagram e Discord.
7. **Story**: `story-sequence`, `use-story-player`, `story-preview` (Instagram e Status do WhatsApp),
   com o HTML estático pelo cartaz.
8. **Mesa de aprovação** (`publication-preview-board`) e a troca das maquetes improvisadas do
   primeiro consumidor.

## 4. Para Sidarta decidir

- Montar, antes da peça de Story, o projeto privado de Stories em Vue que a rodada não tinha.
- Stories só no Instagram e no WhatsApp (LinkedIn e Discord não têm).
- Família sem Quasar (sugestão) e nomes em inglês nas props, como pede a task-009. O `avatar` atual
  usa `titulo` e `subtitulo`; a fusão é a hora de decidir se renomeia.
- `discord-markdown` e `whatsapp-text` próprios, sem dependência (sugestão), ou com `marked`. O
  dialeto do Discord pede extensões de qualquer jeito, e o HTML precisa sair igual no util e no Vue.
- Sem logos das plataformas no Storytype (são marcas de terceiros): a prévia imita o layout, e o
  logo, se for preciso, entra pelo projeto, como a marca da faixa.
- Node da imagem do sandcastle (24, como pede a task) contra o `.tool-versions` (22.22.3).

## 5. Verificação na entrada da rodada (antes de qualquer mudança)

Registrado para não esconder o que já estava vermelho:

| Comando | Resultado na base | Causa |
| --- | --- | --- |
| `pnpm taskin start 029` | falhou: "not initialized" | O `.taskin.json` é ignorado pelo git, e a worktree nova não o tem. Resolvido na rodada com `pnpm taskin init -p fs`, que o setup do sandcastle agora faz sozinho |
| `pnpm check` | **vermelho**: 18 erros, 57 avisos | Já estava assim antes da rodada. Formatação em arquivos da task-027 (`content-reader`, `reader-guide`, `reader-navigation`, `audio-transcript-player`, `toggle-switch`, `simple-term`, `reading-focus`, `use-simple-reading`); lint no `packages/cli` (`noNonNullAssertion`, `useNodejsImportProtocol`, `useTemplate`) e em `docs/tests/pages.spec.ts`. Não foi corrigido aqui, porque está fora do escopo; a task-011 (CI rodar typecheck e lint) é o lugar |
| `pnpm typecheck` | vermelho sem build; **verde depois de `pnpm build`** | Os pacotes do workspace se enxergam pelo `dist` (`Cannot find module '@storytype/sounds'`). O setup do sandcastle agora faz o build |
| `pnpm test` | **vermelho** | Não há Chromium na imagem usada nesta rodada (`Executable doesn't exist at .../chromium_headless_shell-1228/...`): o docs (Playwright, 15 falhas) e as stories do `@storytype/components` (modo navegador). Fora disso, verde: components 395 testes, cli 237, sounds 66, sounds-earshot 42. O `Dockerfile` versionado instala o Chromium do Playwright 1.61.1 |

Também nesta rodada: um `pnpm add` dentro do container recusa o `node_modules` do setup, porque o
store fica em outro lugar ("linked from the store at /home/agent/.pnpm-store"). O `main.ts` agora passa
`npm_config_store_dir` ao agente.

**Incidente da rodada.** Para validar o `main.ts`, eu o rodei dentro do container
(`SANDCASTLE_TASK=028`). O sandcastle começa toda rodada com `git worktree prune`. Como a worktree
em uso está registrada pelo caminho do host, que não existe no container, o prune apagou
`.git/worktrees/` no `.git` do host, que a rodada monta com escrita. O git da worktree parou de
funcionar. Nenhum commit nem branch se perdeu: refiz o registro (`HEAD`, `commondir`, `gitdir`,
no formato do git) e o índice com `git reset`. A rodada tentada não criou branch nem worktree.
Agora o `main.ts` recusa começar quando a worktree registrada não existe no disco visível (lição 11
do `.sandcastle/README.md`). Se o sandcastle do host reclamar da worktree desta rodada na hora de
mesclar ou limpar, a causa é esta.

O resultado da verificação no fim da rodada está na mensagem do commit e na task-029.
