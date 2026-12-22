import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  generateMockData,
  useCaseReaderBarePropsMock,
  useCaseReaderCastMapMock,
  useCaseReaderDocumentMock,
  useCaseReaderPortugueseMock,
} from './UseCaseReader.mock';
import UseCaseReader from './UseCaseReader.vue';

/**
 * UseCaseReader — the use case view of a system, read in three columns.
 *
 * Objective: let each reader find what they came for. Who decides the order
 * of the work sees where the stories are; who continues it sees what to pick
 * up and in which task; who is not from the trade reads the stories in plain
 * words, as a document.
 */
const meta: Meta<typeof UseCaseReader> = {
  title: '04 - Templates/UseCaseReader',
  component: UseCaseReader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Built on `ContentReader`. Left: what the stories are picked by (who acts, the cast, the ' +
          'technologies, the tasks), one pick at a time, and the list of stories. Middle: the ' +
          'production line (`MapPanel`, `ScenarioSection`, and the `CastMap` when open) or the ' +
          '`StoryDocument`. Right: the `StoryGuide` of the story in focus. Every state is a ' +
          '`v-model` (`format`, `focused`, `facet`, `printMode`, `simpleReading`, `castMapOpen`).',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof UseCaseReader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Agora Diner');
    await expect(canvas.getByRole('heading', { name: 'Where it is' })).toBeVisible();
  },
};

export const PickByTechnology: Story = {
  parameters: {
    a11y: {
      config: {
        rules: [
          /*
           * The chips out of the pick step back on purpose (`StoryChip`
           * dimmed): their text stays in the title and for screen readers.
           */
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /SMTP/ }));
    await expect(canvas.getByRole('button', { name: /SMTP/, pressed: true })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Show all' })).toBeVisible();
  },
};

export const AsADocument: Story = {
  args: { ...useCaseReaderDocumentMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('REGISTERED DOCUMENT')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Black and white' }));
    await waitFor(() =>
      expect(canvasElement.querySelector('.storytype-story-document')).toHaveAttribute(
        'data-print-mode',
        'bw'
      )
    );
  },
};

export const SwitchToTheDocument: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Document' }));
    await expect(canvas.getByRole('heading', { name: 'Definitions' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /HU-AD-05/ }));
    await waitFor(() =>
      expect(canvasElement.querySelector('.storytype-story-guide')).toHaveAttribute(
        'data-story',
        'HU-AD-05'
      )
    );
  },
};

export const CastMapOpen: Story = {
  parameters: {
    a11y: {
      config: {
        rules: [
          /*
           * The chips out of the pick step back on purpose (`StoryChip`
           * dimmed): their text stays in the title and for screen readers.
           */
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
  args: { ...useCaseReaderCastMapMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { name: 'Cast map' })).toBeVisible();
  },
};

export const DataFromBeforeTheReader: Story = {
  args: { ...useCaseReaderBarePropsMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-cast-map-switch]')).toBeNull();
  },
};

export const InPortuguese: Story = {
  args: { ...useCaseReaderPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Linha de produção' })
    ).toBeVisible();
  },
};
