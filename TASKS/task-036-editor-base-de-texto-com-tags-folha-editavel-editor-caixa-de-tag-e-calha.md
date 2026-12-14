# Task 036 — Editor base de texto com tags: folha editável, editor, caixa de tag e calha

Status: in-review
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14). Levar ao @storytype/components a tela de escrita de documento com tags semânticas, que hoje cada sistema teria de refazer: uma folha como a de um editor de documentos, o texto digitado, trechos marcados com tags, uma caixa para escolher a tag pelo teclado e uma calha à esquerda com a numeração e o chip de seção. O editor base não conhece domínio nem o PRISMA Intent: recebe dados simples (texto, faixas com início e fim em caracteres, tipo e rótulo) e emite o que a pessoa fez; quem guarda o estado é o projeto. O desenho de cada tipo de tag vem de fora, num mapa (cor, traço, trecho ou bloco com chip), e nunca depende só da cor: tag marcada com traço cheio, sugestão em pontilhado. Nomes em inglês, textos por labels com padrão em inglês e conjunto pt-BR, tema por variáveis CSS. Pronto quando: cada componente tem .vue, .types.ts, mock, spec, stories e index; há uma story que monta folha, editor, caixa e calha com um documento fictício; lint, tipos, testes, build e a vedação de nomes passam.

## Tasks

- [x] Lógica pura em `src/utils`, com teste: cortar o texto em segmentos pelas faixas e âncoras, mover as faixas quando o texto muda, achar a troca entre dois textos, marcas da calha por parágrafo, histórico de desfazer e refazer, atalho de teclado, atributos que tiram o campo do preenchimento automático e id único por aba
- [x] Folha editável: avaliar estender `PrintSheet` ou o formato `sheets` do `ContentReader` antes de criar outra; slot para o conteúdo editável, canto reto, largura por variável e fundo da mesa em toda a largura
- [x] Caixa de tag (molécula): opções vindas de fora, com grupo, descrição e outros nomes; filtro sem acento nem caixa; setas, Home, End, Enter, Tab e Esc; padrão combobox com lista do guia de ARIA; aviso de por que a escolha não valeu
- [x] Calha (molécula): marcas com posição em caracteres; número por parágrafo como padrão e opção por linha; chip de seção no lugar do número, clicável
- [x] Editor de texto com tags (organismo): área de digitação comum sobre um espelho que desenha as faixas; texto e faixas por propriedade; mapa de desenho por tipo vindo de fora (cor, traço, trecho ou bloco com chip); tag marcada com traço cheio e sugestão em pontilhado; eventos para o que a pessoa fez (editar, mover o cursor, escolher a tag, aceitar ou recusar a sugestão, desfazer e refazer); o texto que o projeto não aceitar volta ao que estava
- [x] Textos por `labels`, com padrão em inglês e conjunto pt-BR; tema por variáveis `--storytype-<componente>-*`
- [x] Spec e stories com play function de cada componente; story de resoluções; story que monta folha, editor, caixa e calha com um documento fictício
- [x] Exportar tudo em `src/index.ts`
- [x] Gates: lint, typecheck, testes unitários, stories no Chromium com axe, build e vedação de nomes
- [x] Stories conferidas no navegador

## Notes

- Fora desta task, por decisão de Sidarta Veloso: o minimapa (task-037), o editor por intenção (task-038) e as camadas de cada domínio, que continuam nos projetos.
- O editor base não depende do PRISMA Intent nem de pacote de domínio: a ligação com o registro de tipos é da task-038.
- Feito na branch `claude/editor-base-com-tags-9398dd`; nada integrado no develop, nada publicado. Em revisão: as decisões de interface abaixo esperam Sidarta.
- Folha: `DocumentSheet` é uma folha nova (template). `PrintSheet` e o formato `sheets` do `ContentReader` são páginas de tamanho fixo, e a folha editável cresce com o texto. Com `scroll`, a mesa recebe o foco do teclado, para um texto só de leitura rolar pelas teclas (regra do axe).
- Peças: `TagPicker` e `TextGutter` (moléculas), `TaggedTextEditor` (organismo), o composable `useTaggedText` para o projeto que não tem estado próprio, e `utils/` (`tagged-text`, `edit-history`, `keyboard-shortcut`, `autofill`, `tab-id`).
- Conferido (2026-12-14): lint, typecheck e build do monorepo; testes unitários; as 47 stories novas no Chromium com axe (20 do editor, 12 da caixa, 8 da calha, 7 da folha); `padroes nomes-vedados --ci` e `--stage` sem achado. Sete stories vistas no navegador, sem erro no console: a tela montada, a sugestão, linhas e resoluções do editor, o aviso da caixa, a calha por linha e a mesa que rola.
- Duas regras desligadas com motivo escrito ao lado: `landmark-unique` do axe só nas stories de resoluções da calha e do editor (a story desenha o mesmo texto três vezes); `useFocusableInteractive` do biome nas opções da caixa (o foco fica no campo, com `aria-activedescendant`).
- Para Sidarta decidir no Storybook: os nomes dos quatro componentes; as propriedades e os eventos do editor; o mapa de desenho por tipo (`color`, `background`, `stroke`, `shape`, `label`); e a posição do chip do bloco, que hoje fica sobre a borda de cima, à direita, e em largura de celular cobre o fim da primeira linha do bloco.
- Ficaram de fora do editor base: a barra de atalhos no rodapé e os cursores de outras pessoas, que existem na tela de origem.
