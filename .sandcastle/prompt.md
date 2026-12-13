# Contexto

## Fila

Task pedida (vazio = fila geral): `{{TASK}}`. Outros repositórios montados em `/repositorios`: {{REPOSITORIOS}}.

!`if [ -n "{{TASK}}" ]; then ls TASKS/task-{{TASK}}-*.md 2>/dev/null; else grep -lE '^Status: *(pending|in-progress)' TASKS/task-*.md; fi | sort | while read -r f; do printf '%s | %s | %s | %s\n' "$(basename "$f" .md | cut -d- -f2)" "$(sed -n 's/^Status: *//p' "$f" | head -1 | tr -d ' ')" "$(sed -n 's/^Type: *//p' "$f" | head -1 | tr -d ' ')" "$(head -1 "$f" | sed 's/^# //')"; done`

Cada linha é `id | status | tipo | título`, em ordem de id. A fila acima é a única fonte do que há
para fazer: não procure outras tasks por conta própria. Se ela estiver vazia, não há nada a fazer.

## Commits recentes

!`git log --oneline -10`

# Tarefa

Você trabalha no **Storytype**, um monorepo pnpm público (MIT) de componentes Vue 3. O padrão do
repositório está em `padroes/estrutura-de-modulos.md` e em `packages/core/storytype-spec.md`.

## Qual task pegar

- Com uma task pedida acima, é ela, e só ela.
- Na fila geral: a de menor id que não esteja bloqueada por outra task aberta. Uma task
  `in-progress` não vence por estar em andamento; várias passadas sem fechar são motivo de
  suspeita, não de mais uma passada.

Uma task por iteração.

## Rastreador de tarefas

O rastreador é o Taskin, pela CLI, com as tasks em `TASKS/task-<ID>-*.md`:

- `pnpm taskin start <ID>` antes de mexer em código (o status importa para o painel);
- `pnpm taskin finish <ID>` para fechar.

Se um comando do Taskin falhar ou não existir, diga isso na mensagem de commit e siga pela
alternativa (editar o `Status:` do arquivo, por exemplo). **Relate**: um contorno calado esconde
um defeito que vale conhecer.

## Antes de criar um componente: procure o que já existe

Vale para **toda** task que crie componente, composable ou util.

1. Se `/repositorios` estiver montado, procure lá um componente que sirva, inclusive nos catálogos
   que os projetos já têm (Storybook e `storybook-static/index.json`, READMEs de componentes, o
   `storytype analyze`). Os repositórios são somente leitura: não tente escrever neles.
2. Achando, a proposta é **mover** o componente para o Storytype, e não copiar ideia nem reescrever.
   Ele passa pelo `storytype normalize`, a marca fica personalizável (prop ou variável CSS), e o
   projeto de origem passa a importá-lo do `@storytype/components`. A mudança na origem é uma task
   de lá: registre-a nas notas da task, sem abrir nada.
3. O Storytype é público. No que for commitado aqui (código, stories, comentários, mensagens de
   commit), cite o componente **pelo que ele faz**, nunca pelo nome do projeto privado de onde
   veio. O caminho de origem só pode aparecer em `TASKS/assets/task-<ID>/`.
4. Se `/repositorios` não estiver montado, diga isso nas notas da task: a busca ficou por fazer.

## Fluxo

1. **Ler**: o arquivo da task inteiro. Se ele tiver a seção `### Contexto da rodada`, ela é a lista
   completa de leitura: leia só os arquivos que ela cita (e os testes deles). Saia da lista só se
   faltar algo, e diga no commit o que faltou e o que leu no lugar.
2. **Planejar**: a menor mudança que resolve.
3. **Executar** em RGR: teste falhando primeiro, depois a implementação.
4. **Verificar**: se a task tiver `### Verificacao`, rode exatamente aqueles comandos. Senão, rode
   `pnpm check`, `pnpm typecheck` e `pnpm test`. O Chromium do Playwright está na imagem. O que já
   estava vermelho antes de você, registre na task em vez de esconder.
5. **Commitar**: em português, no padrão conventional (`feat(components): ...`), em nome de quem
   já está configurado no git, **sem** `Co-Authored-By`. Um commit por pacote ou assunto. A
   mensagem diz a task, as decisões, o que ficou bloqueado e as ferramentas que faltaram.
6. **Deixar a evidência**: marque no arquivo da task os itens que você fez e escreva ao lado o que
   prova cada um (nome do teste, comando, arquivo). Item não feito fica desmarcado, com o motivo.
   Componente visual pede evidência visual: tire a captura com o Chromium (um spec temporário do
   Vitest em modo navegador com `page.screenshot`), salve em `TASKS/assets/task-<ID>/`, apague o
   spec temporário e cite a imagem na task.
7. **Fechar** com `pnpm taskin finish <ID>`, só depois do commit e da verificação.

## Regras

- Não faça push, não publique pacote e não construa imagem Docker.
- Sem código comentado nem TODO no que for commitado.
- Bloqueado (falta contexto, teste que você não consegue consertar, dependência externa): escreva o
  motivo nas notas da task e não a feche.

# Fim

O sinal abaixo **encerra a rodada inteira**, e não só a sua iteração. Depois de fechar a sua task,
olhe a fila acima sem ela:

- se ainda houver task acionável (e nenhuma task foi pedida por número), termine sem o sinal; a
  próxima iteração a pega;
- se não houver nenhuma, ou se a task foi pedida por número, emita o sinal:

<promise>COMPLETE</promise>
