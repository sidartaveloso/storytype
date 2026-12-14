# Task 031 — Visão dos casos de uso em componentes Vue

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-07). A página da visão dos casos de uso (linha de produção com estações, fichas das histórias, elenco e trilha de evidências) foi replicada à mão em cinco projetos. Primeira etapa: separá-la em componentes Vue no @storytype/components, com nomes em inglês, stories no Storybook e mocks; reaproveitar componentes existentes, ajustando-os quando preciso sem mudar o visual atual deles. Depois: um pacote gerador com a página que monta os componentes, e a troca das cópias nos projetos. Pronto quando: componentes com stories, storytype analyze ok, gates verdes, visual igual ao da página atual, Storybook conferido no navegador.

## Tasks

- [x] Contrato dos dados e funções puras em `src/utils/use-case-view` (estações, histórias, mapa, estrada, filtros, textos em inglês e preset pt-BR, tema `--storytype-uc-*` com modo escuro)
- [x] Átomos: Tag, StationMarker, StoryChip; Avatar ganhou o formato retrato (3x4), sem mudar o padrão
- [x] Moléculas: StationMap, StationLegend, FilterBar, LineGuide, PriorityList, StationRail, StoryRow, StoryCard, CastCard, EvidenceTrail, EvidenceViewer
- [x] Organismos: MapPanel, ScenarioSection, UseCaseCard, CastPanel
- [x] Template UseCaseView, montado a partir de um `UseCaseViewData` (JSON)
- [x] Stories, specs e mocks fictícios (Agora Diner, elenco de filósofos: Sócrates, Platão, Diógenes, Maquiavel, Aristóteles e Tales; retratos de gravuras em domínio público, com crédito)
- [x] storytype analyze (130/135; o ponto que falta é a pasta docs/ do pacote, anterior a esta task)
- [x] Gates: lint, typecheck, 558 testes unitários, 323 stories no Chromium com axe, build (refeitos em 2026-12-13, sobre a develop com a task-033)
- [x] Visual comparado no navegador com a página atual, com os mesmos dados: mapa, prioridade, elenco, cenários, trilha de evidências, visualizador, cartão sobre a ficha e grade estreita

## Notes

- Uso: `import UseCaseView from '@storytype/components/templates/use-case-view'`, com `:data` (UseCaseViewData), `:labels="USE_CASE_LABELS_PT_BR"` e `marked-badge`, dentro de um app Quasar. Slots `priority-before` e `appearance({ member })`.
- `CastMember.appearance` fica livre para a identidade do sistema, com variação por prisma; `UseCasePending.prism` marca o pendente por prisma.
- Próximas etapas, fora desta task: pacote gerador com a página na devix-stack e troca das cópias nos projetos.
