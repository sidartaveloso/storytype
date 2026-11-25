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

O mapa, a marca sonora e os arquivos são do seu projeto (com as licenças
deles). Este pacote é a camada.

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
| `SYNTHESIZED_SOUNDS` | Receitas, sem arquivo: `synth/tick`, `synth/pop`, `synth/chime`, `synth/success`, `synth/toggle-on`, `synth/toggle-off`, `synth/page-turn` |
| `SOUND_LEVELS`, `preferencesForLevel`, `levelOfPreferences` | Alto, médio, baixo e desligado, para um seletor de nível |
| `installUnlock(targets, layer)`, `browserStorage(window)`, `memoryStorage()` | As peças de que o `createBrowserSounds` é feito |

Uma receita é uma função que recebe `{ context, destination, at, rate }`:
monte os nós, ligue-os ao `destination` (que já leva o volume), comece em `at`
e multiplique as frequências por `rate`.

O `SoundToggle` do `@storytype/components` é um botão de som pronto para uma
camada.

## Licença

MIT
