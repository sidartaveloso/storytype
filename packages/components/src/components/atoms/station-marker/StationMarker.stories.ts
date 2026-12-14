import type { Meta, StoryObj } from '@storybook/vue3';
import { expect } from 'storybook/test';
import { generateMockData, stationMarkerStatesMock } from './StationMarker.mock';
import StationMarker from './StationMarker.vue';

/**
 * StationMarker — the point of a station on the rail of a use case.
 *
 * Objective: tell at a glance whether the stories of a use case have passed
 * a station (✓), part of them have (◐), one is stopped there (filled) or
 * nobody has arrived (dashed).
 */
const meta: Meta<typeof StationMarker> = {
  title: '01 - Atoms/StationMarker',
  component: StationMarker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A 26px point with the number of the station. `state`: `passed` (✓), `partial` (◐), ' +
          '`occupied` (filled) or `ahead` (dashed). Hidden from screen readers: the rail says it in words.',
      },
    },
  },
  argTypes: { state: { control: 'select', options: ['occupied', 'passed', 'partial', 'ahead'] } },
  args: { ...generateMockData().props },
} satisfies Meta<typeof StationMarker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.storytype-station-marker')).toHaveTextContent('3');
  },
};

export const AllStates: Story = {
  render: () => ({
    components: { StationMarker },
    setup: () => ({ states: stationMarkerStatesMock }),
    template: `<div style="display: flex; gap: 12px">
      <StationMarker v-for="item in states" :key="item.state" v-bind="item" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const marks = [...canvasElement.querySelectorAll('.storytype-station-marker')].map(
      element => element.textContent
    );
    await expect(marks).toEqual(['✓', '◐', '3', '4']);
  },
};
