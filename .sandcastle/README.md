# Sandcastle do Storytype

Um agente que pega tasks de `TASKS/` uma por vez, num container Docker, numa git worktree deste
repositório. Usa o [Sandcastle](https://github.com/ai-hero-dev/sandcastle) (`@ai-hero/sandcastle`)
e o Claude Code.

| Arquivo | O que é |
| --- | --- |
| `Dockerfile` | Imagem: Node 24, pnpm (corepack), Chromium do Playwright, Claude Code |
| `main.ts` | A rodada: sandbox, montagens, prazos, setup e estratégia de branch |
| `prompt.md` | O prompt de cada iteração, com a fila de tasks calculada dentro do container |
| `.env.example` | Credenciais do agente e as variáveis que o `main.ts` lê |
| `package.json` | Só declara a pasta como ESM: o `@ai-hero/sandcastle` só exporta ESM, e a raiz é CommonJS |

`logs/`, `worktrees/` e `.env` ficam fora do git (`.gitignore` desta pasta) e fora do Biome
(`biome.json` da raiz).

## Uso

Sempre **a partir do clone no host**, e numa branch dedicada: a rodada mescla o trabalho do agente
no HEAD que estiver.

```bash
cp .sandcastle/.env.example .sandcastle/.env    # e preencha o token
pnpm sandcastle:image                           # constrói sandcastle:storytype

pnpm sandcastle                                 # fila geral, até 3 tasks
SANDCASTLE_TASK=028 pnpm sandcastle             # uma task só
SANDCASTLE_REPOSITORIOS=~/repositorios pnpm sandcastle
```

Construir a imagem baixa o Chromium e as bibliotecas dele: confira o espaço em disco antes.

### Variáveis (lidas no host pelo `main.ts`)

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `SANDCASTLE_REPOSITORIOS` | vazio | Pasta do host montada **somente leitura** em `/repositorios`. Lá o agente procura componente que já existe antes de criar um |
| `SANDCASTLE_TASK` | vazio | Número de uma task. Vazio: a fila geral |
| `SANDCASTLE_MAX_ITERATIONS` | 3 | Teto de tasks na fila geral (uma por iteração) |
| `SANDCASTLE_MODEL` | `claude-opus-5-5` | Modelo do agente |
| `SANDCASTLE_SETUP_TIMEOUT_MIN` | 15 no Linux, 30 fora dele | Teto do setup (install, build, taskin) |
| `SANDCASTLE_IDLE_TIMEOUT_MIN` | 15 no Linux, 30 fora dele | Silêncio tolerado do agente |
| `SANDCASTLE_IMAGE` | `sandcastle:storytype` | Nome da imagem |

## Por que cada coisa está como está

As lições gerais estão no `docs/SANDCASTLE_LICOES.md` do Taskin. Aqui está o que vale para o
Storytype e o que esta configuração faz com cada lição.

1. **O corepack pergunta, e ninguém responde.** `COREPACK_ENABLE_DOWNLOAD_PROMPT=0` no Dockerfile.
2. **Os hooks do array podem não ser sequenciais.** O setup é um comando só, com `&&`.
3. **O store do pnpm fica fora da montagem.** `--config.store-dir=/home/agent/.pnpm-store` no
   install e `npm_config_store_dir` no ambiente do agente. Sem a variável, um `pnpm add` do agente
   recusa o `node_modules` do setup ("linked from the store at /home/agent/.pnpm-store"). Visto na
   task-029.
4. **O turbo acha a raiz pelo `.git`** e tenta escrever o cache no repositório do host, montado
   somente leitura. `TURBO_CACHE_DIR` aponta para dentro do container.
5. **O build faz parte do setup.** Os pacotes se enxergam pelo `dist`. Sem build, o
   `pnpm typecheck` falha com `Cannot find module '@storytype/sounds'`. Visto na task-029.
6. **As worktrees ficam dentro do repositório e quebram o Biome** ("nested root configuration").
   `!**/.sandcastle/worktrees` e `!**/.sandcastle/logs` no `biome.json`.
7. **Teste de navegador precisa do navegador na imagem.** O Chromium entra na versão do
   `playwright` do lockfile (1.61.1); outra versão não serve. Sem ele, as stories do
   `@storytype/components` e os testes do docs falham com "Executable doesn't exist". Visto na
   task-029. Ao subir o Playwright no lockfile, suba o `PLAYWRIGHT_VERSION` do Dockerfile.
8. **O Taskin precisa de `.taskin.json`**, que é ignorado pelo git. Numa worktree nova,
   `pnpm taskin start` recusa ("not initialized"). O setup roda `pnpm taskin init -p fs`, que não
   pergunta nada, e apaga o `.taskin-users.json` de exemplo que ele cria. Visto na task-029.
9. **Sem `copyToWorktree: ['node_modules']`**: o `node_modules` do pnpm é quase todo symlink para
   o store do host, e os links chegariam pendurados.
10. **O `merge-to-head` mescla no HEAD que estiver.** Rode de uma branch dedicada.
11. **Não rode o sandcastle de dentro do container.** Toda rodada começa com `git worktree prune`.
    No container, a worktree em uso está registrada pelo caminho do host, que não existe lá, e o
    prune apaga o registro dela no `.git` do host: o git da worktree para de funcionar. Na task-029
    isso aconteceu e foi preciso recriar `.git/worktrees/<nome>/` (`HEAD`, `commondir`, `gitdir`)
    e o índice (`git reset`). O `main.ts` agora recusa começar nessa situação.

## O prompt

A fila sai dos próprios arquivos de `TASKS/` (status `pending` ou `in-progress`), porque o Taskin
desta versão (3.0.3) não tem `list --json`. Com `SANDCASTLE_TASK`, a fila é só aquela task.

O prompt manda, para **toda** task que crie componente, procurar antes em `/repositorios` e, se
achar, mover o componente para cá (pelo `normalize`, com a marca personalizável), em vez de criar
outro. O Storytype é público: no que for commitado, o componente é citado pelo que faz, e o
caminho de origem fica só em `TASKS/assets/task-<ID>/`.

## Prova antes de rodar

Se o install não passar na imagem, o sandcastle também não passa. Dez minutos com a saída à vista
economizam uma tarde:

```bash
git archive HEAD | docker run --rm -i --entrypoint bash sandcastle:storytype -c '
  mkdir -p /tmp/w && cd /tmp/w && tar x &&
  pnpm install --config.store-dir=/home/agent/.pnpm-store && pnpm build && pnpm test
'
```
