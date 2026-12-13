import type {
  PhoneFrameEmits,
  PhoneFrameModels,
  PhoneFrameProps,
  PhoneFrameType,
  PhoneNotification,
} from './PhoneFrame.types';

/** A text message arriving, from a neutral messages app. */
export const phoneNotificationMock: PhoneNotification = {
  app: { name: 'Messages', icon: '💬', color: '#2e9e5b' },
  title: 'Acme',
  text: 'Your sign-in code is 482913. It expires in 10 minutes.',
};

/** The bare phone, light. */
export const phoneFrameMock: PhoneFrameProps = {};

/** Dark, smaller, at another time. */
export const phoneFrameDarkMock: PhoneFrameProps = {
  theme: 'dark',
  width: 240,
  time: '22:07',
  battery: 34,
};

/** With a notification over the screen. */
export const phoneFrameNotifiedMock: PhoneFrameProps = { notification: phoneNotificationMock };

export const generateMockData = (): PhoneFrameType => {
  const props: PhoneFrameProps = { ...phoneFrameMock };
  const models: PhoneFrameModels = {};
  const emits: PhoneFrameEmits = {} as PhoneFrameEmits;

  return { props, models, emits } satisfies PhoneFrameType as PhoneFrameType;
};
