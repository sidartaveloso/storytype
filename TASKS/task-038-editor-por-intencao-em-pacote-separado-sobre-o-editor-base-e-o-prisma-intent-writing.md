# Task 038 — Editor por intenção em pacote separado, sobre o editor base e o @prisma-intent/writing

Status: done
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14), para depois da task do editor base. Uma camada acima do editor base, num pacote separado deste repositório, para que o @storytype/components não passe a depender do PRISMA Intent. Recebe a sessão e o modelo do @prisma-intent/writing e usa o editor base por dentro: monta as opções da caixa de tag a partir do registro de tipos, mostra as partes e o resultado da conferência na calha, mostra a recusa da sessão e confere que o mapa de desenho cobre todos os tipos registrados. As camadas de cada domínio continuam nos projetos.

## Tasks

- [x] Criar o pacote separado no repositório (nome a decidir com Sidarta Veloso), com `@storytype/components` e `@prisma-intent/writing` como dependências; o `@storytype/components` continua sem depender do PRISMA Intent
- [x] Receber a sessão e o modelo do `@prisma-intent/writing` e usar o editor base por dentro: o texto e as faixas saem da sessão, e o que a pessoa faz volta para ela
- [x] Montar as opções da caixa de tag a partir do registro de tipos: os tipos, os atributos de cada um e os valores aceitos
- [x] Mostrar na calha as partes do documento e o resultado da conferência de cada uma
- [x] Mostrar a recusa da sessão: o que a pessoa tentou e por que não valeu
- [x] Conferir que o mapa de desenho cobre todos os tipos registrados, e dizer qual falta
- [x] Stories com um modelo fictício, specs, e a publicação do pacote pelo release
- [x] Gates: lint, typecheck, testes, build e vedação de nomes

## Notes

### O que foi feito (2026-12-14)

- Pacote `@storytype/intent-editor` (`packages/intent-editor`), componente `IntentTextEditor`. Nomes e interface aprovados por Sidarta Veloso.
- `@prisma-intent/writing`, `@prisma-intent/core`, `@storytype/components` e `vue` são peers: a sessão é criada pelo projeto, com a cópia dele. O core entrou porque os tipos de tag e de registro vêm dele.
- O modelo não é propriedade: vem em `session.modelo`. O projeto passa a sessão (`v-model:session`) e o mapa de desenho (`tagStyles`); `tagFor` monta o id e os atributos da tag quando o padrão não serve.
- A tradução é feita por funções puras, exportadas e testadas com a sessão real: `sessionView`, `tagOffers`, `attemptOf`, `applyAttempt`, `uncoveredTypes`, `tagStylesOf`, `refusalText`.
- As partes do modelo que o texto não tem não têm lugar na calha: ficam numa lista abaixo do texto, junto da recusa.
- As stories ficam no Storybook do `@storytype/components`, que lê a pasta do pacote; o components não ganhou dependência.

### Documentação no Storybook (2026-12-14, depois da integração)

- A página Docs passou a dizer como instalar e usar o pacote (os dois CSS, a sessão num `shallowRef`), com as tabelas do que a sessão mostra e de qual operação cada ação vira, e como o id da tag é montado.
- Story `Responsive` (§9.6 do padrão), com o utilitário do Storybook do components.
- O componente entrou na prateleira da introdução, que passou a ler também `packages/intent-editor/src/components`.
- Controles: `session`, `tagFor`, `labels` e `shortcuts` sem controle (valores com métodos ou funções); `gutter` e `gutterReveal` com as opções.
- A calha se chama "Parts of the document" / "Partes do documento" para o leitor de tela, em vez de "Sections".
- O typecheck do components resolve `@storytype/components` pela fonte, porque a introdução agora importa as stories do pacote novo.

### O que ficou de fora

- Abrir uma parte em volta de um trecho (`envolver`), dúvidas, pareceres e as portas da sessão.
- Detalhar na tela o que falta em cada parte além da descrição do chip.
- Reservar o nome no npm (`pnpm reservar:npm`) antes do primeiro release: é com Sidarta Veloso.

### O que se soube da sessão

- `abrirSessao` sobre um texto com cercas de parte devolve o texto corrido sem quebra de linha entre as partes. O mock monta a sessão com `criarSessao`, `escrever` e `envolver`.
- `marcar` não confere o id contra a `formaDoId` do tipo.
- O porquê de `a_confirmar` vem em português da biblioteca; o texto em inglês do editor não o repete.
- Trocar uma tag são duas operações (`desmarcar` e `marcar`), e portanto dois passos de desfazer.

### Conferido

- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` (specs do pacote: 51; stories no Chromium com axe: 456, com as 14 do pacote), `biome format` e `padroes nomes-vedados --ci`.

- Depende da task-036 (editor base). Só registrada em 2026-12-14; não começar sem Sidarta Veloso pedir.
- As camadas especializadas de cada domínio ficam nos projetos por enquanto.
