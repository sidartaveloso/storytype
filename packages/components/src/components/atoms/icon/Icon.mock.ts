import { Play, Printer } from '@lucide/vue';
import type { IconEmits, IconModels, IconProps, IconType } from './Icon.types';

/** A decorative icon, next to a text that already says what it is. */
export const iconMock: IconProps = { icon: Play };

/** An icon that stands alone, so it carries its own name. */
export const iconWithLabelMock: IconProps = { icon: Printer, ariaLabel: 'Print', size: 24 };

export const generateMockData = (): IconType => {
  const props: IconProps = { ...iconMock };
  const models: IconModels = {};
  const emits: IconEmits = {};

  return { props, models, emits } satisfies IconType as IconType;
};
