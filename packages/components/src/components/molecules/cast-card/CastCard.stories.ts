import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  castCardMock,
  castCardNoPortraitMock,
  castCardNoTestMock,
  castCardRealPersonMock,
  generateMockData,
} from './CastCard.mock';
import CastCard from './CastCard.vue';

/**
 * CastCard — the card of a character of the cast.
 *
 * Objective: show who names the examples of the system, which stories each
 * character is in (and where that tie was read from) and whether they are
 * in any test; hovering the card lights up their stories on the line.
 */
const meta: Meta<typeof CastCard> = {
  title: '02 - Molecules/CastCard',
  component: CastCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A 90x120 portrait in grey (the initials without one), the name, the part and why. ' +
          'The count of stories opens a balloon on hover or focus; a click goes to the first story ' +
          '(`go`), a link of the balloon to its story. `enter` / `leave` follow the pointer and ' +
          'the focus; `lit` is the look of a lit card. The `appearance` slot shows how the ' +
          'character looks, after why.',
      },
    },
  },
  decorators: [
    () => ({
      template:
        '<ul style="list-style: none; margin: 0; padding: 0; max-width: 380px"><story /></ul>',
    }),
  ],
  args: { ...generateMockData().props, onEnter: fn(), onLeave: fn(), onGo: fn() },
} satisfies Meta<typeof CastCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole('listitem');
    await expect(card).toHaveAccessibleName('Socrates, 4 of 11 stories');
    await userEvent.hover(card);
    await expect(args.onEnter).toHaveBeenCalled();
    await userEvent.unhover(card);
    await expect(args.onLeave).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onGo).toHaveBeenCalledWith('HU-AD-01');
  },
};

export const Balloon: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const count = canvas.getByRole('button');
    count.focus();
    const balloon = canvas.getByRole('tooltip');
    await expect(balloon).toBeVisible();
    await userEvent.click(within(balloon).getByText('Pay the tab on Tuesday', { exact: false }));
    await expect(args.onGo).toHaveBeenCalledWith('HU-AD-05');
  },
};

export const InNoTest: Story = {
  args: { ...castCardNoTestMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Not in any test')).toBeVisible();
  },
};

export const WithoutPortrait: Story = {
  args: { ...castCardNoPortraitMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('T')).toBeVisible();
  },
};

export const RealPerson: Story = {
  args: { ...castCardRealPersonMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('(real person)')).toBeVisible();
  },
};

export const Lit: Story = {
  args: { lit: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.storytype-cast-card--lit')).not.toBeNull();
  },
};

export const WithAppearance: Story = {
  render: args => ({
    components: { CastCard },
    setup: () => ({ args }),
    template: `<CastCard v-bind="args">
      <template #appearance="{ member }"><p style="margin: 0; font-size: 13px">{{ member.name }}: bare feet, worn cloak.</p></template>
    </CastCard>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Socrates: bare feet, worn cloak.')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: {
    ...castCardMock,
    labels: USE_CASE_LABELS_PT_BR,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toHaveTextContent('4 histórias');
  },
};
