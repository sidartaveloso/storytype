# Task 035 — Dicionário de termos na visão dos casos de uso: definição ao passar o mouse e termos sem verbete à mostra

Status: pending
Type: feat
Assignee: sidartaveloso

## Description
O dicionário de termos de um sistema passa a ser parte da trilha "contrato antes do código", e a visão dos casos de uso (`UseCaseView`) mostra esses termos.

Hoje a visão recebe `UseCaseViewData` com atores, casos de uso, histórias, cenários e estações, e nada sobre os termos que essas histórias usam. Quem lê uma história não tem como saber, ali, o que um termo quer dizer, nem se ele está definido.

O molde do verbete e o portão que confere o dicionário são de quem gera os dados, fora deste repositório. Aqui entra só o que se vê: o contrato ganha os verbetes como dado e os componentes os mostram. O exemplo é fictício, com o elenco que a visão já usa.

### Os dois nomes aparecem explicados

Nem todo mundo conhece a palavra "verbete". Onde a visão usa os dois nomes, ela os explica em palavras simples:

- **dicionário de termos**: o lugar único que diz o que cada palavra do sistema quer dizer. Não é dicionário de dados, que são as colunas do banco.
- **verbete**: cada entrada do dicionário. Um termo com o seu significado e os outros campos.

### Duas formas, a decidir

1. **Definição ao passar o mouse**: os termos do dicionário que aparecem nas histórias e nos cenários ficam marcados, e a dica mostra o significado, a categoria e com o que o termo não se confunde. Cada caso de uso mostra quantos termos seus estão sem verbete.
2. **Estação na trilha**: uma estação antes de "especificado", que diz se os termos do caso de uso estão definidos.

As duas podem conviver. A primeira responde a quem lê; a segunda, a quem acompanha o andamento.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Mostrar a Sidarta as duas formas, em protótipo, antes de implementar
- [ ] Verbetes no contrato `UseCaseViewData` (termo, categoria, significado, não confundir com), sem quebrar quem já passa dados sem eles
- [ ] Termos marcados nas histórias e nos cenários, com a dica acessível pelo teclado e por leitor de tela, reaproveitando os componentes que a visão já tem
- [ ] Contador de termos sem verbete por caso de uso
- [ ] Estação de termos na trilha, se essa forma for a escolhida
- [ ] Textos em inglês e em português (`USE_CASE_LABELS` e `USE_CASE_LABELS_PT_BR`)
- [ ] A visão explica "dicionário de termos" e "verbete" onde os nomes aparecem, nos dois idiomas
- [ ] Exemplo, specs e stories com play function

## Notes
- Depende do molde do verbete, que é definido fora deste repositório: os campos acima são o ponto de partida e se ajustam a ele.
- Prioridade do repositório: reaproveitar componente existente; componente novo só se nenhum permitir a personalização, e declarando a intenção.
