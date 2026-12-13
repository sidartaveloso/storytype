import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { useSimulatedClock } from './use-simulated-clock';

function host(options: Parameters<typeof useSimulatedClock>[0]) {
  return mount(
    defineComponent({
      setup() {
        const { time } = useSimulatedClock(options);
        return () => h('span', String(time.value));
      },
    })
  );
}

describe('useSimulatedClock', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('follows an injected clock within a tick', async () => {
    let fake = 1_000;
    const wrapper = host({ clock: () => () => fake, tickMs: 100 });
    expect(wrapper.text()).toBe('1000');
    fake = 31_000;
    await vi.advanceTimersByTimeAsync(100);
    expect(wrapper.text()).toBe('31000');
  });

  it('a fixed moment wins and does not tick', async () => {
    const now = ref<number | undefined>(5_000);
    const wrapper = host({ now: () => now.value, clock: () => () => 9_999 });
    await vi.advanceTimersByTimeAsync(1_000);
    expect(wrapper.text()).toBe('5000');
    now.value = undefined;
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.text()).toBe('9999');
  });

  it('stops reading when the screen goes away', async () => {
    const clock = vi.fn(() => 1);
    const wrapper = host({ clock: () => clock, tickMs: 100 });
    wrapper.unmount();
    const calls = clock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(clock.mock.calls.length).toBe(calls);
  });
});
