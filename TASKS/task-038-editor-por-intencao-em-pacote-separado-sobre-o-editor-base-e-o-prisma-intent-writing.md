# Task 038 — Editor por intenção em pacote separado, sobre o editor base e o @prisma-intent/writing

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14), para depois da task do editor base. Uma camada acima do editor base, num pacote separado deste repositório, para que o @storytype/components não passe a depender do PRISMA Intent. Recebe a sessão e o modelo do @prisma-intent/writing e usa o editor base por dentro: monta as opções da caixa de tag a partir do registro de tipos, mostra as partes e o resultado da conferência na calha, mostra a recusa da sessão e confere que o mapa de desenho cobre todos os tipos registrados. As camadas de cada domínio continuam nos projetos.

## Tasks

- [ ] Criar o pacote separado no repositório (nome a decidir com Sidarta Veloso), com `@storytype/components` e `@prisma-intent/writing` como dependências; o `@storytype/components` continua sem depender do PRISMA Intent
- [ ] Receber a sessão e o modelo do `@prisma-intent/writing` e usar o editor base por dentro: o texto e as faixas saem da sessão, e o que a pessoa faz volta para ela
- [ ] Montar as opções da caixa de tag a partir do registro de tipos: os tipos, os atributos de cada um e os valores aceitos
- [ ] Mostrar na calha as partes do documento e o resultado da conferência de cada uma
- [ ] Mostrar a recusa da sessão: o que a pessoa tentou e por que não valeu
- [ ] Conferir que o mapa de desenho cobre todos os tipos registrados, e dizer qual falta
- [ ] Stories com um modelo fictício, specs, e a publicação do pacote pelo release
- [ ] Gates: lint, typecheck, testes, build e vedação de nomes

## Notes

- Depende da task-036 (editor base). Só registrada em 2026-12-14; não começar sem Sidarta Veloso pedir.
- As camadas especializadas de cada domínio ficam nos projetos por enquanto.
