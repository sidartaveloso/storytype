import { getCurrentInstance, onBeforeUnmount, readonly, ref, watch } from 'vue';
import type { UseSimulatedClock, UseSimulatedClockOptions } from './use-simulated-clock.types';

/**
 * The time a simulator shows. A fixed `now` wins; otherwise the injected clock
 * (or the real one) is read every `tickMs`, so a demonstration that moves its
 * clock forward sees the screen follow within a tick.
 */
export function useSimulatedClock(options: UseSimulatedClockOptions = {}): UseSimulatedClock {
  const read = () => options.now?.() ?? (options.clock?.() ?? Date.now)();
  const time = ref(read());
  const refresh = () => {
    time.value = read();
  };
  let timer: ReturnType<typeof setInterval> | undefined;
  const start = () => {
    clearInterval(timer);
    timer = options.now?.() === undefined ? setInterval(refresh, options.tickMs ?? 250) : undefined;
  };
  watch(
    () => [options.now?.(), options.clock?.()],
    () => {
      refresh();
      start();
    },
    { immediate: true }
  );
  if (getCurrentInstance()) onBeforeUnmount(() => clearInterval(timer));
  return { time: readonly(time), refresh };
}
