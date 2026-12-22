# Task 046 — Visão dos casos de uso como leitor: guia lateral, mapa do elenco, tecnologias, tasks e o documento das histórias

Status: pending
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

- [ ] Tipos: imagens do elenco, mapa do elenco, tecnologias, título e prioridade das tasks, texto marcado e palavras simples da história, e o registro do documento
- [ ] Funções: os filtros por ator, personagem, tecnologia e task, as facetas com contagem e os capítulos do documento, com testes
- [ ] Moléculas `FacetList`, `CastMap`, `StoryGuide`, `MarkedText`, `DocumentCover`, `DocumentAuthenticity` e `DocumentToolbar`, com `.vue`, `.types.ts`, mock, spec e stories
- [ ] Organismo `StoryDocument` e template `UseCaseReader`
- [ ] Textos em inglês e em português do Brasil
- [ ] Lint, `storytype analyze`, typecheck, testes e stories no Chromium
- [ ] Promover para a `staging` e lançar na `main`

## Notes

- O visualizador do documento segue o do relatório com registro que já existe noutro projeto: barra com o formato da folha, colorido ou preto e branco e imprimir; capa; rodapé com o identificador; página de validação.
