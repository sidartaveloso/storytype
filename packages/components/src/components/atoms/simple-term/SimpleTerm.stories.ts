import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { provideSimpleReading } from '../../../composables/use-simple-reading/use-simple-reading';
import ToggleSwitch from '../toggle-switch/ToggleSwitch.vue';
import {
  generateMockData,
  simpleTermForcedMock,
  simpleTermWithoutSimpleMock,
} from './SimpleTerm.mock';
import SimpleTerm from './SimpleTerm.vue';

/**
 * SimpleTerm — a term that changes with the simple reading.
 *
 * Objective: texts written for specialists (contracts, technical documents,
 * reports) can mark their terms with an everyday wording. A reader switches
 * all of them at once with its simple reading; the version off screen stays
 * in the tooltip, so the reader can always check the original.
 */
const meta: Meta<typeof SimpleTerm> = {
  title: '01 - Atoms/SimpleTerm',
  component: SimpleTerm,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The original or the simple wording of a marked term. It follows the simple reading ' +
          'provided around it (`provideSimpleReading`, done by `ContentReader`), or `simpleReading` ' +
          'when forced. Without a simple version it always shows the original.',
      },
    },
  },
  argTypes: { simpleReading: { control: 'select', options: [undefined, true, false] } },
  args: { ...generateMockData().props },
} satisfies Meta<typeof SimpleTerm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Original: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('the Contracting Party')).toHaveAttribute('title', 'you');
  },
};

export const Simple: Story = {
  args: { ...simpleTermForcedMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('you')).toBeVisible();
  },
};

export const WithoutSimpleVersion: Story = {
  args: { ...simpleTermWithoutSimpleMock, simple: undefined, simpleReading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('force majeure')).toBeVisible();
  },
};

/** A paragraph whose terms all follow one switch, as inside a reader. */
export const InAParagraph: Story = {
  render: () => ({
    components: { SimpleTerm, ToggleSwitch },
    setup() {
      const on = ref(false);
      provideSimpleReading(on);
      return { on };
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 560px; font-size: 17px; line-height: 1.7">
        <ToggleSwitch v-model="on" label="Read in plain words" />
        <p style="margin: 0">
          <SimpleTerm term="The Contracting Party" simple="You" /> shall pay
          <SimpleTerm term="the Contractor" simple="the studio" /> within
          <SimpleTerm term="thirty (30) calendar days" simple="30 days" /> of
          <SimpleTerm term="the acceptance of each deliverable" simple="approving each delivery" />.
        </p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('The Contracting Party')).toBeVisible();
    await userEvent.click(canvas.getByRole('switch', { name: 'Read in plain words' }));
    await expect(canvas.getByText('You')).toBeVisible();
    await expect(canvas.getByText('30 days')).toBeVisible();
  },
};
