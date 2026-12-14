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
- [ ] Visualizador de evidências da visão dos casos de uso usando o átomo para a imagem (ver nota)
- [ ] Publicar a versão com o visualizador, para o projeto de origem importar daqui

## Notes

- Uso: `import { ImageVariantsViewer } from '@storytype/components'`, com `:images` (`ViewerImage[]`), `v-model:index`, `v-model:variant`, `v-model:layout`, `v-model:zoom`, `:variants` e `:labels`.
- Quem tinha as quatro variações fixas declara as suas em `variants` e dá o nome delas em `labels.variants`.
- O EvidenceViewer mostra a captura no tamanho dela, limitada pela tela, com a legenda colada na imagem. O FocalImage ocupa sempre a largura da caixa; trocar o `<img>` por ele muda esse visual (caixa de altura fixa, legenda afastada). Fica para decidir: manter o `<img>` ou dar zoom às evidências com o FocalImage.
