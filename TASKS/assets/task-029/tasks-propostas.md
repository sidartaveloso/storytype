# Tasks propostas (task-029)

Estas tasks **não foram criadas**. Elas nascem na develop, depois que Sidarta ler a
[análise](analise.md). Numeração provisória (P01, P02…). As dependências usam essa numeração.

Para cada task de componente vale a regra do sandcastle: antes de criar, procurar em `/repositorios`;
quando houver origem, o componente vem para o Storytype pelo `normalize`, com a marca
personalizável, e o projeto de origem passa a importá-lo daqui numa task aberta lá. No Storytype, o
componente é citado pelo que faz.

Quando a task cria componente, ela inclui o conjunto inteiro (`.vue`, `.types.ts`, `.spec.ts`,
`.stories.ts`, `.mock.ts` e `index.ts`) e a evidência visual em `TASKS/assets/task-<ID>/`.

---

## Base pura (`utils/`)

### P01 — Tipos da publicação para as prévias
- **Tipo:** feat
- **Descrição:** `utils/publication-preview/publication-preview.types.ts` com publicação, autor,
  mídia (`imagem | video | documento`, com `cartaz` obrigatório no vídeo, `duracao`, `paginas[]`),
  repercussão (reações por tipo, comentários com respostas, compartilhamentos, visualizações),
  link e marca da faixa (texto, cor, símbolo). Inclui um mock de publicação em cada formato, que
  alimenta os testes e as stories de todas as outras tasks.
- **Dependências:** nenhuma.

### P02 — Iniciais, número compacto e tempo relativo
- **Tipo:** feat
- **Descrição:** três utils puros com testes: `utils/initials`, `utils/compact-number`
  (`Intl.NumberFormat` compacto, por locale) e `utils/relative-time` (`Intl.RelativeTimeFormat`, com
  os estilos de cada meio: "3 h", "há 3 horas", "3h", "Hoje às 14:05"). Sem dayjs nem luxon.
- **Dependências:** nenhuma.

### P03 — Proporções e recorte de mídia
- **Tipo:** feat
- **Descrição:** `utils/media-aspect`: proporções por meio e formato (1:1, 4:5, 1.91:1, 9:16) e o
  recorte (`object-fit`/`object-position`) de uma mídia numa caixa.
- **Dependências:** P01.

### P04 — Texto do WhatsApp, markdown do Discord e texto de feed
- **Tipo:** feat
- **Descrição:** `utils/whatsapp-text`, `utils/discord-markdown` e `utils/feed-text` (hashtags,
  menções, corte "…ver mais" por linhas). Todos devolvem HTML seguro, com o HTML de entrada
  escapado. Sem dependência, salvo decisão contrária de Sidarta (ver a análise, §4).
- **Dependências:** nenhuma.

### P05 — Sequência de Story
- **Tipo:** feat
- **Descrição:** `utils/story-sequence`: dada a lista de mídias, a duração de cada item (imagem
  fixa, vídeo pela duração) e, a partir do tempo decorrido, o item atual e o progresso de cada
  segmento. Função pura, testada sem relógio.
- **Dependências:** P01.

## Movimentos (vêm de outros projetos)

### P06 — Avatar: reserva de iniciais quando a imagem falha e anel de Story
- **Tipo:** refactor
- **Descrição:** fundir no atom `avatar` do Storytype o avatar do design system do mascote: volta
  às iniciais quando a imagem não carrega (`@error`) e o anel de Story; tirar o `q-avatar`. Decidir
  aqui os nomes das props (`titulo`/`subtitulo` ou inglês, task-009). Na origem: task para importar
  o avatar do `@storytype/components`.
- **Dependências:** P02.

### P07 — Indicador de página (pontos e contador)
- **Tipo:** feat
- **Descrição:** mover a navegação de páginas de um leitor de relatórios (pontos e "3 / 10", só
  CSS) para a molecule `page-indicator`, com cores por variável CSS. Na origem: task para importar
  daqui.
- **Dependências:** nenhuma.

### P08 — Faixa de miniaturas
- **Tipo:** feat
- **Descrição:** mover a faixa de miniaturas acessível (`tablist`, `scroll-snap`, setas,
  reordenação opcional) para a molecule `thumbnail-strip`. Na origem: task para importar daqui.
- **Dependências:** nenhuma.

### P09 — Moldura de celular
- **Tipo:** feat
- **Descrição:** template `device-frame` a partir da moldura em CSS de uma vitrine de Storybook:
  9:16, raio e borda por variável, barra de status opcional, e uma variante "coluna de feed" para o
  desktop. Na origem: task para as stories de vitrine usarem o template.
- **Dependências:** nenhuma.

### P10 — Balão de fala
- **Tipo:** feat
- **Descrição:** mover o balão de fala com rabicho em SVG (formas, lado, tema por variável CSS) para
  o atom `speech-bubble` e acrescentar a forma "mensagem" (rabicho reto no canto superior) e um slot
  de rodapé. Na origem (o mascote): task para importar daqui.
- **Dependências:** nenhuma.

## Átomos novos

### P11 — Faixa de simulação
- **Tipo:** feat
- **Descrição:** atom `simulation-banner`: avisa que a prévia é uma simulação, com texto, cor e
  símbolo vindos do projeto. Nenhuma marca no Storytype. Acessível (`role="note"`, contraste
  verificado nas stories).
- **Dependências:** P01.

### P12 — Vídeo com cartaz
- **Tipo:** feat
- **Descrição:** atom `media-video`: mostra o cartaz na captura estática e toca, mudo e em laço,
  quando pedido (`playing`). Emite a duração conhecida e o fim. Respeita `prefers-reduced-motion`.
- **Dependências:** P01.

### P13 — Barra de progresso da Story e ícones de reação
- **Tipo:** feat
- **Descrição:** atom `story-progress` (segmentos, um por item; o atual preenchido pelo progresso)
  e o conjunto de ícones de reação e de ação em SVG próprio, usado pelo atom `icon`. Sem logos das
  plataformas.
- **Dependências:** P05.

## Moléculas

### P14 — Cabeçalho de autor, barra de reações e comentários
- **Tipo:** feat
- **Descrição:** molecule `author-header` (avatar, nome, subtítulo, quando, ação opcional),
  molecule `reaction-bar` (ícones por tipo, total compacto, comentários, compartilhamentos), molecule
  `comment-item` e organism `comment-thread` (respostas aninhadas, com avatares).
- **Dependências:** P02, P06, P13.

### P15 — Balão de mensagem
- **Tipo:** feat
- **Descrição:** molecule `message-bubble`: remetente (com cor no grupo), texto formatado, hora,
  ✓✓, mídia com legenda (imagem ou vídeo) e cartão de link.
- **Dependências:** P04, P10, P12, P17.

### P16 — Carrossel de mídia e de documento
- **Tipo:** feat
- **Descrição:** composable `use-carousel` (índice, anterior/próximo, swipe, teclado), molecule
  `media-carousel` (imagem e vídeo; `scroll-snap`; pontos e contador do P07) e molecule
  `document-carousel` (páginas já como imagens, título e "3 / 12"). O comportamento do carrossel de um
  projeto privado serve de referência, e esse projeto pode adotá-lo depois.
- **Dependências:** P03, P07, P08, P12.

### P17 — Conteúdo em markdown e cartão de link
- **Tipo:** feat
- **Descrição:** molecule `markdown-content` (renderiza o HTML do P04, com spoiler clicável) e
  molecule `link-card` (cartão de link, e adesivo de link na Story).
- **Dependências:** P04.

## Prévias por meio (organism Vue + HTML estático em `utils/`)

### P18 — Prévia do LinkedIn
- **Tipo:** feat
- **Descrição:** organism `linkedin-post-preview` e `utils/linkedin-preview` (HTML estático), nos
  formatos texto, texto com imagem, carrossel de documento e vídeo; corte "…ver mais"; reações
  por tipo; comentários com respostas; faixa de simulação. Se Sidarta apontar a página fiel que
  já existe (análise, §2), ela é a referência visual e sai daqui como peça pura.
- **Dependências:** P01, P04, P11, P14, P16.

### P19 — Prévia do grupo de WhatsApp
- **Tipo:** feat
- **Descrição:** organism `whatsapp-chat-preview` e `utils/whatsapp-preview`: texto, imagem com
  legenda e vídeo com legenda, no fundo da conversa de grupo.
- **Dependências:** P11, P15.

### P20 — Prévia do Instagram
- **Tipo:** feat
- **Descrição:** organism `instagram-post-preview` e `utils/instagram-preview`: post de imagem (1:1
  e 4:5), carrossel e vídeo/Reels (9:16), legenda com "mais".
- **Dependências:** P11, P14, P16.

### P21 — Prévia do Discord
- **Tipo:** feat
- **Descrição:** organism `discord-message-preview` e `utils/discord-preview`: mensagem em markdown
  com anexo de imagem ou vídeo e embed de link.
- **Dependências:** P11, P12, P17.

### P22 — Story (Instagram e Status do WhatsApp)
- **Tipo:** feat
- **Descrição:** composable `use-story-player` (avança sozinho, toque à esquerda/direita, segurar
  para pausar), organism `story-preview` em 9:16, com barra de progresso, cabeçalho e link direto da
  Story, e `utils/story-preview` (HTML estático pelo cartaz do item atual). LinkedIn e Discord
  ficam sem Story, salvo decisão contrária (análise, §1).
- **Dependências:** P05, P09, P11, P12, P13, P17. Antes de começar: montar o repositório de
  Stories em Vue que não estava montado nesta rodada (análise, §2).

### P23 — Mesa de aprovação
- **Tipo:** feat
- **Descrição:** template `publication-preview-board`: a mesma publicação em todos os meios e
  formatos, lado a lado, nas molduras do P09, com a faixa de simulação. É a peça que o primeiro
  consumidor (o exemplo de referência do padrão de engenharia público) usa no lugar das maquetes
  improvisadas.
- **Dependências:** P18, P19, P20, P21, P22.

---

## Fora da família, mas achado nesta rodada

- **`pnpm check` vermelho na develop** (análise, §5): formatação dos arquivos da task-027 e lint do
  `packages/cli`. Cabe na task-011 (CI rodar typecheck e lint), que já existe; ela não precisa de
  task nova.
