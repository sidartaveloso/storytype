# Task 029 — Análise das prévias de publicação, componentes Vue reaproveitáveis e sandcastle do Storytype

Status: pending
Type: chore
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-04). É a primeira tarefa rodada no sandcastle da sidarta-desktop, para não gastar a conta local. Ela prepara a task-028 (prévias de publicação por meio de divulgação) e deixa o sandcastle do Storytype pronto para as próximas.

Os outros repositórios do Sidarta estão montados, somente leitura, em `/repositorios` (a organização é a pasta: `devix/`, `[nome removido]/`, `sidartaveloso/`...).

### 1. O que a task-028 precisa, por inteiro

Leia a task-028. Liste cada peça a construir: as prévias por meio e por formato (imagem, carrossel, vídeo, Story/Reels em 9:16, documento) e as partes que elas compartilham (cabeçalho de autor, avatar, barra de reações, comentários, balão de mensagem, carrossel, tocador de vídeo com cartaz, barra de progresso de Story, markdown do Discord, faixa de simulação com a marca de fora). Para cada peça, diga se é `utils/` (TS puro) ou componente/composable Vue, seguindo o padrão do `@storytype/components`.

### 2. O que já existe nos outros projetos

Antes de propor criar, procure em `/repositorios` componentes Vue que sirvam, inclusive listas ou catálogos de componentes que um projeto já tenha (Storybook, `index.json`, README de componentes, o `analyze` do Storytype). Procure também o projeto `[nome removido]`, citado por Sidarta como da [nome removido]; se ele não estiver montado, registre isso.

Para cada componente útil: onde está, o que faz, o que falta para servir à task-028 e a proposta de movê-lo para o Storytype, no padrão do Storytype (o `normalize`), com a marca personalizável, para que o projeto de origem passe a usá-lo de lá. A licença de origem não impede o movimento: Sidarta tem autorização para mover o que vem desses projetos, e isso não precisa ser registrado.

O Storytype é público. No que for commitado aqui, cite o componente pelo que ele faz, não pelo nome do projeto privado de onde veio; o caminho de origem fica só no relatório da análise, em `TASKS/assets/task-029/`, que pode citar o nome da pasta.

### 3. O sandcastle do Storytype

A rodada atual usa uma configuração mínima, fora do git, em `.sandcastle/`, e a imagem do [nome removido] com outro nome (`sandcastle:storytype`). Deixe a configuração definitiva versionada:
- `Dockerfile` próprio, com Node 24, pnpm, Playwright e Chromium, e o Claude Code;
- `main.ts`, com a montagem somente leitura de `/repositorios`, que vem de variável de ambiente, e as lições de `/repositorios/sidartaveloso/taskin/docs/SANDCASTLE_LICOES.md`;
- `prompt.md` da fila geral, com a regra do passo 2 valendo para toda tarefa que crie componente;
- `.env.example`, `README.md` e os scripts `sandcastle` e `sandcastle:image` no `package.json`, mais o `@ai-hero/sandcastle` como dependência de desenvolvimento.

Não construa a imagem: o disco da máquina está cheio, e Sidarta decide quando construir.

### Entregas

- `TASKS/assets/task-029/analise.md`: as peças (passo 1), os achados (passo 2) e a ordem sugerida.
- Em `TASKS/assets/task-029/tasks-propostas.md`, as tasks propostas, uma por extração ou componente, com título, tipo, descrição e dependências. Não crie essas tasks: elas nascem na develop, depois que Sidarta ler a análise.
- A configuração do sandcastle (passo 3).

## Tasks

- [ ] Peças da task-028 levantadas
- [ ] Componentes Vue dos outros projetos inventariados, com a proposta de movimento
- [ ] Tasks propostas escritas
- [ ] Sandcastle do Storytype versionado
- [ ] `pnpm check`, `pnpm typecheck` e `pnpm test` verdes

## Notes

Lembrete de Sidarta: nem toda peça é uma imagem; há Story e vídeo.
