import { ChevronRight, FileText, Play } from '@lucide/vue';
import type { ButtonEmits, ButtonModels, ButtonProps, ButtonType } from './Button.types';

/** The everyday button: outlined, with an icon before the text. */
export const buttonMock: ButtonProps = { icon: Play };

/** The main action of a screen. */
export const buttonPrimaryMock: ButtonProps = { icon: Play, variant: 'primary' };

/** The current choice of a group of buttons. */
export const buttonPressedMock: ButtonProps = { icon: FileText, size: 'sm', pressed: true };

/** Only an icon: the name comes from `ariaLabel`. */
export const buttonIconOnlyMock: ButtonProps = { icon: ChevronRight, ariaLabel: 'Next page' };

export const generateMockData = (): ButtonType => {
  const props: ButtonProps = { ...buttonMock };
  const models: ButtonModels = {};
  const emits: ButtonEmits = {} as ButtonEmits;

  return { props, models, emits } satisfies ButtonType as ButtonType;
};
