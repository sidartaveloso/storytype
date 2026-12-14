import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import Button from '../../atoms/button/Button.vue';
import SimpleTerm from '../../atoms/simple-term/SimpleTerm.vue';
import {
  contentReaderAreasMock,
  contentReaderAudioMock,
  contentReaderPortugueseMock,
  contentReaderSheetsMock,
  contentReaderStageMock,
  generateMockData,
  READER_SAMPLE_SECTIONS,
} from './ContentReader.mock';
import type { ContentReaderProps } from './ContentReader.types';
import ContentReader from './ContentReader.vue';

/**
 * ContentReader — one reading screen, several ways to show the content.
 *
 * Objective: documents, reports, agreements, episodes and stories are read the
 * same way: the items on the left, the content in the middle, and on the right
 * a guide that explains, in plain words, the item in focus. On top, the
 * switches of the reading (the navigation, the guide, plain words) and the
 * actions of the project. The `format` says how the middle is shown —
 * `scroll`, `sheets`, `audio` or `stage` — while the items, the guide and the
 * switches stay the same. The project brings the content, the explanations
 * and the actions; the reader brings the frame, the focus, the address and the
 * narrow screens.
 */
const meta: Meta<typeof ContentReader> = {
  title: '03 - Organisms/ContentReader',
  component: ContentReader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A reading frame without a domain. `format`: `scroll`, `sheets`, `audio` or `stage`. ' +
          'Independent states (`v-model`): `focused`, `navigationVisible`, `guideVisible`, ' +
          '`simpleReading` (every `SimpleTerm` inside follows it). `scrollMode` `areas` makes each ' +
          'column scroll on its own; `syncAddress` keeps the reading in the URL. Under 1181 px the ' +
          'navigation becomes a drawer; under 761 px the guide goes under the item or into a sheet.',
      },
    },
  },
  args: { ...generateMockData().props },
  // The stories show the wide screen; the Phone story shows the narrow one.
  globals: { viewport: { value: 'desktop', isRotated: false } },
} satisfies Meta<typeof ContentReader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sample agreement drawn by a "project": its text with marked terms, its explanations, its actions. */
const sample = (args: ContentReaderProps, extra = '') => ({
  components: { ContentReader, SimpleTerm, Button },
  setup() {
    const focused = ref<string | undefined>(args.focused);
    return { args, focused, sections: READER_SAMPLE_SECTIONS };
  },
  template: `
    <ContentReader v-bind="args" v-model:focused="focused" ${extra}>
      <template #header>
        <div style="display: flex; align-items: center; gap: 16px; padding: 14px 24px; background: #0b1530; color: #ffffff">
          <strong style="font-size: 18px">Studio Example</strong>
          <span>Website services agreement</span>
        </div>
      </template>
      <template #toolbar-start>
        <span>For <strong>Ana Lima</strong> · client</span>
      </template>
      <template #toolbar-end>
        <Button size="sm">Ask for changes</Button>
        <Button size="sm" variant="primary">Sign</Button>
      </template>
      <template #item="{ item, index }">
        <h2 style="margin: 0 0 10px; font-size: 20px; line-height: 1.3">{{ index + 1 }}. {{ item.title }}
          <small style="font-weight: 400; color: #4b5468"> · {{ item.subtitle }}</small></h2>
        <p style="margin: 0; font-size: 17px; line-height: 1.75">
          <template v-for="(part, i) in sections[item.id].text" :key="i">
            <SimpleTerm v-if="typeof part !== 'string'" :term="part.term" :simple="part.simple" /><template v-else>{{ part }}</template>
          </template>
        </p>
      </template>
      <template #guide="{ item }">
        <template v-if="item && sections[item.id]">
          <p style="margin: 0 0 14px">{{ sections[item.id].explanation }}</p>
          <p style="margin: 0 0 4px; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #4b5468">Why it is here</p>
          <p style="margin: 0">{{ sections[item.id].why }}</p>
        </template>
        <p v-else style="margin: 0">{{ item?.title }}</p>
      </template>
      <template #guide-footer>This explanation helps the reading. What counts is the text.</template>
      <template #sheet="{ index }">
        <template v-for="(item, i) in args.items.slice(index * 3, index * 3 + 3)" :key="item.id">
          <section :data-reader-item="item.id" style="margin: 0 0 28px">
            <h2 style="margin: 0 0 8px; font-size: 18px">{{ index * 3 + i + 1 }}. {{ item.subtitle }}</h2>
            <p style="margin: 0; font-size: 15px; line-height: 1.7">
              <template v-for="(part, j) in sections[item.id].text" :key="j">
                <SimpleTerm v-if="typeof part !== 'string'" :term="part.term" :simple="part.simple" /><template v-else>{{ part }}</template>
              </template>
            </p>
          </section>
        </template>
      </template>
      <template #cover>
        <h1 style="margin: 240px 0 12px; font-size: 34px">Website services agreement</h1>
        <p style="margin: 0; font-size: 16px; color: #4b5468">Studio Example and Ana Lima · version 2</p>
      </template>
    </ContentReader>`,
});

/** Scroll: the items one after the other. Plain words switch every marked term. */
export const Scroll: Story = {
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('The Contractor')[0]).toBeVisible();
    await userEvent.click(canvas.getByRole('switch', { name: 'Read in plain words' }));
    await expect(canvas.getAllByText('The studio')[0]).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /What stays between us/ }));
    await waitFor(() =>
      expect(canvas.getByRole('complementary', { name: 'Guide' })).toHaveTextContent(
        'private for five years'
      )
    );
  },
};

/**
 * Scrolling the text from the top to the end gives the focus to every item, in
 * order — the short ones at the end of the page too. The play function scrolls
 * a few pixels at a time and reads the item marked in the navigation.
 */
export const FocusFollowsTheScroll: Story = {
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const page =
      canvasElement.ownerDocument.scrollingElement ?? canvasElement.ownerDocument.documentElement;
    const frame = () =>
      new Promise(resolve => view.requestAnimationFrame(() => view.requestAnimationFrame(resolve)));
    const marked = () =>
      canvas
        .getAllByRole('button')
        .find(button => button.getAttribute('aria-current') === 'location')
        ?.closest('[data-reader-navigation-item]')
        ?.getAttribute('data-reader-navigation-item');
    view.scrollTo({ top: 0, behavior: 'instant' });
    await frame();
    const seen: string[] = [];
    const max = page.scrollHeight - view.innerHeight;
    for (let top = 0; top <= max + 4; top += 4) {
      view.scrollTo({ top: Math.min(top, max), behavior: 'instant' });
      await frame();
      const id = marked();
      if (id && seen.at(-1) !== id) seen.push(id);
    }
    await expect(seen).toEqual(['scope', 'payment', 'ownership', 'secrecy', 'ending']);
  },
};

/** Areas: the window stays still; the navigation, the text and the guide each scroll on their own. */
export const ScrollWithAreas: Story = {
  args: { ...contentReaderAreasMock, navigationSwitch: true },
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('switch', { name: 'Navigation' }));
    await expect(canvas.queryByRole('navigation', { name: 'Contents' })).toBeNull();
  },
};

/** Without the guide: the switch hides it and the text takes the room. */
export const GuideHidden: Story = {
  args: { guideVisible: false },
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('complementary')).toBeNull();
    await userEvent.click(canvas.getByRole('switch', { name: 'Guide' }));
    await expect(canvas.getByRole('complementary', { name: 'Guide' })).toBeVisible();
  },
};

/** Sheets: paper on the desk, numbered, with a cover; printed one sheet per page. */
export const Sheets: Story = {
  args: { ...contentReaderSheetsMock },
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Sheet 2 of 2')).toBeInTheDocument();
    await expect(
      canvas.getByRole('heading', { name: 'Website services agreement', level: 1 })
    ).toBeVisible();
  },
};

/** Audio: the episode and its transcript; the focus, the navigation and the guide follow the audio. */
export const Audio: Story = {
  args: contentReaderAudioMock(),
  render: args => ({
    components: { ContentReader },
    setup: () => ({ args, focused: ref<string | undefined>() }),
    template: `
      <ContentReader v-bind="args" v-model:focused="focused">
        <template #toolbar-start><strong>Episode 1 · Agreements in plain words</strong></template>
        <template #guide="{ item }"><p style="margin: 0">Listen to “{{ item?.title }}”, or read along.</p></template>
        <template #guide-footer>Synthetic voices. The written agreement is what counts.</template>
      </ContentReader>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Play from 0:14/ }));
    await waitFor(() =>
      expect(canvas.getByRole('complementary', { name: 'Guide' })).toHaveTextContent(
        'Rights, secrets and the end'
      )
    );
    await expect(
      canvas.getByRole('button', { name: /Rights, secrets and the end/ })
    ).toHaveAttribute('aria-current', 'location');
  },
};

/** Stage: the project draws the middle (here, a grid of frames) and moves the focus itself. */
export const Stage: Story = {
  args: { ...contentReaderStageMock },
  render: args => ({
    components: { ContentReader, Button },
    setup() {
      const focused = ref<string | undefined>('scope');
      const ids = args.items.map(item => item.id);
      const next = () => {
        const i = ids.indexOf(focused.value ?? '');
        focused.value = ids[(i + 1) % ids.length];
      };
      return { args, focused, next };
    },
    template: `
      <ContentReader v-bind="args" v-model:focused="focused">
        <template #toolbar-start><Button size="sm" variant="primary" @click="next">Next frame</Button></template>
        <template #stage="{ focused: current }">
          <ol style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none">
            <li v-for="item in args.items" :key="item.id" :data-reader-item="item.id"
              :style="{ aspectRatio: '4 / 3', display: 'grid', placeItems: 'center', padding: '12px', borderRadius: '12px',
                background: item.id === current ? '#dbe7ff' : '#f3f4f6', border: item.id === current ? '2px solid #2563eb' : '2px solid transparent' }">
              {{ item.title }}
            </li>
          </ol>
        </template>
        <template #guide="{ item }"><p style="margin: 0">{{ item?.subtitle }}</p></template>
      </ContentReader>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next frame' }));
    await expect(canvas.getByRole('complementary', { name: 'Guide' })).toHaveTextContent(
      'How and when you pay'
    );
  },
};

/** Only the text and the guide, in Brazilian Portuguese. */
export const WithoutNavigationInPortuguese: Story = {
  name: 'Without navigation (pt-BR)',
  args: { ...contentReaderPortugueseMock },
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(canvas.getByRole('switch', { name: 'Ler em linguagem simples' })).toBeVisible();
  },
};

/** On a phone: the navigation is a drawer (out of the tab order when closed) and the guide opens right under the item in focus. */
export const Phone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: args => sample(args),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('complementary', { name: 'Guide' })).toHaveLength(1);
    await expect(canvas.queryByRole('navigation', { name: 'Contents' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Contents' }));
    await waitFor(() => expect(canvas.getByRole('navigation', { name: 'Contents' })).toBeVisible());
    await userEvent.click(canvas.getByRole('button', { name: 'Close contents' }));
    await waitFor(() => expect(canvas.queryByRole('navigation', { name: 'Contents' })).toBeNull());
  },
};
