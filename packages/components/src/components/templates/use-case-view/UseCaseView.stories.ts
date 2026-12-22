import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  generateMockData,
  useCaseViewBranchedPropsMock,
  useCaseViewPortugueseMock,
} from './UseCaseView.mock';
import UseCaseView from './UseCaseView.vue';

/**
 * UseCaseView — the use case view of a system, mounted from one JSON.
 *
 * Objective: show where each story of a system stands on the production
 * line, what to prioritise, who the cast is and the evidence of each
 * station. The page passes `data` (a `UseCaseViewData`, usually read from a
 * file) and the labels of its language.
 */
const meta: Meta<typeof UseCaseView> = {
  title: '04 - Templates/UseCaseView',
  component: UseCaseView,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The map panel, the priority order, the cast and a section per scenario. Ties the ' +
          'filter, the card over a chip, the cast that lights up its stories, the evidence trail ' +
          'over a story and the enlarged capture. Delays are props (`switchDelay`, ' +
          '`trailHideDelay`, `cardHideDelay`).',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof UseCaseView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Agora Diner');
    await expect(canvas.getByRole('heading', { name: 'Lunch at the counter' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: 'Cast' })).toBeVisible();
  },
};

export const FilterByStation: Story = {
  play: async ({ canvasElement }) => {
    const station = canvasElement.querySelector('[data-station="3"]') as Element;
    await userEvent.click(station);
    await waitFor(() => expect(canvasElement.querySelector('#lunch-orders')).not.toBeVisible());
    await expect(canvasElement.querySelector('#lunch-tab')).toBeVisible();
  },
};

export const CardOverAChip: Story = {
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole('link', { name: /AD-03/ });
    // Scrolling closes the card, as on the page: bring the chip in first.
    chip.scrollIntoView({ block: 'center' });
    await new Promise(resolve => setTimeout(resolve, 100));
    await userEvent.hover(chip);
    const card = await within(document.body).findByRole('tooltip');
    await waitFor(() => expect(card).toBeVisible());
    await expect(card).toHaveTextContent('Cancel a served order');
    await expect(chip).toHaveAttribute('aria-describedby', card.id);
  },
};

export const InPortuguese: Story = {
  args: { ...useCaseViewPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', { name: 'Ordem de prioridade' })
    ).toBeVisible();
  },
};

export const BranchesBySurface: Story = {
  args: { ...useCaseViewBranchedPropsMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Stories by surface' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /^MCP:/ }));
    await waitFor(() => expect(canvasElement.querySelector('#lunch-day')).not.toBeVisible());
    await expect(canvasElement.querySelector('#lunch-orders')).toBeVisible();
  },
};
