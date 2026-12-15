import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { QBtn, QIcon, Quasar } from 'quasar';
import { afterEach, describe, expect, it } from 'vitest';
import {
  createMemoryTourStorage,
  guidedTourPortugueseLabels,
  guidedTourSampleScript,
  guidedTourScreensScript,
  guidedTourStaleScript,
} from './GuidedTour.mock';
import type { GuidedTourExposed, GuidedTourProps } from './GuidedTour.types';
import GuidedTour from './GuidedTour.vue';
import { guidedTourStorageKey } from './guided-tour-memory';

const SAMPLE_SCREEN = `
  <header class="sample-header">Workspace</header>
  <input data-tour="search" aria-label="Search" />
  <h2>Documents</h2>
  <ul data-tour="documents"><li>Lease agreement</li></ul>
  <button type="button" data-tour="help-button" aria-expanded="false">Help</button>
`;

let wrappers: VueWrapper[] = [];

function drawScreen(html = SAMPLE_SCREEN) {
  const screen = document.createElement('div');
  screen.className = 'sample-screen';
  screen.innerHTML = html;
  document.body.appendChild(screen);
  const help = screen.querySelector<HTMLButtonElement>('[data-tour="help-button"]');
  help?.addEventListener('click', () => {
    const expanded = help.getAttribute('aria-expanded') === 'true';
    help.setAttribute('aria-expanded', String(!expanded));
    if (expanded) document.querySelector('[data-tour="help-menu"]')?.remove();
    else help.insertAdjacentHTML('afterend', '<ul data-tour="help-menu"><li>How to use</li></ul>');
  });
  return screen;
}

function mountTour(props: Partial<GuidedTourProps> = {}) {
  const wrapper = mount(GuidedTour, {
    props: {
      script: guidedTourSampleScript,
      storage: null,
      targetTimeout: 0,
      teleportTo: null,
      ...props,
    },
    attachTo: document.body,
    global: { plugins: [Quasar], components: { QBtn, QIcon } },
  });
  wrappers.push(wrapper);
  return wrapper;
}

async function settle() {
  for (let i = 0; i < 3; i++) {
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 0));
  }
}

const balloon = () => document.querySelector<HTMLElement>('.storytype-guided-tour__balloon');
const title = () => document.querySelector('.storytype-guided-tour__title')?.textContent;
const position = () => document.querySelector('.storytype-guided-tour__position')?.textContent;
const button = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.storytype-guided-tour button')].find(
    b => b.textContent?.trim() === name || b.getAttribute('aria-label') === name
  );
const press = (key: string) =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

afterEach(() => {
  for (const wrapper of wrappers) wrapper.unmount();
  wrappers = [];
  document.body.innerHTML = '';
});

describe('GuidedTour', () => {
  it('opens on its own on the first visit, on the first step', async () => {
    drawScreen();
    mountTour();
    await settle();
    expect(title()).toBe('Welcome to the workspace');
    expect(position()).toBe('1 of 4');
    expect(document.querySelectorAll('.storytype-guided-tour__text p')).toHaveLength(2);
  });

  it('puts the balloon in the middle, with nothing lit, when the step has no target', async () => {
    drawScreen();
    mountTour();
    await settle();
    expect(document.querySelector('.storytype-guided-tour__spotlight--none')).not.toBeNull();
  });

  it('moves the focus to the balloon, announces each step and names the dialog by its title', async () => {
    drawScreen();
    mountTour();
    await settle();
    expect(document.activeElement).toBe(balloon());
    expect(document.querySelector('[aria-live="polite"]')).not.toBeNull();
    const titleId = balloon()?.getAttribute('aria-labelledby') ?? '';
    expect(document.getElementById(titleId)?.textContent).toBe('Welcome to the workspace');
    expect(balloon()?.getAttribute('aria-modal')).toBe('true');
  });

  it('walks forward and back with the buttons, and lights the target of each step', async () => {
    drawScreen();
    mountTour();
    await settle();
    expect(button('Back')?.style.visibility).toBe('hidden');
    button('Next')?.click();
    await settle();
    expect(title()).toBe('Find a document');
    expect(document.querySelector('.storytype-guided-tour__spotlight--none')).toBeNull();
    button('Back')?.click();
    await settle();
    expect(title()).toBe('Welcome to the workspace');
  });

  it('walks with the arrows of the keyboard and closes with Esc', async () => {
    drawScreen();
    const wrapper = mountTour();
    await settle();
    press('ArrowRight');
    await settle();
    expect(title()).toBe('Find a document');
    press('ArrowLeft');
    await settle();
    expect(title()).toBe('Welcome to the workspace');
    press('Escape');
    await settle();
    expect(balloon()).toBeNull();
    expect(wrapper.emitted('finish')?.[0]).toEqual([
      { outcome: 'skipped', step: 0, startScreen: undefined },
    ]);
  });

  it('presses the button of a step before it, and closes what it opened when the tour ends', async () => {
    drawScreen();
    mountTour();
    await settle();
    for (let i = 0; i < 3; i++) {
      button('Next')?.click();
      await settle();
    }
    expect(title()).toBe('The tour is kept here');
    expect(document.querySelector('[data-tour="help-menu"]')).not.toBeNull();
    expect(button('Got it')).toBeDefined();
    button('Got it')?.click();
    await settle();
    expect(document.querySelector('[data-tour="help-menu"]')).toBeNull();
  });

  it('skips a step whose target is not on the screen', async () => {
    drawScreen();
    const wrapper = mountTour({ script: guidedTourStaleScript });
    await settle();
    expect(title()).toBe('Find a document');
    button('Next')?.click();
    await settle();
    expect(title()).toBe('Your documents');
    expect(position()).toBe('3 of 3');
    expect(wrapper.emitted('step')?.map(([index]) => index)).toEqual([0, 2]);
  });

  it('keeps in the browser that the tour was seen, and does not open on its own again', async () => {
    drawScreen();
    const storage = createMemoryTourStorage();
    const first = mountTour({ storage });
    await settle();
    button('Close the tour')?.click();
    await settle();
    expect(JSON.parse(storage.getItem(guidedTourStorageKey('sample-workspace')) ?? '{}')).toEqual({
      seen: true,
      outcome: 'skipped',
    });
    first.unmount();
    wrappers = [];
    mountTour({ storage });
    await settle();
    expect(balloon()).toBeNull();
  });

  it('finishes on the last step and reports it', async () => {
    drawScreen();
    const storage = createMemoryTourStorage();
    const wrapper = mountTour({ storage });
    await settle();
    const exposed = wrapper.vm as unknown as GuidedTourExposed;
    exposed.start(3);
    await settle();
    button('Got it')?.click();
    await settle();
    expect(wrapper.emitted('finish')?.at(-1)).toEqual([
      { outcome: 'completed', step: 3, startScreen: undefined },
    ]);
    expect(storage.getItem(guidedTourStorageKey('sample-workspace'))).toContain('completed');
  });

  it('can be seen again at any moment through v-model:open', async () => {
    drawScreen();
    const storage = createMemoryTourStorage();
    storage.setItem(guidedTourStorageKey('sample-workspace'), '{"seen":true}');
    const wrapper = mountTour({ storage });
    await settle();
    expect(balloon()).toBeNull();
    await wrapper.setProps({ open: true });
    await settle();
    expect(title()).toBe('Welcome to the workspace');
    button('Close the tour')?.click();
    await settle();
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('does not open on its own when autoStart is off, or away from its start screen', async () => {
    drawScreen();
    mountTour({ autoStart: false });
    await settle();
    expect(balloon()).toBeNull();
    mountTour({ script: guidedTourScreensScript, screen: 'settings' });
    await settle();
    expect(balloon()).toBeNull();
  });

  it('uses the labels and the position text it is given', async () => {
    drawScreen();
    mountTour({
      labels: guidedTourPortugueseLabels,
      formatPosition: (current, total) => `${current} de ${total}`,
    });
    await settle();
    expect(position()).toBe('1 de 4');
    expect(button('Próximo')).toBeDefined();
    expect(button('Fechar o tour')).toBeDefined();
  });

  describe('across screens', () => {
    const DOCUMENTS = '<h2>Documents</h2><ul data-tour="documents"><li>Lease</li></ul>';
    const SETTINGS = '<section data-tour="notifications">Notifications</section>';

    it('asks the app for the next screen and goes on there', async () => {
      const screen = drawScreen(DOCUMENTS);
      const wrapper = mountTour({ script: guidedTourScreensScript, screen: 'documents' });
      await settle();
      expect(title()).toBe('Your documents');
      expect(button('Continue')).toBeDefined();
      button('Continue')?.click();
      await settle();
      expect(wrapper.emitted('navigate')?.[0]).toEqual([{ screen: 'settings', step: 1 }]);
      expect(balloon()).toBeNull();
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true]);
      screen.innerHTML = SETTINGS;
      await wrapper.setProps({ screen: 'settings' });
      await settle();
      expect(title()).toBe('Notifications');
      expect(position()).toBe('2 of 3');
    });

    it('goes on in the tour of the next screen when each screen draws its own', async () => {
      const screen = drawScreen(DOCUMENTS);
      const documents = mountTour({ script: guidedTourScreensScript, screen: 'documents' });
      await settle();
      button('Continue')?.click();
      await settle();
      documents.unmount();
      wrappers = [];
      screen.innerHTML = SETTINGS;
      const settings = mountTour({ script: guidedTourScreensScript, screen: 'settings' });
      await settle();
      expect(title()).toBe('Notifications');
      button('Next')?.click();
      await settle();
      button('Finish')?.click();
      await settle();
      expect(settings.emitted('finish')?.[0]).toEqual([
        { outcome: 'completed', step: 2, startScreen: 'documents' },
      ]);
    });

    it('starts again from the first step of the screen it is on', async () => {
      drawScreen(SETTINGS);
      const wrapper = mountTour({
        script: guidedTourScreensScript,
        screen: 'settings',
        autoStart: false,
      });
      (wrapper.vm as unknown as GuidedTourExposed).start();
      await settle();
      expect(title()).toBe('Notifications');
    });
  });
});
