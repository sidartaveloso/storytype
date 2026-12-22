# Task 045 — Visão dos casos de uso: ramos por superfície no mapa, histórias por superfície e filtro por superfície

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-21). A linha de produção dos casos de uso passou a se abrir, numa estação, em um ramo por superfície que a história exige (a tela, a linha de comando, o e-mail…), e cada ramo tem três etapas fixas: existe, provada na superfície e de ponta a ponta. A estação da história é a do ramo mais atrasado. O `UseCaseView` ainda desenha uma linha só, e a superfície aparece apenas como "pronta", "em parte" ou "falta".

O que muda:

- Os dados (`UseCaseViewData`) dizem em que estação a linha se abre em ramos e quais são as etapas; cada superfície da história diz a etapa em que está e por quê.
- O mapa mostra os ramos: uma pista por superfície, com as três etapas e quantas histórias há em cada uma.
- Uma tabela de histórias por superfície, com a etapa em cada célula e o porquê no hover.
- O filtro por superfície: escolher uma superfície mostra só os casos de uso com história cujo ramo dela não chegou ao fim.

Tudo segue dado: nenhum componente fixa as superfícies nem as etapas. Sem os campos novos, a visão fica como está.

Pronto quando a versão nova do `@storytype/components`, com os ramos, está no npm.

## Tasks

- [ ] Tipos: a estação dos ramos e as etapas no `UseCaseViewData`, a etapa e o porquê em `StorySurface`, e o filtro por superfície
- [ ] Funções: as superfícies da visão, a contagem por etapa em cada ramo, o ramo mais atrasado e o filtro por superfície, com testes
- [ ] O mapa dos ramos, a tabela de histórias por superfície e o filtro no `UseCaseView`, com `.vue`, `.types.ts`, mock, spec e stories
- [ ] Textos em inglês e em português do Brasil
- [ ] Lint, `storytype analyze`, typecheck, testes e stories no Chromium
- [ ] Promover para a `staging` e lançar na `main`

## Notes

- Sem os campos novos (`branching` e a etapa das superfícies), a visão continua como na 1.4.0.
