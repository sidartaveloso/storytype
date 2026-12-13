import { base32Encode } from '../../../utils/totp';
import type {
  AuthenticatorAccount,
  AuthenticatorAppEmits,
  AuthenticatorAppModels,
  AuthenticatorAppProps,
  AuthenticatorAppType,
} from './AuthenticatorApp.types';

const ascii = (text: string) => new TextEncoder().encode(text);

/**
 * A demonstration secret, as a setup screen gives it (Base32). Written from a
 * phrase, so anyone reading sees it is not anyone's real secret.
 */
export const AUTHENTICATOR_SECRET = base32Encode(ascii('storytype-demo'));

/** 13 Dec 2026, 12:00:10 UTC: ten seconds into a period, so the code is stable for a while. */
export const AUTHENTICATOR_MOMENT = Date.UTC(2026, 11, 13, 12, 0, 10);

export const authenticatorAccountsMock: AuthenticatorAccount[] = [
  { id: 'acme', issuer: 'Acme', account: 'tales@example.com', secret: AUTHENTICATOR_SECRET },
  {
    id: 'mileto',
    issuer: 'Mileto Docs',
    account: 'tales',
    // The secret of the published test vectors of RFC 6238, in ASCII.
    secret: base32Encode(ascii('12345678901234567890')),
  },
];

/** Two accounts, at a fixed moment. */
export const authenticatorAppMock: AuthenticatorAppProps = {
  accounts: authenticatorAccountsMock,
  now: AUTHENTICATOR_MOMENT,
};

/** Three seconds before the change: the codes in warning. */
export const authenticatorAppEndingMock: AuthenticatorAppProps = {
  accounts: authenticatorAccountsMock,
  now: AUTHENTICATOR_MOMENT + 17_000,
};

/** With a project's brand, in Brazilian Portuguese. */
export const authenticatorAppBrandedMock: AuthenticatorAppProps = {
  accounts: authenticatorAccountsMock.slice(0, 1),
  now: AUTHENTICATOR_MOMENT,
  brand: { name: 'Autenticador', icon: '🛡', color: '#13263f' },
  labels: { changesIn: 'Muda em', empty: 'Nenhuma conta ainda', copied: 'Copiado' },
};

/** No account yet. */
export const authenticatorAppEmptyMock: AuthenticatorAppProps = { accounts: [] };

export const generateMockData = (): AuthenticatorAppType => {
  const props: AuthenticatorAppProps = { ...authenticatorAppMock };
  const models: AuthenticatorAppModels = {};
  const emits: AuthenticatorAppEmits = {} as AuthenticatorAppEmits;

  return { props, models, emits } satisfies AuthenticatorAppType as AuthenticatorAppType;
};
