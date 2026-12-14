/**
 * # @storytype/intent-editor
 *
 * The editor of a document written by intention: the `TaggedTextEditor` of
 * `@storytype/components` driven by a writing session of
 * `@prisma-intent/writing`.
 */
export * from './components/organisms/intent-text-editor/IntentTextEditor.types';
export { default as IntentTextEditor } from './components/organisms/intent-text-editor/IntentTextEditor.vue';
export * from './utils/intent-labels';
export * from './utils/session-translation';
