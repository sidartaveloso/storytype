import { computed, inject, provide, type Ref } from 'vue';
import type { SimpleReading, SimpleReadingKey } from './use-simple-reading.types';

/** The key under which a reader provides its simple reading. */
export const SIMPLE_READING_KEY: SimpleReadingKey = Symbol('storytype-simple-reading');

/**
 * Provides the simple reading to everything inside a component: the
 * `ContentReader` does it with its `simpleReading` state, and so can any
 * screen that marks terms without the reader.
 */
export function provideSimpleReading(on: Readonly<Ref<boolean>>): void {
  provide(SIMPLE_READING_KEY, on);
}

/**
 * The simple reading around a component: the provided one, or off when
 * nothing provides it.
 */
export function useSimpleReading(): SimpleReading {
  return inject(
    SIMPLE_READING_KEY,
    computed(() => false),
    false,
  );
}
