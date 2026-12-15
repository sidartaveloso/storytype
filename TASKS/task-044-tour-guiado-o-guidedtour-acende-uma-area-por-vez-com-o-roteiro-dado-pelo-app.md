# Task 044 — Tour guiado: o GuidedTour acende uma área por vez, com o roteiro dado pelo app

Status: in-progress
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

- [ ] `GuidedTour` completo: `.vue`, `.types.ts`, mock, spec, stories com play function e `index.ts`
- [ ] Função dos alvos ausentes, com testes
- [ ] Acessível (foco no balão, `aria-live`) e responsivo no celular
- [ ] Lint, `storytype analyze`, typecheck, testes e stories no Chromium
- [ ] Promover para a `staging` e lançar na `main`

## Notes

- O original é um script solto, gerado no HTML de um portal estático. Aqui ele vira componente Vue, e a navegação entre telas passa a ser do app.
