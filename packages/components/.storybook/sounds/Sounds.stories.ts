import type { Meta, StoryObj } from '@storybook/vue3';
import { EARSHOT_CREDIT, EARSHOT_SOUNDS, SYNTHESIZED_SOUNDS } from '@storytype/sounds';
import { expect, userEvent, within } from 'storybook/test';
import SoundCatalogue from './SoundCatalogue.vue';

/**
 * Sounds — the catalogue of `@storytype/sounds`: the sounds synthesised in
 * code and the earshot clips, with the credit to the person who made them.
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
 * The whole catalogue on a `SoundMap`: a row per sound, a button per group and
 * "Play all in sequence". The earshot clips carry the credit: sounds created
 * by Leon Lin in earshot (MIT).
 */
export const Catalogue: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // One play button per sound of the catalogue.
    const total = Object.keys(SYNTHESIZED_SOUNDS).length + EARSHOT_SOUNDS.length;
    expect(canvas.getAllByRole('button', { name: /^Play: / })).toHaveLength(total);
    expect(canvas.getByRole('button', { name: 'Play all in sequence' })).toBeInTheDocument();
    // The credit, by name, with its links: at the top and in the credits.
    const credit = canvas.getByRole('complementary', { name: 'Credit' });
    expect(credit).toHaveTextContent(`Sounds created by ${EARSHOT_CREDIT.author} in earshot`);
    expect(within(credit).getByRole('link', { name: 'earshot' })).toHaveAttribute(
      'href',
      EARSHOT_CREDIT.url
    );
    const credits = canvas.getByRole('heading', { name: 'Credits' }).closest('section');
    expect(credits).toHaveTextContent(
      `Sounds created by ${EARSHOT_CREDIT.author} in earshot (MIT)`
    );
    // A synthesised sound and an earshot clip both play.
    await userEvent.click(canvas.getByRole('button', { name: 'Play: page-turn' }));
    await expect(canvas.getByText('Played: page-turn')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Play: swipe/paper' }));
    await expect(canvas.getByText('Played: swipe/paper')).toBeInTheDocument();
  },
};
