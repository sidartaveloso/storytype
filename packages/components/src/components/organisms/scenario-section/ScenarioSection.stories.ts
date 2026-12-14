import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  generateMockData,
  scenarioSectionEmptyMock,
  scenarioSectionFilteredMock,
  scenarioSectionPantryMock,
} from './ScenarioSection.mock';
import ScenarioSection from './ScenarioSection.vue';

/**
 * ScenarioSection — a scenario of the use case view, with its use cases.
 *
 * Objective: group the use cases that exist for the same reason, under the
 * names of the stations, and keep the ones the filter asks for.
 */
const meta: Meta<typeof ScenarioSection> = {
  title: '03 - Organisms/ScenarioSection',
  component: ScenarioSection,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A `section` with the id of the scenario. The names of the stations stick over the rails while ' +
          'the section scrolls (hidden under 860px). Use cases out of `filter` are hidden, not removed; when ' +
          'none is left, a note says so. `openUseCases` and `toggle` let the page unfold a use case (when a ' +
          'link leads to one of its stories). Every card event comes out with the use case; `card(id)` gives ' +
          'a card, for `markerCenters()` and `element()`.',
      },
    },
  },
  args: { ...generateMockData().props, onChipEnter: fn(), onToggle: fn() },
} satisfies Meta<typeof ScenarioSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Lunch at the counter' })
    ).toBeVisible();
    await expect(canvas.getAllByRole('article')).toHaveLength(3);
    await userEvent.hover(canvas.getByRole('link', { name: 'AD-04 Put the lunch on the tab' }));
    await expect(args.onChipEnter).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'HU-AD-04' }),
      expect.anything(),
      expect.objectContaining({ id: 'tab' })
    );
    await userEvent.click(canvas.getByText('2 stories'));
    await expect(args.onToggle).toHaveBeenCalledWith('day', true);
  },
};

export const NoPriority: Story = { args: { ...scenarioSectionPantryMock } };

export const FilteredByBadge: Story = {
  args: { ...scenarioSectionFilteredMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { name: 'The tab' })).toBeVisible();
    await expect(within(canvasElement).queryByRole('heading', { name: 'The orders' })).toBeNull();
  },
};

export const NothingFits: Story = {
  args: { ...scenarioSectionEmptyMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('No use case of this scenario fits the chosen filter.')
    ).toBeVisible();
  },
};

/** The page decides which use cases are unfolded: the button opens the tab. */
export const OpenedByThePage: Story = {
  render: args => ({
    components: { ScenarioSection },
    setup: () => {
      const open = ref<string[]>([]);
      const toggle = (id: string, value: boolean) => {
        open.value = value ? [...open.value, id] : open.value.filter(item => item !== id);
      };
      return { args, open, toggle };
    },
    template: `<div>
      <button type="button" @click="toggle('tab', true)">Open the tab</button>
      <ScenarioSection v-bind="args" :open-use-cases="open" @toggle="toggle" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('#HU-AD-05')).not.toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Open the tab' }));
    await expect(canvasElement.querySelector('#HU-AD-05')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR, noPriority: 'Ainda fora da ordem de prioridade.' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('Prioridade 1')).toHaveLength(2);
  },
};
