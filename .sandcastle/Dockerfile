# Imagem do sandcastle do Storytype. Constrói com `pnpm sandcastle:image`
# (contexto: esta pasta). As lições por trás de cada passo estão em
# `.sandcastle/README.md`.

# Node 24, como pede a task-029. Atenção: o `.tool-versions` da raiz ainda diz
# Node 22, e o `engines` do package.json aceita >=20. Quando os dois forem
# alinhados, mexa aqui junto: um agente que trabalha com outro Node conserta no
# container o que só quebra fora dele, ou o contrário.
FROM node:24-bookworm

RUN apt-get update && apt-get install -y \
  git \
  curl \
  jq \
  && rm -rf /var/lib/apt/lists/*

# pnpm pelo corepack, na versão fixada em `packageManager` do package.json.
# Sem `COREPACK_ENABLE_DOWNLOAD_PROMPT=0`, o corepack pergunta antes de baixar
# o pnpm, e num container sem terminal a pergunta espera para sempre, sem
# imprimir nada. Não use `CI=1` para isso: muda o comportamento de muitas
# ferramentas ao mesmo tempo.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

# Os testes do @storytype/components (Vitest em modo navegador e as stories) e
# os do docs (Playwright) rodam no Chromium. Sem o navegador na imagem, o agente
# não verifica o próprio trabalho numa task de componente.
#
# A versão é a do `playwright` no pnpm-lock.yaml: cada versão procura um build
# exato do Chromium, e um build de outra versão não serve (o erro diz só que o
# executável não existe). Quem mexer no lockfile mexe aqui.
#
# Dois passos, porque são dois donos: as bibliotecas de sistema entram pelo apt,
# como root; o navegador vai para o `~/.cache/ms-playwright` do `agent`, abaixo.
ARG PLAYWRIGHT_VERSION=1.61.1
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install-deps chromium \
  && rm -rf /var/lib/apt/lists/*

# UID/GID alinhados com o host: o `sandcastle docker build-image` passa os do
# usuário que constrói, e os arquivos da worktree montada ficam com o mesmo dono.
ARG AGENT_UID=1000
ARG AGENT_GID=1000

# Renomeia o usuário "node" da imagem base para "agent".
RUN groupmod -o -g $AGENT_GID node && usermod -o -u $AGENT_UID -g $AGENT_GID -d /home/agent -m -l agent node
USER ${AGENT_UID}:${AGENT_GID}

# Claude Code.
RUN curl -fsSL https://claude.ai/install.sh | bash
ENV PATH="/home/agent/.local/bin:$PATH"

# O Chromium do Playwright, já como `agent` (o PLAYWRIGHT_VERSION declarado
# acima vale até o fim deste estágio).
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install chromium

WORKDIR /home/agent

# O sandcastle monta a worktree em /home/agent/workspace e muda o diretório de
# trabalho para lá ao iniciar o container.
ENTRYPOINT ["sleep", "infinity"]
