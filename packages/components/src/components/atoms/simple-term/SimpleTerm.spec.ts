import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { provideSimpleReading } from '../../../composables/use-simple-reading/use-simple-reading';
import { simpleTermMock, simpleTermWithoutSimpleMock } from './SimpleTerm.mock';
import SimpleTerm from './SimpleTerm.vue';

function inReader(on: ReturnType<typeof ref<boolean>>, props = simpleTermMock) {
  return mount(
    defineComponent({
      setup() {
        provideSimpleReading(on as never);
        return () => h(SimpleTerm, props);
      },
    }),
  );
}

describe('SimpleTerm', () => {
  it('shows the original with nothing around it, and keeps the simple in the title', () => {
    const wrapper = mount(SimpleTerm, { props: simpleTermMock });
    expect(wrapper.text()).toBe('the Contracting Party');
    expect(wrapper.attributes('data-version')).toBe('original');
    expect(wrapper.attributes('title')).toBe('you');
  });

  it('follows the simple reading of the reader around it', async () => {
    const on = ref(false);
    const wrapper = inReader(on);
    expect(wrapper.text()).toBe('the Contracting Party');
    on.value = true;
    await nextTick();
    expect(wrapper.text()).toBe('you');
    expect(wrapper.find('span').attributes('title')).toBe('the Contracting Party');
  });

  it('a forced version wins over the reader', () => {
    const wrapper = inReader(ref(true), { ...simpleTermMock, simpleReading: false });
    expect(wrapper.text()).toBe('the Contracting Party');
  });

  it('without a simple version, it stays original even in the simple reading', () => {
    const wrapper = inReader(ref(true), simpleTermWithoutSimpleMock);
    expect(wrapper.text()).toBe('force majeure');
    expect(wrapper.find('span').attributes('title')).toBeUndefined();
  });

  it('takes rich wording from the slots', () => {
    const wrapper = mount(SimpleTerm, {
      props: { simpleReading: true },
      slots: { default: '<em>original</em>', simple: '<strong>simple</strong>' },
    });
    expect(wrapper.find('strong').text()).toBe('simple');
  });
});
