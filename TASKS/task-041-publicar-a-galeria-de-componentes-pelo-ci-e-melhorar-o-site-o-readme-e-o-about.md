# Task 041 — Publicar a galeria de componentes pelo CI e melhorar o site, o README e o About

Status: in-review
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14). O Storybook do Storytype só existe na máquina de quem o roda: quem chega pelo GitHub ou pelo npm não vê os componentes. O site e o README falam só do padrão e do CLI, com trechos desatualizados, e o About do repositório está vazio. O projeto é melhor do que parece.

Pronto quando: a galeria sai junto com o site, pelo CI, a cada chegada na `main`, como no taskin (um workflow só, a galeria em `/components/`); o site e o README mostram o que o projeto tem hoje, com o caminho para a galeria; o About do repositório tem a descrição, o site e os tópicos.

## Tasks

- [x] Um workflow só para o Pages (site na raiz, galeria em `/components/`), com prévia como artefato fora da `main`; sai o `deploy-docs.yml`
- [x] `build-storybook` passa numa instalação limpa, com as stories do `@storytype/intent-editor`
- [x] README em inglês e em português: o que o projeto é, os pacotes com o link do npm, a galeria, a estrutura real; sem link para arquivo que não existe
- [x] `LICENSE` (MIT), que o README e os pacotes já citam
- [x] Site: a home com a galeria e os pacotes; páginas dos pacotes (componentes, sons, editor por intenção) nas duas línguas; o comando do CLI certo
- [x] About do repositório: descrição, site e tópicos
- [x] Gates: lint, typecheck, build, testes, teste do site e vedação de nomes

## Notes

- A seção "Packages" da página do repositório lista só o registro do GitHub (GitHub Packages), que exige o escopo do dono do repositório. Os pacotes daqui são `@storytype/*` no npmjs: não aparecem ali. O que dá para fazer é esconder a seção no About e listar os pacotes, com o link do npm, no README e no site.
- A galeria fica em `/components/`, e não em `/storybook/`, como no taskin: quem chega quer ver os componentes.
- As páginas novas do site ficam em `guide/components` e `guide/packages`: uma página `components` na raiz disputaria o endereço com a pasta da galeria.
- As imagens de `docs/public/gallery` são capturas das stories construídas, e servem ao README e ao site.
- O `README` citava `LICENSE`, `CONTRIBUTING.md` e `examples/`, que não existiam. A `LICENSE` (MIT, a licença que todos os pacotes já declaram) foi criada; os outros dois saíram do texto.
- O site dizia `storytype add`, que não existe: o comando é `storytype generate`.
- Conferido: árvore do Pages montada como no CI e aberta num navegador (site, galeria e página Docs de um componente, sem erro de carga); teste do site com 19 casos, entre eles as páginas novas e os links internos.
- A galeria só vai ao ar quando isto chegar à `main`; no `develop` o workflow só monta a prévia.
