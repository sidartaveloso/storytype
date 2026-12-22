import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  generateMockData,
  storyDocumentDraftMock,
  storyDocumentLitMock,
  storyDocumentMonochromeMock,
  storyDocumentPtBrMock,
} from './StoryDocument.mock';
import StoryDocument from './StoryDocument.vue';

/**
 * StoryDocument — the stories of a system as one document, in sheets.
 *
 * Objective: let the stories be read as a whole text, with what each one
 * names marked, and go to paper as a registered, checkable document.
 */
const meta: Meta<typeof StoryDocument> = {
  title: '03 - Organisms/StoryDocument',
  component: StoryDocument,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The cover, the definitions, a chapter per scenario and, with `data.document.record`, ' +
          'the validation sheet. Each story is a clause that asks for the focus (`focus`). ' +
          '`litStories` dims the others, `simpleReading` reads the plain words, `printMode` takes ' +
          'the colours away. The `chapter-after` slot is where a project puts its editor.',
      },
    },
  },
  args: { ...generateMockData().props, onFocus: fn() },
} satisfies Meta<typeof StoryDocument>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Definitions' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /HU-AD-03/ }));
    await expect(args.onFocus).toHaveBeenCalledWith('HU-AD-03');
  },
};

export const BlackAndWhite: Story = {
  args: { ...storyDocumentMonochromeMock },
  play: async ({ canvasElement }) => {
    const sheet = canvasElement.querySelector('[data-sheet="cover"]') as Element;
    await expect(getComputedStyle(sheet).filter).toContain('grayscale');
  },
};

export const Draft: Story = {
  args: { ...storyDocumentDraftMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-sheet="authenticity"]')).toBeNull();
  },
};

export const LitInPlainWords: Story = {
  args: { ...storyDocumentLitMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('The customer eats now and pays at the end of the month.')
    ).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...storyDocumentPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { name: 'Definições' })).toBeVisible();
  },
};
