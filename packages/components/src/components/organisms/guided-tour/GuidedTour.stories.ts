import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { onMounted, ref } from 'vue';
import { findMissingTourTargets } from './find-missing-tour-targets';
import {
  formatTourPositionInPortuguese,
  generateMockData,
  guidedTourPortugueseLabels,
  guidedTourPortugueseScript,
  guidedTourScreensScript,
  guidedTourStaleScript,
} from './GuidedTour.mock';
import type { GuidedTourProps } from './GuidedTour.types';
import GuidedTour from './GuidedTour.vue';

/**
 * GuidedTour — a tour that lights up one area of the screen at a time.
 *
 * Objective: show a person, on the screen itself, what each area is for, in
 * the words of a script written for their kind of work. It serves as the
 * training and as a documentation that cannot go stale unnoticed:
 * `findMissingTourTargets`, in the app's tests, fails when a screen changes
 * and leaves a step behind.
 *
 * The stories draw a sample workspace and a button that starts the tour, so
 * the docs page does not open every tour at once; the one that opens on its
 * own stays out of the docs page.
 */

const SAMPLE_WORKSPACE = `
  <div class="sample-workspace" style="max-width: 720px; padding: 16px; font-family: system-ui, sans-serif; color: #1b2f39">
    <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 24px">
      <strong style="font-size: 18px; margin-right: auto">Workspace</strong>
      <q-btn data-tour="help-button" flat no-caps icon="help_outline" label="Help">
        <q-menu no-focus>
          <div data-tour="help-menu" role="none" style="min-width: 180px; padding: 4px 0">
            <button type="button" role="menuitem" :style="menuItem" @click="tourOpen = true">How to use</button>
            <button type="button" role="menuitem" :style="menuItem">Contact us</button>
          </div>
        </q-menu>
      </q-btn>
      <q-btn color="primary" no-caps label="Start the tour" @click="tourOpen = true" />
    </div>
    <label style="display: block; margin-bottom: 24px">
      <span style="display: block; margin-bottom: 4px">Search</span>
      <input data-tour="search" type="search" style="width: 100%; padding: 8px; font: inherit" />
    </label>
    <h2 style="font-size: 20px; line-height: 1.3; margin: 0 0 4px">Documents</h2>
    <p style="margin: 0 0 12px">The most recent first.</p>
    <ul data-tour="documents" style="margin: 0; padding-left: 20px">
      <li>Lease agreement</li>
      <li>Service contract</li>
      <li>Board minutes</li>
    </ul>
  </div>`;

/** The items of the sample help menu, drawn as menu items for the `menu` role of `q-menu`. */
const menuItem = {
  display: 'block',
  width: '100%',
  padding: '10px 16px',
  border: '0',
  background: 'none',
  color: '#1b2f39',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
};

const renderWorkspace = (args: GuidedTourProps) => ({
  components: { GuidedTour },
  setup() {
    const tourOpen = ref(false);
    return { args, tourOpen, menuItem };
  },
  template: `
    <div>
      ${SAMPLE_WORKSPACE}
      <GuidedTour v-bind="args" v-model:open="tourOpen" />
    </div>`,
});

const startTheTour = () => userEvent.click(screen.getByRole('button', { name: 'Start the tour' }));
const balloonTitle = (name: string) => screen.findByRole('heading', { name }, { timeout: 3000 });

const meta: Meta<typeof GuidedTour> = {
  title: '03 - Organisms/GuidedTour',
  component: GuidedTour,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Lights up one area at a time, with a balloon: the title, one or more paragraphs, ' +
          'the position, back, next and close. The script (`script`) comes from the app, one per ' +
          'kind of person; the labels (`labels`, `formatPosition`) can be replaced. A step without ' +
          'a target shows the balloon in the middle; one whose target is not on the screen is ' +
          'skipped; `open` presses a button before the step. Esc closes, the arrows walk. Opens ' +
          'on its own on the first visit, and the browser keeps that it was seen (`storage`); ' +
          '`v-model:open` or `start()` shows it again. A step of another `screen` emits ' +
          '`navigate`, and the tour goes on there. Emits `step`, `navigate` and `finish`.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    autoStart: false,
    onStep: fn(),
    onNavigate: fn(),
    onFinish: fn(),
  },
  render: args => renderWorkspace(args as GuidedTourProps),
} satisfies Meta<typeof GuidedTour>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Walks the tour with the buttons and the keyboard, and closes it with Esc. */
export const Default: Story = {
  play: async ({ args }) => {
    await startTheTour();
    await balloonTitle('Welcome to the workspace');
    await expect(screen.getByText('1 of 4')).toBeVisible();
    await expect(document.activeElement).toHaveClass('storytype-guided-tour__balloon');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await balloonTitle('Find a document');
    await userEvent.keyboard('{ArrowRight}');
    await balloonTitle('Your documents');
    await userEvent.keyboard('{ArrowLeft}');
    await balloonTitle('Find a document');
    await expect(args.onStep).toHaveBeenCalledTimes(4);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onFinish).toHaveBeenCalledWith({
      outcome: 'skipped',
      step: 1,
      startScreen: undefined,
    });
  },
};

/** The first visit: the tour opens on its own. Out of the docs page, which shows every story at once. */
export const OpensOnItsOwn: Story = {
  tags: ['!autodocs'],
  args: { autoStart: true },
  play: async () => {
    await balloonTitle('Welcome to the workspace');
  },
};

/**
 * A step that presses a button first: the help menu opens, and the lit area
 * takes the button and the menu together.
 */
export const PressingAButtonFirst: Story = {
  play: async ({ args }) => {
    await startTheTour();
    await balloonTitle('Welcome to the workspace');
    for (let i = 0; i < 3; i++) await userEvent.keyboard('{ArrowRight}');
    await balloonTitle('The tour is kept here');
    await waitFor(() => expect(document.querySelector('[data-tour="help-menu"]')).not.toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onFinish).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'completed', step: 3 })
    );
  },
};

/** The script points at an area the screen no longer has: that step is skipped. */
export const SkipsAStaleStep: Story = {
  args: { script: guidedTourStaleScript },
  play: async () => {
    await startTheTour();
    await balloonTitle('Find a document');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await balloonTitle('Your documents');
    await expect(screen.getByText('3 of 3')).toBeVisible();
  },
};

/**
 * The living documentation: what `findMissingTourTargets` reports for the
 * stale script on this screen. In the app, the same call goes into a test.
 */
export const StaleStepsReport: Story = {
  render: args => ({
    components: { GuidedTour },
    setup() {
      const tourOpen = ref(false);
      const missing = ref<ReturnType<typeof findMissingTourTargets>>([]);
      onMounted(() => {
        missing.value = findMissingTourTargets(guidedTourStaleScript);
      });
      return { args, tourOpen, missing, menuItem };
    },
    template: `
      <div>
        ${SAMPLE_WORKSPACE}
        <section aria-label="Stale steps" style="margin: 0 16px; padding: 12px 16px; border: 1px solid #e3e6ef; border-radius: 8px; font-family: system-ui, sans-serif">
          <strong>Stale steps of the script sample-stale</strong>
          <ul data-testid="stale-steps" style="margin: 8px 0 0; padding-left: 20px">
            <li v-for="m in missing" :key="m.index">Step {{ m.index + 1 }}, "{{ m.title }}": {{ m.kind }} {{ m.selector }} not found</li>
          </ul>
        </section>
      </div>`,
  }),
  play: async () => {
    await waitFor(() =>
      expect(screen.getByTestId('stale-steps')).toHaveTextContent(
        'Step 2, "Filter the list": target [data-tour="filters"] not found'
      )
    );
  },
};

/**
 * Across screens: the tour asks the app for the settings screen (`navigate`),
 * the app shows it, and the tour goes on there.
 */
export const AcrossScreens: Story = {
  args: { script: guidedTourScreensScript },
  render: args => ({
    components: { GuidedTour },
    setup() {
      const tourOpen = ref(false);
      const current = ref('documents');
      return { args, tourOpen, current };
    },
    template: `
      <div style="max-width: 720px; padding: 16px; font-family: system-ui, sans-serif; color: #1b2f39">
        <nav aria-label="Screens" style="display: flex; gap: 8px; margin-bottom: 16px">
          <q-btn flat no-caps label="Documents" @click="current = 'documents'" />
          <q-btn flat no-caps label="Settings" @click="current = 'settings'" />
          <q-btn color="primary" no-caps label="Start the tour" @click="tourOpen = true" />
        </nav>
        <div v-if="current === 'documents'">
          <h2 style="font-size: 20px; margin: 0 0 12px">Documents</h2>
          <ul data-tour="documents"><li>Lease agreement</li><li>Service contract</li></ul>
        </div>
        <div v-else>
          <h2 style="font-size: 20px; margin: 0 0 12px">Settings</h2>
          <section data-tour="notifications" style="padding: 12px; border: 1px solid #e3e6ef; border-radius: 8px">
            <q-toggle label="Send me an e-mail when a document is signed" :model-value="true" />
          </section>
        </div>
        <GuidedTour v-bind="args" v-model:open="tourOpen" :screen="current" @navigate="current = $event.screen" />
      </div>`,
  }),
  play: async ({ args }) => {
    await startTheTour();
    await balloonTitle('Your documents');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await balloonTitle('Notifications');
    await expect(args.onNavigate).toHaveBeenCalledWith({ screen: 'settings', step: 1 });
    await expect(screen.getByText('2 of 3')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await balloonTitle('That is all');
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    await expect(args.onFinish).toHaveBeenCalledWith({
      outcome: 'completed',
      step: 2,
      startScreen: 'documents',
    });
  },
};

/** The script and the labels in Brazilian Portuguese, as the app gives them. */
export const InPortuguese: Story = {
  name: 'In Portuguese (pt-BR)',
  args: {
    script: guidedTourPortugueseScript,
    labels: guidedTourPortugueseLabels,
    formatPosition: formatTourPositionInPortuguese,
  },
  play: async () => {
    await startTheTour();
    await balloonTitle('Boas-vindas ao espaço de trabalho');
    await expect(screen.getByText('1 de 3')).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Fechar o tour' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Próximo' }));
    await balloonTitle('Encontre um documento');
    await expect(screen.getByRole('button', { name: 'Voltar' })).toBeVisible();
  },
};

/**
 * On a phone: the balloon takes the width of the screen less the margins and
 * stays inside it, and the next button takes the rest of its row.
 */
export const OnAPhone: Story = {
  parameters: { viewport: { defaultViewport: 'mobile' } },
  play: async () => {
    await startTheTour();
    await balloonTitle('Welcome to the workspace');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await balloonTitle('Find a document');
    const balloon = document.querySelector('.storytype-guided-tour__balloon') as HTMLElement;
    await waitFor(() => {
      const box = balloon.getBoundingClientRect();
      expect(box.left).toBeGreaterThanOrEqual(16);
      expect(box.right).toBeLessThanOrEqual(window.innerWidth - 16);
      expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    });
  },
};

/** The nested rules of the `<style>` reach the elements of the balloon. */
export const Styles: Story = {
  play: async () => {
    await startTheTour();
    const title = await balloonTitle('Welcome to the workspace');
    await expect(getComputedStyle(title).fontSize).toBe('19px');
    const spotlight = document.querySelector('.storytype-guided-tour__spotlight') as Element;
    await expect(getComputedStyle(spotlight).position).toBe('fixed');
  },
};
