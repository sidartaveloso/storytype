# Task 043 — O campo bin e o repositório dos pacotes na forma que o npm publica

Status: done
Type: fix
Assignee: sidartaveloso

## Description

A cada publicação o npm avisava que tinha corrigido o `package.json` dos pacotes: `"bin[storytype]" script name ... was invalid and removed` no `@storytype/cli` e no `storytype`, e `"repository.url" was normalized` em todos. O comando continuava saindo no pacote publicado, mas o aviso diz que foi removido, e esconde um aviso de verdade no meio do log do release. Pronto quando o ensaio da publicação (`npm publish --dry-run`) de cada pacote sai sem aviso.

Esta correção é também a que leva os pacotes à 1.3.1: o release 1.3.0 parou depois de publicar só o `@storytype/cli`, por um erro 409 do registro de transparência da proveniência (sigstore) ao publicar o `storytype`. A tag `release-v1.3.0` já existe, então repetir o workflow não publica nada; a decisão de Sidarta Veloso (2026-12-14) foi lançar a 1.3.1 em vez de apagar a tag.

## Tasks

- [x] `bin` sem `./` no `@storytype/cli` e no `storytype`
- [x] `repository.url` com `git+https://` em todos os pacotes
- [x] Ensaio da publicação dos seis pacotes sem aviso; testes e lint do CLI
- [x] Lançar e conferir os seis pacotes na 1.3.1

## Notes

- A 1.3.0 existe no npm só para o `@storytype/cli`.
- O aviso do `bin` já aparecia no release 1.2.0, que passou: ele não é a causa do erro do sigstore, que não se repetiu em nenhum outro pacote e cuja causa não foi encontrada.
- Lançada em 2026-12-14 na 1.3.1: os seis pacotes publicados pelo CI, entre eles a primeira versão do `@storytype/intent-editor`, e a release criada no GitHub.
