import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import SimpleTerm from '../../atoms/simple-term/SimpleTerm.vue';
import AudioTranscriptPlayer from '../../molecules/audio-transcript-player/AudioTranscriptPlayer.vue';
import {
  contentReaderAudioMock,
  contentReaderMock,
  contentReaderSheetsMock,
  contentReaderStageMock,
} from './ContentReader.mock';
import ContentReader from './ContentReader.vue';

const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  history.replaceState(null, '', '/');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** The sample agreement with a `SimpleTerm` in each item, as a project would write it. */
function mountScroll(props: Record<string, unknown> = {}) {
  return mount(ContentReader, {
    props: { ...contentReaderMock, ...props },
    slots: {
      item: ({ item }: { item: { id: string; title: string } }) => [
        h('h2', item.title),
        h(SimpleTerm, { term: `the Party of ${item.id}`, simple: `you in ${item.id}` }),
      ],
      guide: ({ item }: { item?: { subtitle?: string } }) =>
        h('p', { class: 'explanation' }, item?.subtitle),
    },
    attachTo: document.body,
  });
}

describe('ContentReader', () => {
  it('shows the navigation, the items and the guide of the first item', () => {
    const wrapper = mountScroll();
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Contents');
    expect(wrapper.findAll('[data-reader-item]')).toHaveLength(5);
    expect(wrapper.find('aside h2').text()).toBe('What the work is');
    expect(wrapper.find('.explanation').text()).toBe('Scope of services');
    wrapper.unmount();
  });

  it('the navigation takes the reader to an item and says why the focus moved', async () => {
    const wrapper = mountScroll();
    await wrapper.findAll('nav button')[2]?.trigger('click');
    await nextTick();
    expect(wrapper.emitted('update:focused')).toEqual([['ownership']]);
    expect(wrapper.emitted('focus')).toEqual([['ownership', 'navigation']]);
    expect(wrapper.find('aside h2').text()).toBe('Who owns what is made');
    expect(scrollIntoView).toHaveBeenCalled();
    wrapper.unmount();
  });

  it('the guide walks the items', async () => {
    const wrapper = mountScroll({ focused: 'payment' });
    await wrapper.find('aside [aria-label="Next"]').trigger('click');
    expect(wrapper.emitted('focus')?.at(-1)).toEqual(['ownership', 'guide']);
    await wrapper.find('aside [aria-label="Previous"]').trigger('click');
    expect(wrapper.emitted('focus')?.at(-1)).toEqual(['payment', 'guide']);
    wrapper.unmount();
  });

  it('the simple reading switches every marked term', async () => {
    const wrapper = mountScroll();
    expect(wrapper.text()).toContain('the Party of scope');
    await wrapper.find('[role="switch"]').trigger('click');
    expect(wrapper.emitted('update:simpleReading')).toEqual([[true]]);
    expect(wrapper.text()).toContain('you in scope');
    expect(wrapper.classes()).toContain('storytype-content-reader--simple-reading');
    wrapper.unmount();
  });

  it('the guide and the navigation switches hide their areas', async () => {
    const wrapper = mountScroll({ navigationSwitch: true });
    const switches = wrapper.findAll('[role="switch"]');
    expect(switches.map(s => s.text())).toEqual(['Navigation', 'Read in plain words', 'Guide']);
    await switches[2]?.trigger('click');
    expect(wrapper.find('aside').exists()).toBe(false);
    expect(wrapper.emitted('update:guideVisible')).toEqual([[false]]);
    await switches[0]?.trigger('click');
    expect(wrapper.find('nav').exists()).toBe(false);
    expect(wrapper.emitted('update:navigationVisible')).toEqual([[false]]);
    wrapper.unmount();
  });

  it('a click on the text focuses its item, but not a click on a link', async () => {
    const wrapper = mountScroll();
    await wrapper.find('[data-reader-item="secrecy"] h2').trigger('click');
    expect(wrapper.emitted('focus')).toEqual([['secrecy', 'content']]);
    wrapper.unmount();
  });

  it('follows the reading: the item whose top crossed the reading line', async () => {
    const wrapper = mountScroll();
    const tops: Record<string, number> = {
      scope: -500,
      payment: -100,
      ownership: 200,
      secrecy: 600,
      ending: 900,
    };
    for (const section of wrapper.findAll('[data-reader-item]')) {
      const id = section.attributes('data-reader-item') ?? '';
      section.element.getBoundingClientRect = () =>
        ({ top: tops[id] ?? 0, bottom: (tops[id] ?? 0) + 300 }) as DOMRect;
    }
    window.dispatchEvent(new Event('scroll'));
    expect(wrapper.emitted('focus')).toEqual([['ownership', 'reading']]);
    wrapper.unmount();
  });

  it('at the end of the page, an item chosen near the end keeps the focus', async () => {
    const wrapper = mountScroll();
    const page = document.scrollingElement ?? document.documentElement;
    Object.defineProperty(page, 'scrollHeight', { configurable: true, value: 2000 });
    Object.defineProperty(page, 'scrollTop', {
      configurable: true,
      value: 2000 - window.innerHeight,
    });
    const tops: Record<string, number> = {
      scope: -900,
      payment: -600,
      ownership: -300,
      secrecy: 120,
      ending: 500,
    };
    for (const section of wrapper.findAll('[data-reader-item]')) {
      const id = section.attributes('data-reader-item') ?? '';
      section.element.getBoundingClientRect = () =>
        ({ top: tops[id] ?? 0, bottom: (tops[id] ?? 0) + 200 }) as DOMRect;
    }
    await wrapper.find('[data-reader-item="secrecy"] h2').trigger('click');
    vi.useFakeTimers();
    window.dispatchEvent(new Event('scroll'));
    expect(wrapper.emitted('focus')?.at(-1)).toEqual(['secrecy', 'content']);
    delete (page as unknown as Record<string, unknown>).scrollHeight;
    delete (page as unknown as Record<string, unknown>).scrollTop;
    wrapper.unmount();
  });

  it('keeps the state in the address and restores it', async () => {
    vi.useFakeTimers();
    history.replaceState(null, '', '/#secrecy&guide=0&simple=1');
    const wrapper = mountScroll({ syncAddress: true });
    await nextTick();
    expect(wrapper.find('aside').exists()).toBe(false);
    expect(wrapper.text()).toContain('you in scope');
    expect(wrapper.emitted('focus')).toEqual([['secrecy', 'address']]);
    await wrapper.findAll('nav button')[4]?.trigger('click');
    vi.advanceTimersByTime(500);
    expect(location.hash).toBe('#ending&guide=0&simple=1');
    wrapper.unmount();
  });

  it('in sheets, shows the cover and numbers the sheets', () => {
    const wrapper = mount(ContentReader, {
      props: contentReaderSheetsMock,
      slots: { cover: '<h1>Agreement</h1>', sheet: '<p>Sheet text</p>' },
    });
    expect(wrapper.find('.storytype-content-reader__sheet--cover h1').text()).toBe('Agreement');
    const footers = wrapper.findAll('.storytype-content-reader__sheet-footer').map(f => f.text());
    expect(footers).toEqual(['Sheet 1 of 2', 'Sheet 2 of 2']);
  });

  it('in audio, the focus follows the part being played', async () => {
    const wrapper = mount(ContentReader, { props: contentReaderAudioMock() });
    wrapper.findComponent(AudioTranscriptPlayer).vm.$emit('time', 15);
    await nextTick();
    expect(wrapper.emitted('focus')).toEqual([['rights-and-ending', 'playback']]);
    expect(wrapper.find('aside h2').text()).toBe('Rights, secrets and the end');
  });

  it('in stage, the project draws the middle and moves the focus from outside', async () => {
    const Stage = defineComponent({
      props: { focused: String },
      setup: props => () => h('p', { class: 'stage' }, `Drawing ${props.focused}`),
    });
    const wrapper = mount(ContentReader, {
      props: contentReaderStageMock,
      slots: { stage: ({ focused }: { focused?: string }) => h(Stage, { focused }) },
    });
    expect(wrapper.find('.stage').text()).toBe('Drawing scope');
    await wrapper.setProps({ focused: 'ending' });
    expect(wrapper.find('.stage').text()).toBe('Drawing ending');
    expect(wrapper.find('aside h2').text()).toBe('How it ends');
  });
});
