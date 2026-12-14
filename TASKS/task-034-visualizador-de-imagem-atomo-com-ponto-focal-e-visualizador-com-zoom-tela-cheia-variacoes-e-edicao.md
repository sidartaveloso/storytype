# Task 034 — Visualizador de imagem: átomo com ponto focal e visualizador com zoom, tela cheia, variações e edição

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-13). Trazer para o @storytype/components o conjunto de visualização de imagem que hoje vive num projeto: o átomo de imagem (ajuste, ponto focal com raio e respiro, recorte sem reprocessar a imagem), a faixa de miniaturas, a barra de edição (enviar, escolher existente, remover e reordenar) e o visualizador (zoom e arrasto derivados do ponto focal, layouts foco, foco lateral, galeria e imersivo, tela cheia, filtros por CSS, copiar como PNG, coleção de imagens). Nomes em inglês, textos trocáveis, tema por variáveis CSS. As variações deixam de ser fixas: quem usa declara as suas (nome, ponto focal, filtro), para o componente servir a qualquer assunto. Cada componente chega completo: .vue, .types.ts, mock, spec, stories com play function e index. Depois: o visualizador de evidências da visão dos casos de uso passa a usar o átomo para a imagem, e o projeto de origem passa a importar daqui. Pronto quando: storytype normalize e analyze ok, gates verdes, stories conferidas no navegador, comportamento igual ao do original.

## Tasks

- [x] Cálculo de recorte em `src/utils/image-crop` (funções puras) e o composable `useImageCrop`
- [x] `copyImageAsPng` em `src/utils/copy-image`
- [x] Átomo FocalImage: ajuste, ponto focal com raio e respiro, arrasto, redimensionamento, transição suave e modo de quadros contínuos; sem Quasar (esqueleto próprio e ícone do Lucide)
- [x] Moléculas ThumbnailStrip (faixa de miniaturas, com reordenação) e ImageEditBar (enviar, escolher existente, remover e mover)
- [x] Organismo ImageVariantsViewer: zoom e arrasto derivados do ponto focal, layouts foco, foco lateral, galeria e imersivo, tela cheia, filtros por CSS, copiar como PNG, coleção de imagens e edição
- [x] Variações declaradas por quem usa (`variants`), com quatro de fábrica: original, contexto, detalhe e alto contraste
- [x] Textos em inglês por padrão, com conjuntos prontos em português (`IMAGE_VIEWER_LABELS_PT_BR`, `IMAGE_EDIT_LABELS_PT_BR`)
- [x] Tema por variáveis `--storytype-image-viewer-*`, lidas pelo organismo e pelas duas moléculas
- [x] Specs e stories com play function de todos, com imagens de exemplo geradas em SVG
- [x] storytype analyze (125/135, a mesma nota da develop)
- [x] Gates: lint, typecheck, 907 testes unitários, 388 stories no Chromium com axe, build
- [x] Visualizador de evidências da visão dos casos de uso usando o átomo para a imagem (ver nota)
- [ ] Publicar a versão com o visualizador, para o projeto de origem importar daqui

## Notes

- Uso: `import { ImageVariantsViewer } from '@storytype/components'`, com `:images` (`ViewerImage[]`), `v-model:index`, `v-model:variant`, `v-model:layout`, `v-model:zoom`, `:variants` e `:labels`.
- Quem tinha as quatro variações fixas declara as suas em `variants` e dá o nome delas em `labels.variants`.
- O EvidenceViewer mostra a captura no tamanho dela, limitada pela tela, com a legenda colada na imagem. O FocalImage ocupa sempre a largura da caixa; trocar o `<img>` por ele muda esse visual (caixa de altura fixa, legenda afastada). Fica para decidir: manter o `<img>` ou dar zoom às evidências com o FocalImage.
- Decidido por Sidarta em 2026-12-14: as evidências usam o visualizador de imagem. Feito na branch `claude/editor-base-com-tags-9398dd`, junto da task-036, sem integrar no develop.
  - EvidenceViewer: é só o diálogo (Esc, fechar, foco) em volta de UM `ImageVariantsViewer`, que recebe as capturas da história como a coleção dele, uma imagem por estação. Andar entre as capturas, o nome de cada uma, os layouts, o zoom, os filtros, a tela cheia e a cópia são todos dele; as setas e a legenda próprias saíram, a pedido de Sidarta, porque repetiam a lista. O cabeçalho dele diz a legenda da captura à vista (título), a história e a fonte (chips). Abre no layout com a faixa ao lado e sem variações (`variants: false` por padrão, a pedido de Sidarta: a captura se lê inteira); quem quiser passa `DEFAULT_VARIANTS` ou as suas. Props novas: `layout`, `variants` e `imageViewerLabels` (esta também no UseCaseView). Os textos `previousStation` e `nextStation` de `UseCaseLabels` ficaram sem uso.
  - ImageVariantsViewer: `variants: false` desliga as variações (só a imagem inteira, `NO_VARIANTS`): some a faixa de variações e o layout galeria sai do seletor; pedir a galeria abre no foco. Sem `variants` o padrão continua as quatro. Com uma variação só declarada, a galeria também sai do seletor.
  - EvidenceTrail: a miniatura é desenhada pelo FocalImage, recortada em volta do que importa na captura.
  - `StoryEvidence` ganhou `focalPoint` opcional (`x`, `y`, `radius`); sem ele vale o centro.
  - FocalImage deixou de quebrar onde não há `ResizeObserver` (servidor, DOM de teste): mostra a imagem inteira.
  - Fica para Sidarta: o EvidenceViewer é uma molécula que agora usa um organismo; subir para organismo muda o caminho de importação `molecules/evidence-viewer`, já publicado na 1.1.0.
