import type {
  ReceivedSmsEmits,
  ReceivedSmsModels,
  ReceivedSmsProps,
  ReceivedSmsType,
  SmsMessage,
} from './ReceivedSms.types';

const MOMENT = Date.UTC(2026, 11, 13, 12, 0);

export const smsMessagesMock: SmsMessage[] = [
  { id: '1', text: 'Acme: your code to confirm this phone is 482913.', at: MOMENT - 60 * 60_000 },
  { id: '2', text: 'Acme: your sign-in code is 107355. It expires in 10 minutes.', at: MOMENT },
];

/** Two codes from the same sender. */
export const receivedSmsMock: ReceivedSmsProps = {
  from: 'Acme',
  messages: smsMessagesMock,
  timeZone: 'UTC',
};

/** A message with no code: nothing in bold. */
export const receivedSmsPlainMock: ReceivedSmsProps = {
  from: '+1 555 0100',
  messages: [{ id: '1', text: 'Your parcel arrives tomorrow between 9 and 12.', at: MOMENT }],
  timeZone: 'UTC',
};

/** In Brazilian Portuguese, with a project's brand. */
export const receivedSmsBrandedMock: ReceivedSmsProps = {
  from: 'Jornal',
  messages: [{ id: '1', text: 'Seu código de entrada é 100003.', at: MOMENT }],
  locale: 'pt-BR',
  timeZone: 'UTC',
  brand: { name: 'Mensagens', color: '#13263f' },
  labels: { kind: 'Mensagem de texto', copied: 'Copiado' },
};

export const generateMockData = (): ReceivedSmsType => {
  const props: ReceivedSmsProps = { ...receivedSmsMock };
  const models: ReceivedSmsModels = {};
  const emits: ReceivedSmsEmits = {} as ReceivedSmsEmits;

  return { props, models, emits } satisfies ReceivedSmsType as ReceivedSmsType;
};
