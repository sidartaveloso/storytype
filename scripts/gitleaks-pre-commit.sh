#!/usr/bin/env bash
# =============================================================================
# gitleaks no pre-commit (chamado pelo lefthook.yml).
#
# Confere só o que está no stage. Usa o gitleaks da máquina; sem ele, a imagem
# Docker na mesma versão do CI. Sem nenhum dos dois, FALHA: um hook que não
# varreu não pode dizer que passou.
#
# Por que o Docker monta mais que o diretório de trabalho: numa worktree, o
# `.git` é um arquivo que aponta para `<repositório>/.git/worktrees/<nome>`.
# Montando só o diretório de trabalho, o git do container não acha o
# repositório, o gitleaks loga "not a git repository", varre 0 bytes e sai
# com 0 — falso verde. Aqui o diretório de trabalho e o diretório comum do git
# (`git rev-parse --git-common-dir`) são montados nos MESMOS caminhos do host,
# então o `.git` da worktree resolve dentro do container igual resolve fora.
#
# E, como o gitleaks sai com 0 mesmo quando o git falha por baixo, qualquer
# linha de erro (ERR) na saída também reprova o commit.
#
# GITLEAKS_MODO=auto (padrão) | binario | docker força o caminho — serve para
# provar os dois numa máquina que tem os dois.
# =============================================================================
set -euo pipefail

readonly IMAGEM='ghcr.io/gitleaks/gitleaks:v8.28.0'

falhar() {
  printf '✗ gitleaks: %s\n' "$1" >&2
  exit 1
}

raiz="$(git rev-parse --show-toplevel)"
comum="$(git rev-parse --path-format=absolute --git-common-dir)"
config="$raiz/.gitleaks.toml"
[ -f "$config" ] || falhar "não achei $config"

modo="${GITLEAKS_MODO:-auto}"
if [ "$modo" = auto ]; then
  if command -v gitleaks >/dev/null 2>&1; then
    modo=binario
  elif command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
    modo=docker
  else
    falhar "não consegui rodar o gitleaks: instale (brew install gitleaks) ou suba o Docker. Commit recusado."
  fi
fi

saida="$(mktemp)"
trap 'rm -f "$saida"' EXIT

codigo=0
case "$modo" in
  binario)
    command -v gitleaks >/dev/null 2>&1 || falhar "GITLEAKS_MODO=binario, mas o gitleaks não está instalado"
    gitleaks git "$raiz" --pre-commit --staged --config "$config" \
      --redact --no-banner -v 2>&1 | tee "$saida" || codigo=$?
    ;;
  docker)
    docker info >/dev/null 2>&1 || falhar "GITLEAKS_MODO=docker, mas o Docker não responde"
    montagens=(-v "$raiz:$raiz")
    case "$comum/" in
      "$raiz"/*) ;; # clone normal: o .git já está dentro do diretório de trabalho
      *) montagens+=(-v "$comum:$comum") ;;
    esac
    docker run --rm "${montagens[@]}" -w "$raiz" \
      -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0='*' \
      "$IMAGEM" git "$raiz" --pre-commit --staged --config "$config" \
      --redact --no-banner -v 2>&1 | tee "$saida" || codigo=$?
    ;;
  *)
    falhar "GITLEAKS_MODO inválido: '$modo' (auto, binario ou docker)"
    ;;
esac

[ "$codigo" -eq 0 ] || exit "$codigo"

# Remove cores antes de procurar o nível do log.
esc="$(printf '\033')"
if sed "s/${esc}\[[0-9;]*m//g" "$saida" | grep -Eq '(^|[[:space:]])(ERR|FTL)([[:space:]]|$)'; then
  falhar "o gitleaks registrou erro e não varreu o stage de verdade. Commit recusado."
fi
