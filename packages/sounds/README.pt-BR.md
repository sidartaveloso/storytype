# @storytype/sounds

Sons como código-fonte. Cada movimento de uma interface ganha um som escolhido
com intenção, e uma camada só decide quando ele toca, quando cala e por quê.
Sem framework: use de Vue, de qualquer outro, ou de TypeScript puro.

English: [README.md](./README.md).

## Instalação

```bash
pnpm add @storytype/sounds
```

## A ideia

- **Um pacote de sons** diz de onde vem cada som: a URL de um arquivo, ou uma
  **receita** que o sintetiza em código pela Web Audio.
- **Um mapa** diz como soa cada movimento e por quê: os sons (variantes que se
  revezam), a intenção, a natureza (`gesture` ou `milestone`), o que a tela
  mostra junto, o ganho e o tom, e os momentos **em silêncio de propósito**.
- **A camada** aplica as regras, e toda tela se comporta igual:
  - nada toca antes da primeira interação (`pointerdown` ou `keydown`);
  - silenciar e volume ficam lembrados (`localStorage`, numa chave sua);
  - com `prefers-reduced-motion`, os gestos calam e os marcos ficam;
  - com o microfone ouvindo, nada toca;
  - o mesmo movimento duas vezes em menos de 90 ms toca uma;
  - as variantes se revezam, nunca a mesma duas vezes seguidas, com desvio de
    ±25 cents e ±1 dB, para a repetição não soar mecânica;
  - `play()` diz o que tocou, ou por que calou.

Aqui moram a camada e um catálogo de sons genéricos. O mapa (que movimento
toca qual som, com as palavras do seu domínio) e a sua marca sonora são do
seu projeto.

## Uso

```ts
import { createBrowserSounds, SYNTHESIZED_SOUNDS, type SoundMap } from '@storytype/sounds';

type Movement = 'turn-page' | 'save';

const map: SoundMap<Movement> = {
  definitions: [
    {
      movement: 'turn-page',
      sounds: ['paper/turn-a', 'paper/turn-b'],
      intent: 'Papel sob os dedos: leve, nunca no caminho.',
      nature: 'gesture',
      visualCue: 'A página vira.',
      gainDb: -12,
    },
    {
      movement: 'save',
      sounds: ['synth/success'],
      intent: 'Ficou guardado: uma confirmação curta e quente.',
      nature: 'milestone',
      visualCue: 'Um visto e "Salvo".',
      gainDb: -6,
    },
  ],
  silences: [{ moment: 'Digitar', because: 'Um som por tecla seria ruído.' }],
};

const sounds = createBrowserSounds<Movement>({
  pack: {
    ...SYNTHESIZED_SOUNDS,
    'paper/turn-a': '/sons/papel-a.mp3',
    'paper/turn-b': '/sons/papel-b.mp3',
  },
  map,
  storageKey: 'meu-app.sons',
});

sounds.play('turn-page'); // { kind: 'silent', reason: 'before-first-interaction' }
// …depois do primeiro clique ou tecla:
sounds.play('save'); // { kind: 'played', requests: [...] }
```

O `createBrowserSounds` liga o motor Web Audio, o `localStorage`, o
`prefers-reduced-motion` e o destravamento no primeiro gesto. Para testes, ou
fora do navegador, monte a camada com `createSoundLayer`, o seu `engine` e o
seu `storage` (`memoryStorage()` guarda as preferências em memória).

## API

| Export | O que é |
| --- | --- |
| `createSoundLayer(options)` | A camada, com qualquer motor e armazenamento |
| `createBrowserSounds(options)` | A camada ligada ao navegador |
| `layer.play(movement, { notes? })` | Toca, ou diz por que não (`PlayResult`); `notes` toca uma cascata ou um arpejo, conferidos uma vez |
| `layer.unlock()`, `layer.unlocked` | Libera o som (feito sozinho no primeiro gesto) |
| `layer.mute()`, `layer.toggleMuted()`, `layer.setVolume()`, `layer.preferences()` | O estado que um botão de som ou um controle de volume usa |
| `layer.subscribe(listener)` | Acompanha as preferências; devolve como parar |
| `layer.setMicrophoneOpen(open)` | Cala tudo enquanto um microfone ouve |
| `createWebAudioEngine(options)` | O motor: arquivos baixados e decodificados uma vez; receitas chamadas a cada toque |
| `SYNTHESIZED_SOUNDS` | 25 receitas, sem arquivo (veja o catálogo abaixo) |
| `creditsFor(ids, ...catálogos)` | Os créditos dos sons que o app usa, um por obra, a partir dos catálogos de onde vêm (como o `EARSHOT_SOUNDS` do `@storytype/sounds-earshot`) |
| `SOUND_LEVELS`, `preferencesForLevel`, `levelOfPreferences` | Alto, médio, baixo e desligado, para um seletor de nível |
| `installUnlock(targets, layer)`, `browserStorage(window)`, `memoryStorage()` | As peças de que o `createBrowserSounds` é feito |

Uma receita é uma função que recebe `{ context, destination, at, rate }`:
monte os nós, ligue-os ao `destination` (que já leva o volume), comece em `at`
e multiplique as frequências por `rate`.

Dois componentes do `@storytype/components` trabalham com uma camada: o
`SoundToggle`, um botão de som pronto, e o `SoundMap`, o mapa dos sons de uma
interface, para ouvir e revisar: cada movimento com a intenção, a natureza e o
que a tela mostra; grupos, sequências de passos, os silêncios de propósito e
os créditos (`creditsFor`); um botão por som e "Play all in sequence", com a
linha que toca em destaque. A área **Sounds** do Storybook dele toca cada som
daqui e cada som do earshot, com os créditos.

## O catálogo

**Sintetizados em código** (`SYNTHESIZED_SOUNDS`, sem arquivo, sem licença de
terceiros): `synth/tick`, `synth/pop`, `synth/chime`, `synth/success`, `synth/toggle-on`, `synth/toggle-off`, `synth/page-turn`, `synth/cloth-grab`, `synth/cloth-drag`, `synth/whoosh-turn`, `synth/thump-short`, `synth/swish-tap`, `synth/fall-slap`, `synth/whoosh-fall`, `synth/fall-side`, `synth/slap`, `synth/slide-down`, `synth/settle-soft`, `synth/double-knock`, `synth/hum-falling`, `synth/charge-spark`, `synth/ping-bright`, `synth/switch-amplify`, `synth/data-chirps`, `synth/boot-arpeggio`.

Tiques e estalos para passos pequenos; sinos e um arpejo para marcos; tecido,
ar, baques e tapas para movimentos físicos; zumbidos, faíscas, plins e bipes
para pequena eletrônica. Cada um recebe o ganho e o tom do mapa.

**Mais sons, em arquivos**: o [`@storytype/sounds-earshot`](../sounds-earshot)
é o catálogo inteiro do [earshot](https://github.com/Leonxlnx/earshot), sons
criados por Leon Lin (MIT), todos no mesmo nível e com os créditos. É um pacote
à parte para este continuar leve.

```ts
import { SYNTHESIZED_SOUNDS } from '@storytype/sounds';
import { earshotPack } from '@storytype/sounds-earshot';

// Copie para public/sounds os arquivos do earshot que usar, e:
const pack = { ...SYNTHESIZED_SOUNDS, ...earshotPack(file => `/sounds/${file}`) };
```

## Licença

MIT
