# Task 048 — Idioma no Storybook: trocar na barra e ver textos e dados de exemplo no idioma escolhido

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-22), ao ver "Plato" no elenco da story em português do `UseCaseReader`. Fica para depois; não é para fazer agora.

Hoje cada componente recebe os textos por propriedade (`labels`) e tem a variante `_PT_BR`, e os dados (o nome de um personagem, o título de uma história) também chegam por propriedade. O que falta está no Storybook: a story "In Portuguese" troca só os textos da tela e reaproveita os dados de exemplo em inglês, então a tela sai meio traduzida. Quem programa não tem como ver o componente inteiro no seu idioma nem um exemplo de como passar os dados traduzidos.

A intenção: quem abre o Storybook escolhe o idioma na barra de cima e toda story passa a mostrar os textos e os dados de exemplo nesse idioma. Serve para outros programadores verem, num lugar só, como o componente fica no idioma do projeto deles e de onde vem cada texto.

Pronto quando, com o idioma em português na barra, a story do `UseCaseReader` mostra "Sócrates", "Platão" e "Diógenes" e as histórias em português, e trocar de volta para inglês mostra "Socrates", "Plato" e "Diogenes", sem story separada por idioma.

## Tasks

- [ ] Idioma na barra do Storybook (`globalTypes`), com inglês e português do Brasil, e um decorator que entrega às stories os textos do idioma escolhido
- [ ] Dados de exemplo por idioma: os mocks da visão dos casos de uso e do leitor em português (elenco, cenários, histórias, tecnologias e tasks), tipados como os de inglês
- [ ] As stories dos componentes com variante `_PT_BR` seguem o idioma da barra; as stories "In Portuguese" saem ou viram atalho para o idioma
- [ ] Os testes das stories no Chromium rodam nos dois idiomas onde o texto é conferido
- [ ] Documentar no Storybook como um projeto passa textos e dados no próprio idioma
- [ ] Lint, `storytype analyze`, typecheck, testes e stories no Chromium

## Notes

- O componente não muda: ele já aceita qualquer idioma por propriedade. A task é do Storybook e dos dados de exemplo.
- Espanhol pode entrar depois, com o mesmo mecanismo.
