# Task 037 — Minimapa do documento: barra de visão geral à direita com marcas por posição e tipo

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14), para depois da task do editor base. Uma barra de visão geral à direita do texto, como a do editor de código: recebe uma lista de marcas, cada uma com a posição no texto e o tipo, desenha cada marca na altura proporcional do documento e leva à área ao clicar. Não conhece domínio: o desenho de cada tipo vem do mesmo mapa que o editor base usa, e o que a marca quer dizer é de quem a passa.

## Tasks

- [ ] Decidir o nome do componente e o nível (molécula) e escrever os tipos: a marca tem posição em caracteres, tipo e, se quiser, rótulo
- [ ] Desenhar cada marca na altura proporcional ao tamanho do texto, com o desenho do tipo vindo do mesmo mapa que o editor base usa (nunca só cor)
- [ ] Mostrar a parte do documento que está na tela, como a janela do minimapa de um editor de código
- [ ] Clique e teclado levam à área: o componente emite a posição e quem hospeda move o cursor do editor base
- [ ] Marcas do mesmo tipo muito próximas se juntam, para a barra continuar legível num documento longo
- [ ] Componente completo: .vue, .types.ts, mock, spec, stories com play function e index; labels com padrão em inglês e conjunto pt-BR; variáveis CSS
- [ ] Story com o editor base ao lado, num documento fictício longo
- [ ] Gates: lint, typecheck, testes, stories com axe, build e vedação de nomes

## Notes

- Depende da task-036 (editor base). Só registrada em 2026-12-14; não começar sem Sidarta Veloso pedir.
