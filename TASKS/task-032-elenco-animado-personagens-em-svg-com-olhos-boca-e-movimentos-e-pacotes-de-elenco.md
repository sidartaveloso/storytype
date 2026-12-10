# Task 032 — Elenco animado: personagens em SVG com olhos, boca e movimentos, e pacotes de elenco

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Biblioteca de personagens animados para reaproveitar entre projetos (nome proposto: @storytype/elenco). Cada personagem é um SVG num gabarito fixo (viewBox 0 0 100 75, cabeça centrada em x=50, peito para cima) com os grupos corpo, braco-esquerdo, braco-direito, objeto e cabeca, o rosto sem olhos e sem boca, e as âncoras olho-esquerdo, olho-direito e boca; a biblioteca desenha olhos e boca nas âncoras e dá os estados e movimentos (parado, falando com a boca pelo nível da voz, trabalhando, concluído, piscar, olhar para um ponto, aceno de cabeça, braços). Núcleo sem framework (gera o SVG e expõe as entradas: olhar, nível da voz, humor), com um componente Vue fino por cima, no molde do mascote do taskin (corpo, olhos, boca e braços em peças, a variante em dados). Pacotes de elenco à parte, cada um com os SVGs e a geometria: primeiro o dos filósofos (Platão, Tales de Mileto e os demais), feitos a partir de uma ficha de estilo gerada por IA. A ligação com o @opentask/ui-sense (rosto e voz alimentando o olhar e a boca) fica opcional, para usar sem câmera. O mascote do taskin (polvo e sapin) continua no taskin e migra depois, quando a biblioteca cobrir o que ele usa. Pronto quando: núcleo e componente Vue com stories e mocks, pacote dos filósofos com Platão, Tales e o mascote de um sistema, storytype analyze ok, gates verdes e conferido no Storybook no navegador.

## Tasks

- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## Notes

Add any relevant notes or links here.
