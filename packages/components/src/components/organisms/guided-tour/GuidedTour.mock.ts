import type {
  GuidedTourEmits,
  GuidedTourLabels,
  GuidedTourModels,
  GuidedTourProps,
  GuidedTourScript,
  GuidedTourStorage,
  GuidedTourType,
} from './GuidedTour.types';

/**
 * The tour of the sample workspace the stories draw: a welcome in the middle,
 * the search, the list of documents (whose section heading lights up with it)
 * and the help menu, which opens to show where the tour is kept.
 */
export const guidedTourSampleScript: GuidedTourScript = {
  id: 'sample-workspace',
  steps: [
    {
      title: 'Welcome to the workspace',
      text: [
        'This short tour shows where things are.',
        'Use the arrows of the keyboard to walk it, and Esc to leave.',
      ],
    },
    {
      target: '[data-tour="search"]',
      title: 'Find a document',
      text: 'Type a word of the title or of the text.',
    },
    {
      target: '[data-tour="documents"]',
      title: 'Your documents',
      text: [
        'The most recent first.',
        'Open one to read it, comment on it or send it for signature.',
      ],
    },
    {
      open: '[data-tour="help-button"]',
      target: '[data-tour="help-menu"]',
      title: 'The tour is kept here',
      text: 'Open this menu and choose "How to use" whenever you want to see it again.',
      nextLabel: 'Got it',
    },
  ],
};

/** A tour whose second step points at an area the screen no longer has: it is skipped. */
export const guidedTourStaleScript: GuidedTourScript = {
  id: 'sample-stale',
  steps: [
    { target: '[data-tour="search"]', title: 'Find a document', text: 'Type a word of the title.' },
    {
      target: '[data-tour="filters"]',
      title: 'Filter the list',
      text: 'This area was removed from the screen.',
    },
    {
      target: '[data-tour="documents"]',
      title: 'Your documents',
      text: 'The most recent first.',
    },
  ],
};

/** A tour over two screens of the sample app: the documents and the settings. */
export const guidedTourScreensScript: GuidedTourScript = {
  id: 'sample-screens',
  startScreen: 'documents',
  steps: [
    {
      screen: 'documents',
      target: '[data-tour="documents"]',
      title: 'Your documents',
      text: 'The most recent first.',
    },
    {
      screen: 'settings',
      target: '[data-tour="notifications"]',
      title: 'Notifications',
      text: 'Choose what reaches you by e-mail.',
    },
    {
      screen: 'settings',
      title: 'That is all',
      text: 'You can see this tour again from the help menu.',
    },
  ],
};

/** The tour in Brazilian Portuguese: the script and the labels come from the app. */
export const guidedTourPortugueseScript: GuidedTourScript = {
  id: 'exemplo-em-portugues',
  steps: [
    {
      title: 'Boas-vindas ao espaço de trabalho',
      text: 'Este tour curto mostra onde fica cada coisa.',
    },
    {
      target: '[data-tour="search"]',
      title: 'Encontre um documento',
      text: 'Digite uma palavra do título ou do texto.',
    },
    {
      target: '[data-tour="documents"]',
      title: 'Seus documentos',
      text: 'Os mais recentes primeiro.',
    },
  ],
};

export const guidedTourPortugueseLabels: GuidedTourLabels = {
  previous: 'Voltar',
  next: 'Próximo',
  continue: 'Continuar',
  finish: 'Concluir',
  close: 'Fechar o tour',
};

export const formatTourPositionInPortuguese = (current: number, total: number): string =>
  `${current} de ${total}`;

/** A storage that lives only while the page is open: the tour opens on its own every time. */
export function createMemoryTourStorage(): GuidedTourStorage & { readonly keys: () => string[] } {
  const items = new Map<string, string>();
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, String(value));
    },
    keys: () => [...items.keys()],
  };
}

export const generateMockData = (): GuidedTourType => {
  const props: GuidedTourProps = {
    script: guidedTourSampleScript,
    storage: null,
  };
  const models: GuidedTourModels = { open: false };
  const emits: GuidedTourEmits = (() => undefined) as GuidedTourEmits;

  return { props, models, emits } satisfies GuidedTourType as GuidedTourType;
};
