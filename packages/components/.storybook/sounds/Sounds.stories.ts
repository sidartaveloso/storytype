import type { Meta, StoryObj } from '@storybook/vue3';
import { SYNTHESIZED_SOUNDS } from '@storytype/sounds';
import { EARSHOT_CREDIT, EARSHOT_SOUNDS } from '@storytype/sounds-earshot';
import { expect, userEvent, within } from 'storybook/test';
import EarshotCatalogue from './EarshotCatalogue.vue';
import SoundCatalogue from './SoundCatalogue.vue';

/**
 * Sounds — the sounds `@storytype/sounds` synthesises in code, and the
 * earshot catalogue of `@storytype/sounds-earshot`, with the credits of who
 * made them.
 */
const meta: Meta<typeof SoundCatalogue> = {
  title: 'Sounds',
  component: SoundCatalogue,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SoundCatalogue>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The sounds synthesised in code, on a `SoundMap`: a row per sound, with what
 * it is, a button per group and "Play all in sequence".
 */
export const Catalogue: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const total = Object.keys(SYNTHESIZED_SOUNDS).length;
    expect(canvas.getAllByRole('button', { name: /^Play: / })).toHaveLength(total);
    expect(canvas.getByRole('button', { name: 'Play all in sequence' })).toBeInTheDocument();
    // Made in code: no one else's work to credit.
    expect(canvas.queryByRole('heading', { name: 'Credits' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Play: page-turn' }));
    await expect(canvas.getByText('Played: page-turn')).toBeInTheDocument();
  },
};

/**
 * earshot, whole: every sound by group and family, each with earshot's own
 * words, all at one level. Sounds created by Leon Lin in earshot (MIT); the
 * ones made from recordings also credit who recorded them (public domain).
 */
export const Earshot: Story = {
  name: 'earshot',
  render: () => ({ components: { EarshotCatalogue }, template: '<EarshotCatalogue />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The credit, by name, with its links.
    const credit = canvas.getByRole('complementary', { name: 'Credit' });
    expect(credit).toHaveTextContent(`Sounds created by ${EARSHOT_CREDIT.author} in earshot`);
    expect(within(credit).getByRole('link', { name: 'earshot' })).toHaveAttribute(
      'href',
      EARSHOT_CREDIT.url
    );
    // A button per group, with its count; Interface first.
    const groups = within(canvas.getByRole('group', { name: 'Group' })).getAllByRole('button');
    expect(groups).toHaveLength(11);
    const inInterface = EARSHOT_SOUNDS.filter(s => s.group === 'Interface').length;
    expect(canvas.getAllByRole('button', { name: /^Play: / })).toHaveLength(inInterface);
    // Another group, and the credits of its recordings.
    await userEvent.click(canvas.getByRole('button', { name: /^Drums/ }));
    const inDrums = EARSHOT_SOUNDS.filter(s => s.group === 'Drums').length;
    expect(canvas.getAllByRole('button', { name: /^Play: / })).toHaveLength(inDrums);
    const credits = canvas.getByRole('heading', { name: 'Credits' }).closest('section');
    expect(credits).toHaveTextContent(
      `Sounds created by ${EARSHOT_CREDIT.author} in earshot (MIT)`
    );
    expect(credits).toHaveTextContent('Karoryfer Samples');
    await userEvent.click(canvas.getByRole('button', { name: 'Play: kick/soft' }));
    await expect(canvas.getByText('Played: kick/soft')).toBeInTheDocument();
  },
};
