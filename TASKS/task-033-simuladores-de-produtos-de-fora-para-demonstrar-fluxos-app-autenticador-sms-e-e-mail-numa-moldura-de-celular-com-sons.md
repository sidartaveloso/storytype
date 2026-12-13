# Task 033 — Simuladores de produtos de fora para demonstrar fluxos: app autenticador, SMS e e-mail numa moldura de celular, com sons

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Quando se demonstra um fluxo de um sistema nosso, parte dele acontece fora da nossa plataforma: o código de dois fatores aparece num app autenticador, o aviso chega por SMS, o link chega por e-mail. Sem essas telas a demonstração fica pela metade. Esta task cria, no Storytype, os componentes que representam esses produtos de fora, para uso em simuladores de fluxo e em histórias.

Escopo:

1. **Moldura de celular** com o conteúdo trocável: autenticador, SMS, mensagem e o que vier depois são todos "algo na tela do celular".
2. **App autenticador que funciona de verdade**: recebe o segredo que o sistema demonstrado gerou e mostra o código de seis dígitos do padrão aberto (TOTP), com a contagem regressiva do período e a troca do código ao fim dele. O relógio é injetado, para a demonstração avançar o tempo e mostrar o código antigo sendo recusado e o código digitado errado não sendo reconhecido.
3. **SMS e e-mail recebidos**: a mensagem entra como dado (remetente, texto, quando) e aparece como chegaria.
4. **Neutro por padrão, personalizável por quem usa**: o padrão é sem marca ("app autenticador", "mensagens"). Nome, ícone, cores e textos são propriedades: quem usa pode escrever o nome de um produto real ou um nome que só remeta a ele. A marca vem de fora; o Storytype não embute marca de terceiros.
5. **Sons**: os efeitos saem do `@storytype/sounds` (som como código): chegada de mensagem, troca do código, fim do período. Com volume e mudo por propriedade, e crédito visível quando o som vier de terceiros.
6. **Stories de cada componente**, com o link direto da story, incluindo a do fluxo inteiro: o código troca, a pessoa digita o antigo e o sistema recusa.

## Tasks

- [x] Antes do build: `storytype normalize` e `storytype analyze` nos componentes novos, e o lint do repositório (que roda o validate do padrão) passando
- [x] Tipos de entrada em primeiro lugar (segredo, período, relógio, mensagem, marca), sem depender de um sistema específico
- [x] Moldura de celular com conteúdo trocável
- [x] App autenticador com TOTP, contagem regressiva, troca do código e relógio injetado
- [x] SMS e e-mail recebidos
- [x] Marca por propriedade: neutro por padrão, com nome, ícone, cores e textos de quem usa
- [x] Sons pelo `@storytype/sounds`, com volume e mudo
- [x] Stories de cada componente e a do fluxo de dois fatores com código antigo e código errado
- [x] Testes: o código confere com o padrão nos vetores publicados e troca no limite do período (último instante, um segundo depois)

## Feito (13/12/2026)

- `utils/totp`: Base32, SHA-1 e HMAC próprios e síncronos (o código se desenha a cada tique), HOTP, TOTP, `readTotp` (código, segundos que faltam, progresso), `verifyTotp` (passa, expirado ou errado, com janela) e `otpauthUri`. Testes nos vetores publicados: SHA-1 (FIPS 180), HOTP (RFC 4226, apêndice D) e TOTP (RFC 6238, apêndice B), e a troca no limite do período (último instante, o instante seguinte, um segundo depois).
- `utils/simulated-product`: os tipos comuns (marca, som, relógio) e os ajudantes (códigos no texto, código em grupos, hora do celular, cores da marca).
- `composables/use-simulated-clock`: o relógio injetado, lido a cada tique; um momento fixo para captura e teste.
- `molecules/phone-frame` (`PhoneFrame`): a moldura, com a tela trocável, a barra de status, o tema claro ou escuro e a notificação que desce do topo.
- `organisms/authenticator-app` (`AuthenticatorApp`): contas, código em grupos, anel da contagem, aviso perto do fim, toque copia.
- `molecules/received-sms` (`ReceivedSms`) e `molecules/received-email` (`ReceivedEmail`): a conversa e o e-mail, com o código em negrito; o botão do e-mail é ouvido e o link não é seguido.
- Sons pela interface `SimulatedSoundControl` (só `play`), que a camada do `@storytype/sounds` cumpre; o volume e o mudo ficam na camada, e `muted` cala o componente. Nas stories: `synth/page-turn` na troca do código, `synth/tick` perto do fim e `synth/chime` na chegada. São sons sintetizados do próprio pacote, sem crédito a terceiros.
- Stories com link direto, entre elas `?path=/story/03-organisms-authenticatorapp--two-factor-flow`: o relógio avança, o código antigo é recusado como expirado, um código que nunca existiu não é reconhecido e o atual passa.
- Conferido: `normalize` sem nada a mudar; `analyze` 130/135, a mesma nota da develop (os 5 pontos são da documentação do projeto); 451 testes de unidade; as 23 stories novas no Chromium com o axe; typecheck e build.

## Notes

- Mesma família da task-028 (prévias de publicação por meio de divulgação: LinkedIn, WhatsApp, Instagram e Discord) e da task-029 (análise das prévias). Lá a peça é uma publicação vista num meio; aqui é um produto de fora participando de um fluxo. Vale decidir, ao começar, se as três andam juntas: a moldura de celular e a marca por propriedade servem às duas, e as simulações que hoje vivem fora do Storytype (a página de publicação do LinkedIn e as demais) vêm para cá pela task-028.
- Regra já usada na task-028: o que é reaproveitado entre projetos vem para o Storytype; marca e o que é da plataforma ficam no projeto.
- Primeiro uso previsto: a demonstração de um fluxo de acesso com dois fatores, em que o personagem lê o código no celular e digita na tela do sistema.
- Padrão do Storytype: os componentes entram em inglês (por exemplo `PhoneFrame`, `AuthenticatorApp`, `ReceivedSms`, `ReceivedEmail`; os nomes finais se decidem ao começar) e completos: `.vue`, `.types.ts`, mock, spec, stories com play function e `index.ts`. O `storytype normalize` acerta a estrutura e o `storytype analyze` dá a nota; os dois rodam antes do build.
