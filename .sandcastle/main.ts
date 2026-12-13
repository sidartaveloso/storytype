import { existsSync, readFileSync, statSync } from 'node:fs';
import { claudeCode, run } from '@ai-hero/sandcastle';
import { docker } from '@ai-hero/sandcastle/sandboxes/docker';

// Sandcastle do Storytype: um agente que pega tasks de TASKS/ uma por vez,
// dentro de um container, numa worktree do repositório.
//
//   pnpm sandcastle:image            # uma vez, e a cada mudança no Dockerfile
//   pnpm sandcastle                  # a fila geral
//   SANDCASTLE_TASK=028 pnpm sandcastle
//
// Cada escolha abaixo tem uma lição por trás: ver `.sandcastle/README.md`.

// Antes de tudo: o sandcastle roda `git worktree prune` no começo de cada
// rodada, e o prune apaga o registro de toda worktree cuja pasta o git não
// encontra. Rodando isto dentro do próprio container, a pasta da worktree em
// uso está registrada pelo caminho do host, que não existe aqui: o prune apaga
// o registro dela no repositório do host, e o git da worktree para de
// funcionar. Isso aconteceu na task-029.
if (existsSync('.git') && statSync('.git').isFile()) {
  const gitdir = readFileSync('.git', 'utf8')
    .replace(/^gitdir:\s*/, '')
    .trim();
  const registro = `${gitdir}/gitdir`;
  const pasta = existsSync(registro) ? readFileSync(registro, 'utf8').trim() : '';
  if (pasta === '' || !existsSync(pasta)) {
    throw new Error(
      'Rode o sandcastle a partir do clone no host, e não de dentro do container: ' +
        `esta worktree está registrada em ${pasta || gitdir}, que não existe aqui, ` +
        'e o prune do sandcastle apagaria o registro dela'
    );
  }
}

const envVar = (name: string): string => process.env[name]?.trim() ?? '';

const positive = (name: string, fallback: number, integer = false): number => {
  const raw = envVar(name);
  if (raw === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0 || (integer && !Number.isInteger(parsed))) {
    throw new Error(
      `${name} deve ser um número${integer ? ' inteiro' : ''} maior que zero; veio ${JSON.stringify(raw)}`
    );
  }
  return parsed;
};

// Prazos. No Linux com Docker nativo, a worktree é um bind mount do próprio
// disco; no macOS com Colima ela atravessa a camada de compartilhamento da VM,
// e o mesmo install chega a custar uma ordem de grandeza a mais. Um prazo
// pensado para o Colima transforma um agente travado no Linux em meia hora de
// espera calada, por isso o padrão vem da plataforma.
const IS_LINUX_NATIVE = process.platform === 'linux';
const SETUP_TIMEOUT_MIN = positive('SANDCASTLE_SETUP_TIMEOUT_MIN', IS_LINUX_NATIVE ? 15 : 30);
// Silêncio tolerado do agente: um `pnpm test` do monorepo passa minutos sem
// imprimir nada. O padrão do sandcastle (600 s) já matou rodadas no meio.
const IDLE_TIMEOUT_MIN = positive('SANDCASTLE_IDLE_TIMEOUT_MIN', IS_LINUX_NATIVE ? 15 : 30);

// Uma iteração fecha no máximo uma task.
const MAX_ITERATIONS = positive('SANDCASTLE_MAX_ITERATIONS', 3, true);

// Validado aqui, e não no meio da rodada: um id errado só apareceria depois do
// setup, minutos adiante.
const MODEL = (() => {
  const raw = envVar('SANDCASTLE_MODEL');
  if (raw === '') return 'claude-opus-5-5';
  if (!/^claude-[a-z0-9-]+$/.test(raw)) {
    throw new Error(
      `SANDCASTLE_MODEL deve ser um id de modelo Claude (ex.: claude-sonnet-5-5); veio ${JSON.stringify(raw)}`
    );
  }
  return raw;
})();

// Uma task só, pelo número. Vazio: a fila geral (ver o prompt).
const TASK = (() => {
  const raw = envVar('SANDCASTLE_TASK');
  if (raw !== '' && !/^\d+$/.test(raw)) {
    throw new Error(
      `SANDCASTLE_TASK deve ser o número da task (ex.: 028); veio ${JSON.stringify(raw)}`
    );
  }
  return raw;
})();

// Os outros repositórios de quem roda, montados somente leitura em
// /repositorios. O caminho é do host e muda de máquina para máquina, por isso
// vem do ambiente e não fica escrito aqui. É lá que o agente procura componente
// que já existe antes de criar um (regra do prompt).
//
// Validado antes de subir o container: um caminho inexistente viraria, no
// Colima, um diretório vazio montado sem erro nenhum.
const REPOSITORIOS = envVar('SANDCASTLE_REPOSITORIOS');
if (REPOSITORIOS !== '' && !(existsSync(REPOSITORIOS) && statSync(REPOSITORIOS).isDirectory())) {
  throw new Error(
    `SANDCASTLE_REPOSITORIOS aponta para ${JSON.stringify(REPOSITORIOS)}, que não é uma pasta`
  );
}
const mounts =
  REPOSITORIOS === ''
    ? []
    : [{ hostPath: REPOSITORIOS, sandboxPath: '/repositorios', readonly: true }];

// Fora da montagem, valendo para o setup e para o agente:
//
// * o store do pnpm. Deixado a si, o pnpm põe o store dentro da worktree e
//   linka por hardlink, o que falha sobre virtiofs. No container, o store em
//   ~/.pnpm-store faz o pnpm copiar sozinho, com as permissões certas. Sem a
//   variável, um `pnpm add` do agente recusa o node_modules do setup ("linked
//   from the store at /home/agent/.pnpm-store").
// * o cache do turbo. A worktree é uma git worktree, cujo `.git` aponta para o
//   repositório no host, montado somente leitura; o turbo acha a raiz por ali e
//   tenta escrever o cache lá.
const PNPM_STORE = '/home/agent/.pnpm-store';
const sandboxEnv = {
  npm_config_store_dir: PNPM_STORE,
  TURBO_CACHE_DIR: '/home/agent/.turbo-cache',
  TURBO_TELEMETRY_DISABLED: '1',
};

// O setup, num comando só: as entradas do array podem não rodar em sequência,
// e o build precisa do install terminado.
//
// * `pnpm build`: os pacotes do workspace se enxergam pelo `dist`. Sem build, o
//   `pnpm typecheck` falha com "Cannot find module '@storytype/sounds'" e o
//   agente conclui que quebrou algo que não quebrou.
// * `taskin init`: o `.taskin.json` é ignorado pelo git, então uma worktree
//   nova não o tem e `pnpm taskin start` recusa ("not initialized"). O init com
//   o provedor de arquivos não pergunta nada; o `.taskin-users.json` de exemplo
//   que ele cria é removido, para não sujar o `git status` do agente.
const SETUP_COMMAND = [
  `pnpm install --config.store-dir=${PNPM_STORE}`,
  'pnpm build',
  '(test -f .taskin.json || (pnpm taskin init -p fs < /dev/null && git clean -fq -- .taskin-users.json))',
].join(' && ');

await run({
  name: TASK === '' ? 'storytype' : `storytype-${TASK}`,

  sandbox: docker({
    imageName: envVar('SANDCASTLE_IMAGE') || 'sandcastle:storytype',
    mounts,
    env: sandboxEnv,
  }),

  agent: claudeCode(MODEL),

  promptFile: './.sandcastle/prompt.md',
  promptArgs: {
    TASK,
    REPOSITORIOS: REPOSITORIOS === '' ? 'nao' : 'sim',
  },

  maxIterations: TASK === '' ? MAX_ITERATIONS : 1,
  idleTimeoutSeconds: IDLE_TIMEOUT_MIN * 60,

  // Branch temporária, mesclada de volta no HEAD ao terminar. Mescla no HEAD
  // que estiver: rode a partir de uma branch dedicada, não da main.
  branchStrategy: { type: 'merge-to-head' },

  // Sem `copyToWorktree: ['node_modules']`: o node_modules do pnpm é quase todo
  // symlink para o store do host, e os links chegam pendurados no container.

  hooks: {
    sandbox: {
      onSandboxReady: [{ command: SETUP_COMMAND, timeoutMs: SETUP_TIMEOUT_MIN * 60_000 }],
    },
  },
});
