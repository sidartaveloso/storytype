import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import { responsiveOf } from '../../../../.storybook/responsive';
import { CONNECTION_STATUSES } from '../../molecules/connection-status/ConnectionStatus.types';
import {
  EXAMPLE_LOGO_URL,
  generateMockData,
  trayBoardAlertingMock,
  trayBoardCustomColors,
  trayBoardErrorMock,
  trayBoardForbiddenMock,
  trayBoardLoadingMock,
  trayBoardLogoMock,
  trayBoardLongLabelsMock,
  trayBoardManyCountersMock,
  trayBoardMutedMock,
  trayBoardPortugueseMock,
  trayBoardSingleCounterMock,
} from './TrayBoardScreen.mock';
import TrayBoardScreen from './TrayBoardScreen.vue';

/**
 * TrayBoardScreen — the whole screen of a tray app.
 *
 * Objective: what a tray window shows: the `CounterPanel`, the alarm, and the
 * sound and settings buttons, which stay on screen in every state. While
 * alerting and not muted, the alarm plays (in a browser, after the first click
 * on the page). The `width` event gives the width drawn, for the tray window to
 * follow.
 */
const meta: Meta<typeof TrayBoardScreen> = {
  title: '04 - Templates/TrayBoardScreen',
  component: TrayBoardScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Tray app screen: the counter panel, the alarm, and the sound and settings ' +
          'buttons, in every state. Emits `width` with the width drawn. Every visible text ' +
          'comes from the props (`labels` and `panelLabels`), with English defaults.',
      },
    },
  },
  argTypes: {
    status: { control: 'select', options: [...CONNECTION_STATUSES] },
    alerting: { control: 'boolean' },
    muted: { control: 'boolean' },
    loading: { control: 'boolean' },
    error: { control: 'text' },
  },
  args: {
    ...generateMockData().props,
  },
  decorators: [
    () => ({ template: '<div style="padding:32px;background:#1f2933"><story /></div>' }),
  ],
} satisfies Meta<typeof TrayBoardScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Alerting, with sound: click the sound button to mute it. */
export const Alerting: Story = {
  args: { ...trayBoardAlertingMock },
  render: args => ({
    components: { TrayBoardScreen },
    setup: () => {
      const muted = ref(args.muted ?? false);
      return { args, muted };
    },
    template: '<TrayBoardScreen v-bind="args" :muted="muted" @toggle-mute="muted = !muted" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Mute' }));
    const unmute = canvas.getByRole('button', { name: 'Unmute' });
    expect(unmute.getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(unmute);
    expect(canvas.getByRole('button', { name: 'Mute' })).toBeDefined();
  },
};

export const Muted: Story = { args: { ...trayBoardMutedMock } };

export const Loading: Story = { args: { ...trayBoardLoadingMock } };

export const ErrorState: Story = {
  name: 'Error',
  args: { ...trayBoardErrorMock },
};

export const NoPermission: Story = {
  name: 'No permission',
  args: { ...trayBoardForbiddenMock },
};

/** Every visible text comes from the props: here, in Brazilian Portuguese. */
export const CustomLabels: Story = {
  name: 'Custom labels (pt-BR)',
  args: { ...trayBoardPortugueseMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('button', { name: 'Ativar som' })).toBeDefined();
    expect(canvas.getByRole('button', { name: 'Configurações' })).toBeDefined();
  },
};

/** With a logo (`logoUrl`), left of the title. If the image fails to load, it is hidden. */
export const WithLogo: Story = {
  name: 'With logo',
  args: { ...trayBoardLogoMock },
  play: async ({ canvasElement }) => {
    const logo = canvasElement.querySelector('.storytype-counter-panel__logo') as HTMLImageElement;
    expect(logo.getAttribute('src')).toBe(EXAMPLE_LOGO_URL);
    await waitFor(() => expect(logo.naturalWidth).toBeGreaterThan(0));
  },
};

/**
 * Custom colors — set as CSS custom properties on any ancestor (here, the
 * wrapper). Muted, so the story stays quiet.
 */
export const CustomColors: Story = {
  name: 'Custom colors',
  args: { ...trayBoardMutedMock },
  render: args => ({
    components: { TrayBoardScreen },
    setup: () => ({ args, colors: trayBoardCustomColors }),
    template: '<div :style="colors"><TrayBoardScreen v-bind="args" /></div>',
  }),
  play: async ({ canvasElement }) => {
    const color = (selector: string, property: 'color' | 'backgroundColor') =>
      getComputedStyle(canvasElement.querySelector(selector) as Element)[property];
    expect(color('.storytype-counter-panel', 'backgroundColor')).toBe('rgb(30, 27, 75)');
    expect(color('.storytype-counter-panel__title', 'color')).toBe('rgb(224, 231, 255)');
    expect(
      color('.storytype-counter-panel__counter--alert .storytype-counter-panel__digit', 'color')
    ).toBe('rgb(253, 164, 175)');
    expect(color('.storytype-connection-status__indicator', 'backgroundColor')).toBe(
      'rgb(251, 113, 133)'
    );
  },
};

/* ─── Responsiveness ─────────────────────────────────────────────────────── */

/**
 * Renders the screen inside a container of the given width, narrower than the
 * screen, drawn with a dashed outline so the overflow shows.
 */
const inContainer =
  (width: number): Story['render'] =>
  args => ({
    components: { TrayBoardScreen },
    setup: () => ({ args, width }),
    template: `
      <div>
        <div :style="{ width: width + 'px', outline: '1px dashed rgba(255, 255, 255, 0.5)' }">
          <TrayBoardScreen v-bind="args" />
        </div>
        <p style="margin:8px 0 0;color:#fff;font:12px system-ui">Container: {{ width }}px</p>
      </div>
    `,
  });

/** How many lines a text takes. */
function lineCount(element: Element): number {
  const range = document.createRange();
  range.selectNodeContents(element);
  return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
}

/**
 * The screen keeps its natural width: the title and every label on one line,
 * and every number at the same height. Returns the screen's width.
 */
function expectOneLineAndAligned(canvasElement: HTMLElement): number {
  const query = (selector: string) => [...canvasElement.querySelectorAll(selector)];
  for (const text of query(
    '.storytype-counter-panel__title, .storytype-counter-panel__counter-label'
  )) {
    expect(lineCount(text), text.textContent ?? '').toBe(1);
  }
  const tops = query('.storytype-counter-panel__counter-value').map(value =>
    Math.round(value.getBoundingClientRect().top)
  );
  expect(new Set(tops).size).toBe(1);
  const screen = canvasElement.querySelector('.storytype-tray-board-screen') as HTMLElement;
  return screen.getBoundingClientRect().width;
}

/**
 * Narrow container — less room than the screen needs. The screen does not
 * squeeze its counters: it keeps its width (and reports it through `width`),
 * so a tray window grows to fit instead of wrapping the labels.
 */
export const NarrowContainer: Story = {
  name: 'Responsive: narrow container',
  render: inContainer(320),
  play: async ({ canvasElement }) => {
    expect(expectOneLineAndAligned(canvasElement)).toBeGreaterThan(320);
  },
};

/** Long title and labels: each counter grows to fit its label, on one line. */
export const LongLabels: Story = {
  name: 'Responsive: long labels',
  args: { ...trayBoardLongLabelsMock },
  render: inContainer(320),
  play: async ({ canvasElement }) => {
    expectOneLineAndAligned(canvasElement);
  },
};

/** One counter: the screen shrinks to fit it. */
export const SingleCounter: Story = {
  name: 'Responsive: single counter',
  args: { ...trayBoardSingleCounterMock },
  play: async ({ canvasElement }) => {
    expect(expectOneLineAndAligned(canvasElement)).toBeLessThan(400);
  },
};

/** Many counters, one of them with four digits: the screen grows to fit them. */
export const ManyCounters: Story = {
  name: 'Responsive: many counters',
  args: { ...trayBoardManyCountersMock },
  render: inContainer(480),
  play: async ({ canvasElement }) => {
    expectOneLineAndAligned(canvasElement);
  },
};

/**
 * Width — the screen reports the width it draws, rounded up.
 */
export const Width: Story = {
  render: args => ({
    components: { TrayBoardScreen },
    setup: () => {
      const width = ref(0);
      return { args, width };
    },
    template: `
      <div>
        <TrayBoardScreen v-bind="args" @width="width = $event" />
        <p data-testid="width" style="color:#fff;font:12px system-ui">{{ width }}px</p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const screen = canvasElement.querySelector('.storytype-tray-board-screen') as HTMLElement;
    await waitFor(() =>
      expect(canvas.getByTestId('width').textContent).toBe(
        `${Math.ceil(screen.getBoundingClientRect().width)}px`
      )
    );
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements.
 */
export const Styles: Story = {
  args: { ...trayBoardMutedMock },
  play: async ({ canvasElement }) => {
    const sound = canvasElement.querySelector('.storytype-tray-board-screen__sound');
    expect(getComputedStyle(sound as Element).width).toBe('54px');
    expect(getComputedStyle(sound as Element).color).toBe('rgb(248, 113, 113)');
    const panel = canvasElement.querySelector('.storytype-counter-panel');
    expect(getComputedStyle(panel as Element).borderTopWidth).toBe('0px');
  },
};

/**
 * Responsive — the component at a phone, a tablet and a desktop width, one
 * under the other (§9.6 of the standard).
 */
export const Responsive: Story = { ...responsiveOf(TrayBoardScreen) };
