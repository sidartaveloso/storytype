# Task 044 — Tour guiado: o GuidedTour acende uma área por vez, com o roteiro dado pelo app

Status: done
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-15). Um app Vue 3 com Quasar precisa de uma página "Como usar" com um tour guiado por papel, que sirva de treinamento e de documentação viva. O tour já existe noutro projeto de Sidarta, como HTML gerado em TypeScript para um portal estático. Pela regra de que componente de interface usado em mais de um projeto mora no Storytype, ele vem para cá como componente Vue 3, o `GuidedTour`, em vez de ser copiado.

O que se mantém do original:

- Acende uma área por vez, com um balão: título, um ou mais parágrafos, "n de N", voltar, avançar e fechar.
- O título da seção logo acima do alvo acende junto.
- Um passo pode acionar um botão antes de começar, como o de um menu que se abre para mostrar um item dele.
- Passo sem alvo mostra o balão no centro; passo cujo alvo não existe é pulado.
- Teclado: Esc fecha, as setas voltam e avançam. Sem avanço automático e sem contagem regressiva.
- Atravessa telas: o passo de outra tela pede a navegação ao app, por evento, e o tour continua de onde parou.
- Abre sozinho na primeira visita e fica guardado no navegador, com uma chave por tour. Pode ser revisto a qualquer momento; quem fecha ou conclui não o vê de novo sozinho.
- O texto vem do app, num roteiro por tipo de pessoa. No componente, só os rótulos, que são configuráveis.

O que é novo: uma função que, dado o roteiro e a tela, lista os passos cujo alvo não existe. O app a usa nos testes dele, para falhar quando a tela muda e o tour fica velho.

Pronto quando a versão nova do `@storytype/components`, com o `GuidedTour`, está no npm.

## Tasks

- [x] `GuidedTour` completo: `.vue`, `.types.ts`, mock, spec, stories com play function e `index.ts`
- [x] Função dos alvos ausentes (`findMissingTourTargets`), com testes
- [x] Acessível (foco no balão, `aria-live`) e responsivo no celular
- [x] Lint, `storytype analyze`, typecheck, testes e stories no Chromium
- [x] Promover para a `staging` e lançar na `main`

## Notes

- O original é um script solto, gerado no HTML de um portal estático. Aqui ele vira componente Vue, e a navegação entre telas passa a ser do app.
- O que era próprio do original ficou de fora: o último passo fixo (mostrar no menu onde o tour fica guardado), a volta à página em que o tour começou e a medição no PostHog. O app escreve o passo do menu no roteiro, com `open`; o `finish` traz a tela em que o tour começou (`startScreen`), para o app levar a pessoa de volta; e os eventos `step`, `navigate` e `finish` servem à medição.
- O passo de outra tela fica guardado em memória, fora do componente, por até um minuto: atende ao tour no layout (o mesmo componente vê a tela mudar) e ao tour desenhado por cada tela (o da tela nova o retoma). Uma recarga da página no meio do tour o encerra, sem marcar como visto.
- O alvo que só aparece depois (tela carregando, menu abrindo) é esperado por até `targetTimeout` (1,5 s) antes de o passo ser pulado; alvo escondido neste tamanho de tela também é pulado.
- Um `QMenu` do Quasar puxa o foco de volta quando ele sai do menu: para o balão manter o foco no passo que abre um menu, o menu precisa de `no-focus`. O menu aberto pelo passo fecha por um clique fora (o botão do Quasar não tem `aria-expanded`).
- Conferido em 2026-12-15: `storytype analyze` 130/135 (os pontos que faltam são da documentação do projeto, de antes), lint, typecheck, 1097 specs, 465 stories no Chromium e o build. Na primeira rodada, a story do menu falhou no axe pelo menu de exemplo (`q-list` dentro do `role="menu"` do `q-menu`); com itens de menu, as 9 stories do tour passaram. Conferido também no navegador, em tela larga e no celular.
- Lançada em 2026-12-15 na 1.4.0: promovida para a `staging` com a tag `task-044` (o `Verificar` e a prévia do Pages passaram), levada à `main` por fast-forward, e os seis pacotes publicados pelo CI, com a release `release-v1.4.0` no GitHub. Conferido no tarball do `@storytype/components@1.4.0` que o `GuidedTour`, o `findMissingTourTargets` e os tipos estão nele.
