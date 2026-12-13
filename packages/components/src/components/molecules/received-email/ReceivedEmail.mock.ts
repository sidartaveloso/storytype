import type {
  EmailMessage,
  ReceivedEmailEmits,
  ReceivedEmailModels,
  ReceivedEmailProps,
  ReceivedEmailType,
} from './ReceivedEmail.types';

const MOMENT = Date.UTC(2026, 11, 13, 12, 0);

/** An e-mail to recover the access, with a code and a button. */
export const emailRecoveryMock: EmailMessage = {
  id: 'recovery',
  from: { name: 'Acme', address: 'no-reply@acme.example' },
  to: { name: 'Tales', address: 'tales@example.com' },
  subject: 'Recover your access',
  body: 'Hello, Tales.\n\nSomeone asked to recover the access to your account. If it was you, use the code 615284 or the button below.\n\nIf it was not you, ignore this e-mail.',
  at: MOMENT,
  actions: [{ label: 'Reset the password', href: 'https://acme.example/recover?token=demo' }],
};

export const receivedEmailMock: ReceivedEmailProps = { email: emailRecoveryMock, timeZone: 'UTC' };

/** In Brazilian Portuguese, with a project's brand and no button. */
export const receivedEmailBrandedMock: ReceivedEmailProps = {
  email: {
    id: 'convite',
    from: { name: 'Jornal', address: 'convites@jornal.example' },
    to: { address: 'platao@example.com' },
    subject: 'Seu convite',
    body: 'Olá.\n\nVocê foi convidado para a equipe.',
    at: MOMENT,
  },
  locale: 'pt-BR',
  timeZone: 'UTC',
  brand: { name: 'Correio', color: '#13263f' },
  labels: { to: 'para' },
};

export const generateMockData = (): ReceivedEmailType => {
  const props: ReceivedEmailProps = { ...receivedEmailMock };
  const models: ReceivedEmailModels = {};
  const emits: ReceivedEmailEmits = {} as ReceivedEmailEmits;

  return { props, models, emits } satisfies ReceivedEmailType as ReceivedEmailType;
};
