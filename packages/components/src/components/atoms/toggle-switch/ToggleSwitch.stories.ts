import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { responsiveOf } from '../../../../.storybook/responsive';
import {
  generateMockData,
  toggleSwitchIconOnlyMock,
  toggleSwitchOnMock,
  toggleSwitchPortugueseMock,
} from './ToggleSwitch.mock';
import ToggleSwitch from './ToggleSwitch.vue';

/**
 * ToggleSwitch — on or off, with its name beside it.
 *
 * Objective: the switches of a reading screen (plain words, the guide, the
 * navigation) and of any preference. It is a `role="switch"` button, so
 * assistive technology says its state; the state is a `v-model`.
 */
const meta: Meta<typeof ToggleSwitch> = {
  title: '01 - Atoms/ToggleSwitch',
  component: ToggleSwitch,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An on/off switch (`role="switch"`, `aria-checked`) with its name beside it, or hidden ' +
          'and kept as the accessible name. `v-model` holds the state.',
      },
    },
  },
  args: { ...generateMockData().props, 'onUpdate:modelValue': fn() },
} satisfies Meta<typeof ToggleSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch', { name: 'Read in plain words' });
    await expect(control).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(control);
    await expect(args['onUpdate:modelValue']).toHaveBeenCalledWith(true);
  },
};

export const On: Story = { args: { ...toggleSwitchOnMock } };

export const SmallWithHiddenName: Story = {
  args: { ...toggleSwitchIconOnlyMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('switch', { name: 'Show the navigation' }),
    ).toBeVisible();
  },
};

export const Portuguese: Story = { name: 'In Portuguese', args: { ...toggleSwitchPortugueseMock } };

/** With `v-model`: the switch follows its own clicks. */
export const WithModel: Story = {
  render: () => ({
    components: { ToggleSwitch },
    setup: () => ({ on: ref(false) }),
    template: `
      <div style="display: grid; gap: 8px">
        <ToggleSwitch v-model="on" label="Show the guide" />
        <p style="margin: 0">The guide is {{ on ? 'shown' : 'hidden' }}.</p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('switch', { name: 'Show the guide' }));
    await expect(canvas.getByText('The guide is shown.')).toBeVisible();
    await expect(canvas.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  },
};

export const Responsive: Story = responsiveOf(ToggleSwitch);
