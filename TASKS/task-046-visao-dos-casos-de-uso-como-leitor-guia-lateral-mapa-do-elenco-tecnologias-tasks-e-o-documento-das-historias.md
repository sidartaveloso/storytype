# Task 046 — Visão dos casos de uso como leitor: guia lateral, mapa do elenco, tecnologias, tasks e o documento das histórias

Status: done
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-22), com projeto gráfico aprovado por ele no mesmo dia. A visão dos casos de uso passa a ser lida num leitor de três colunas, sobre o `ContentReader`: a navegação à esquerda, o conteúdo no meio e, à direita, o guia da história em foco. O `UseCaseView` de hoje continua como está; o leitor é um template novo, que o reaproveita.

A intenção de cada parte, para quem lê:

- Navegação: achar as histórias de alguém ou de algo. Filtra por quem age, pelo elenco, pela tecnologia e pela task; um filtro por vez.
- Mapa do elenco: ver quem fala com quem, com o sistema no meio e o verbo em cada ligação. Abre no conteúdo, a partir do elenco.
- Guia: entender uma história sem abrir outra tela. Responde onde ela está, por onde chega a quem usa, o que falta e quais tasks a citam, com a cena desenhada e a leitura em palavras simples.
- Documento: ler as histórias como um texto só, em capítulos por cenário, com as marcas no texto (quem age, a superfície, o sistema, a tecnologia, o termo). Sai em folhas, com capa, rodapé, registro, chave de validação e impressão colorida ou em preto e branco.

Tudo é dado e tipado: o elenco com as imagens de cada personagem (avatar, retrato, cena), as ligações do mapa, as tecnologias, o título e a prioridade das tasks, o texto marcado de cada história e o registro do documento. Sem os campos novos, o leitor mostra só o que os dados trazem. O rastreador de tasks é opcional.

A escrita na própria página fica para outra task: o documento deixa um espaço por capítulo para o projeto pôr o seu editor.

Pronto quando a versão nova do `@storytype/components`, com o leitor, está no npm.

## Tasks

- [x] Tipos: imagens do elenco, mapa do elenco, tecnologias, título e prioridade das tasks, texto marcado e palavras simples da história, e o registro do documento
- [x] Funções: os filtros por ator, personagem, tecnologia e task, as facetas com contagem e os capítulos do documento, com testes
- [x] Moléculas `FacetList`, `CastMap`, `StoryGuide`, `MarkedText`, `DocumentCover`, `DocumentAuthenticity` e `DocumentToolbar`, com `.vue`, `.types.ts`, mock, spec e stories
- [x] Organismo `StoryDocument` e template `UseCaseReader`
- [x] Textos em inglês e em português do Brasil
- [x] Lint, `storytype analyze`, typecheck, testes e stories no Chromium
- [x] Promover para a `staging` e lançar na `main`

## Notes

- O visualizador do documento segue o do relatório com registro que já existe noutro projeto: barra com o formato da folha, colorido ou preto e branco e imprimir; capa; rodapé com o identificador; página de validação.

## Andamento

22/12/2026 — tipos novos no `UseCaseViewData` (todos opcionais), as funções do leitor em `utils/use-case-reader`, as moléculas `FacetList`, `CastMap`, `StoryGuide`, `MarkedText`, `DocumentCover`, `DocumentAuthenticity` e `DocumentToolbar`, o organismo `StoryDocument` e o template `UseCaseReader`. A visão de exemplo ganhou a variante do leitor (`useCaseReaderMock`), a de rascunho e a de dados antigos. Gates: lint (só o aviso antigo do `CardAction`), `storytype analyze` 91% (igual à develop), typecheck, build, 1181 testes de unidade e 507 stories no Chromium.

Como ficou:

- O modo de impressão é o `PrintMode` que já existia em `use-print-mode` (`color` e `bw`).
- No documento, a história fora do filtro fica em cinza legível e a do filtro ganha fundo; não usa opacidade, para manter o contraste.
- O personagem pega as histórias a que está ligado pelo nome e as de quem ele representa (`actor`).

A confirmar por Sidarta Veloso:

- A navegação mantém a lista das histórias abaixo dos filtros.
- A escrita na página ficou de fora: o documento tem o slot `chapter-after`, por capítulo, para o editor do projeto.
- O `UseCaseView` não mudou. O gerador que monta a página precisa passar a usar o `UseCaseReader` e a preencher os campos novos (elenco com imagens e mapa, tecnologias, tasks com título, texto marcado, registro).

22/12/2026 — promovida para a `staging` (tag `task-046`) e lançada na `main`: `@storytype/components` 1.5.0 no npm.
