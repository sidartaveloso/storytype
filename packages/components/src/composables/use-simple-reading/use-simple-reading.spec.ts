import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { provideSimpleReading, useSimpleReading } from './use-simple-reading';

const Reads = defineComponent({
  setup() {
    const on = useSimpleReading();
    return () => h('span', on.value ? 'simple' : 'original');
  },
});

describe('useSimpleReading', () => {
  it('is off when nothing provides it', () => {
    expect(mount(Reads).text()).toBe('original');
  });

  it('follows what an ancestor provides', async () => {
    const on = ref(false);
    const Provides = defineComponent({
      setup() {
        provideSimpleReading(on);
        return () => h(Reads);
      },
    });
    const wrapper = mount(Provides);
    expect(wrapper.text()).toBe('original');
    on.value = true;
    await nextTick();
    expect(wrapper.text()).toBe('simple');
  });
});
