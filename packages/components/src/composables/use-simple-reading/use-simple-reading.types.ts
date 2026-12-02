import type { InjectionKey, Ref } from 'vue';

/**
 * The simple reading of a reader: whether the marked terms show their simple
 * version. A reader provides it; every `SimpleTerm` inside reads it.
 */
export type SimpleReading = Readonly<Ref<boolean>>;

/** The key the reader provides the simple reading under. */
export type SimpleReadingKey = InjectionKey<SimpleReading>;
