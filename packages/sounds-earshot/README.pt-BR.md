# @storytype/sounds-earshot

O catálogo do [earshot](https://github.com/Leonxlnx/earshot) em arquivos, para
o [`@storytype/sounds`](../sounds): todos os sons que o earshot publica, no
mesmo nível, com os créditos de quem fez cada um. Um pacote à parte para a
camada de som continuar leve: instale este quando quiser os sons do earshot.

English: [README.md](./README.md).

> **Crédito.** Estes sons foram criados por **Leon Lin** no
> [earshot](https://github.com/Leonxlnx/earshot) (MIT,
> [site](https://leonxlnx.github.io/earshot-site/)). Alguns são feitos a partir
> de gravações em domínio público (CC0 1.0): o earshot guarda cada gravação
> como números e renderiza uma tomada nova, então nenhuma gravação vem aqui, e
> esses sons também creditam quem gravou. Cada som leva os créditos como dado
> (`credits`), e o `creditsFor` dá os dos sons que o app usa.

## O que tem

- **925 sons** nos 11 grupos do earshot: Interface (165), Film and motion
  (214), Everyday things (199), Kitchen (30), Animals (24), People (21),
  Vehicles (12), Weather and places (46), Games and action (100), Drums (45),
  Notes and loops (69).
- Todos os sons do earshot 1.0.0 como o site os publica (922), e três membros
  do banco do earshot que o site deixa de fora, mantidos do earshot 0.4.0, cujo
  site os publicava: `notify/m0` e `notify/m3` (cortados em 1,8 s) e
  `pro_notify/ding_1822`. O banco é o mesmo nas duas versões.
- 455 feitos de gravações em domínio público (558 gravações e coleções
  creditadas); 49 loops de cerca de 6 s.
- **Um nível só**: cada som levado a -21 LUFS (integrado, EBU R128), nunca
  acima de -1 dBFS de pico real, para um mapa poder misturá-los; MP3 (LAME VBR
  4).
- 28,7 MB de MP3 em `files/`.

## Instalar

```bash
pnpm add @storytype/sounds @storytype/sounds-earshot
```

## Usar

```ts
import { createBrowserSounds, creditsFor } from '@storytype/sounds';
import { EARSHOT_SOUNDS, earshotPack } from '@storytype/sounds-earshot';

const usados = ['next/page', 'toggle/on'];

// Copie esses arquivos de node_modules/@storytype/sounds-earshot/files para
// public/sounds, e:
const sounds = createBrowserSounds({
  pack: earshotPack(file => `/sounds/${file}`, { ids: usados }),
  map: {
    definitions: [
      {
        movement: 'abrir-nota',
        sounds: ['next/page'],
        intent: 'Uma página virando: leve, nunca no caminho.',
        nature: 'gesture',
        visualCue: 'A nota entra deslizando.',
      },
    ],
  },
});

// A tela de créditos: Leon Lin, e quem gravou o que o app toca.
const credits = creditsFor(usados, EARSHOT_SOUNDS);
```

| API | O que faz |
|---|---|
| `EARSHOT_SOUNDS` | Todos os sons: a chave (`id`), `earshotId`, `version` (o earshot que o renderizou), `group`, `family`, `says` (as palavras do earshot), `lengthS`, `loop`, `learned`, `file`, `sha256`, `gainDb` e `credits` |
| `earshotPack(url, { ids? })` | O catálogo como pacote de sons do `@storytype/sounds`; `url` diz onde o app serve cada arquivo (`swipe-paper.mp3`); `ids` o limita aos sons que o mapa toca |
| `EARSHOT_GROUPS`, `EARSHOT_LOUDNESS_LUFS` | Os grupos do earshot, na ordem dele, e o nível do catálogo |
| `EARSHOT_CREDIT` | O crédito com que todo som começa: Leon Lin, earshot, MIT |

## Arquivos e créditos

- `files/*.mp3`: os sons (o SHA-256 de cada um está nos dados, e os testes o
  conferem).
- `files/LICENSE-EARSHOT.md`: o crédito, de onde vêm os arquivos e a licença do
  earshot (MIT).
- `files/CREDITS-RECORDINGS.md`: cada gravação, quem a fez, a licença e os sons
  feitos dela.

A área **Sounds** do Storybook do `@storytype/components` tem uma página do
earshot: todos os sons por grupo e família, tocados um a um ou em sequência,
com os créditos.

## Quando o earshot crescer

```bash
pnpm --filter @storytype/sounds-earshot extract:earshot --cache <uma pasta>
```

Ele lê a versão que o site do earshot publica agora, baixa o catálogo e os sons
e, do repositório do earshot na tag da versão, os créditos das gravações e o
código dos sons, para saber de quais gravações cada som é feito (um som feito
de outros os nomeia no código do earshot; uma figura de notas toca uma marimba
gravada, a não ser que nomeie outra voz). Um som feito de gravação fora do
domínio público fica de fora, e isso é dito. Todo som que já está aqui fica:
um id novo entra com o próprio id, e uma tomada nova de um id que já está aqui
entra ao lado dele, como `id@versão` (`swipe/paper@1.1.0`), para a tomada que
um mapa usa nunca mudar por baixo dele. Os sons novos vão para o mesmo nível
(`--target` muda o alvo, em LUFS). Rodar duas vezes não muda nada.

## Licença

MIT para o pacote. Os sons: a MIT do earshot (`files/LICENSE-EARSHOT.md`); as
gravações de que são feitos: CC0 1.0.
