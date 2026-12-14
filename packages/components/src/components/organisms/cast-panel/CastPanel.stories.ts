import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { castPanelCompleteMock, generateMockData } from './CastPanel.mock';
import CastPanel from './CastPanel.vue';

/**
 * CastPanel — the band of the cast of the use case view.
 *
 * Objective: show the characters that name the examples, light up the
 * stories of one on hover, and make plain what the system still lacks.
 */
const meta: Meta<typeof CastPanel> = {
  title: '03 - Organisms/CastPanel',
  component: CastPanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The title and lead, the pending of the cast and of the system (`pending`, with the prism), ' +
          'a grid of `CastCard` and the credit of every portrait. `litMember` lights a card; ' +
          '`enter`, `leave` and `go` come from the cards. The `appearance` slot goes to each card.',
      },
    },
  },
  args: { ...generateMockData().props, onEnter: fn(), onLeave: fn(), onGo: fn() },
} satisfies Meta<typeof CastPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('Cast');
    await expect(canvas.getByRole('note')).toHaveTextContent(
      'Identity under the prism of the regulars (regulars)'
    );
    const diogenes = canvas.getByRole('listitem', { name: 'Diogenes, 2 of 11 stories' });
    await userEvent.hover(diogenes);
    await expect(args.onEnter).toHaveBeenCalledWith(expect.objectContaining({ id: 'diogenes' }));
    await userEvent.unhover(diogenes);
    await expect(args.onLeave).toHaveBeenCalled();
    await userEvent.click(within(diogenes).getByRole('button'));
    await expect(args.onGo).toHaveBeenCalledWith('HU-AD-04');
  },
};

/** The page keeps the lit character in its state: hover lights the card and its stories. */
export const LitOnHover: Story = {
  render: args => ({
    components: { CastPanel },
    data: () => ({ lit: null as string | null }),
    setup: () => ({ args }),
    template: `<CastPanel v-bind="args" :lit-member="lit" @enter="lit = $event.id" @leave="lit = null" />`,
  }),
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole('listitem', {
      name: 'Plato, 5 of 11 stories',
    });
    await userEvent.hover(card);
    await expect(card).toHaveClass('storytype-cast-card--lit');
  },
};

export const NothingMissing: Story = {
  args: { ...castPanelCompleteMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('note')).toBeNull();
    await expect(canvas.getByText('Nothing is missing', { exact: false })).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: {
    labels: USE_CASE_LABELS_PT_BR,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Elenco'
    );
  },
};
