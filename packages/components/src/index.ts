/**
 * @storytype/components
 *
 * Biblioteca de componentes Vue 3 validados seguindo o padrão Storytype.
 * Battle-tested Vue 3 components following the Storytype standard.
 *
 * Cada componente possui 5 arquivos: `.vue`, `.types.ts`, `.stories.ts`,
 * `.mock.ts` e `index.ts`. Todos os componentes usam Quasar como base.
 *
 * Every component ships 5 files: `.vue`, `.types.ts`, `.stories.ts`,
 * `.mock.ts` and `index.ts`. Components are Quasar-based.
 */

export * from './components/atoms/alarm-audio/AlarmAudio.types';
// --- Atoms ---
export { default as AlarmAudio } from './components/atoms/alarm-audio/AlarmAudio.vue';
export * from './components/atoms/avatar/Avatar.types';
export { default as Avatar } from './components/atoms/avatar/Avatar.vue';
export * from './components/atoms/button/Button.types';
export { default as Button } from './components/atoms/button/Button.vue';
export * from './components/atoms/error-message/ErrorMessage.types';
export { default as ErrorMessage } from './components/atoms/error-message/ErrorMessage.vue';
export * from './components/atoms/focal-image/FocalImage.types';
export { default as FocalImage } from './components/atoms/focal-image/FocalImage.vue';
export * from './components/atoms/focal-image/focal-point-of-box';
export * from './components/atoms/icon/Icon.types';
export { default as Icon } from './components/atoms/icon/Icon.vue';
export * from './components/atoms/simple-term/SimpleTerm.types';
export { default as SimpleTerm } from './components/atoms/simple-term/SimpleTerm.vue';
export * from './components/atoms/sound-toggle/SoundToggle.types';
export { default as SoundToggle } from './components/atoms/sound-toggle/SoundToggle.vue';
export * from './components/atoms/station-marker/StationMarker.types';
export { default as StationMarker } from './components/atoms/station-marker/StationMarker.vue';
export * from './components/atoms/story-chip/StoryChip.types';
export { default as StoryChip } from './components/atoms/story-chip/StoryChip.vue';
export * from './components/atoms/tag/Tag.types';
export { default as Tag } from './components/atoms/tag/Tag.vue';
export * from './components/atoms/title-user-name/TitleUserName.types';
export { default as TitleUserName } from './components/atoms/title-user-name/TitleUserName.vue';
export * from './components/atoms/toggle-switch/ToggleSwitch.types';
export { default as ToggleSwitch } from './components/atoms/toggle-switch/ToggleSwitch.vue';
export * from './components/molecules/alert-dialog/AlertDialog.types';
// --- Molecules ---
export { default as AlertDialog } from './components/molecules/alert-dialog/AlertDialog.vue';
export * from './components/molecules/audio-transcript-player/AudioTranscriptPlayer.types';
export { default as AudioTranscriptPlayer } from './components/molecules/audio-transcript-player/AudioTranscriptPlayer.vue';
export * from './components/molecules/branch-map/BranchMap.types';
export { default as BranchMap } from './components/molecules/branch-map/BranchMap.vue';
export * from './components/molecules/card-action/CardAction.types';
export { default as CardAction } from './components/molecules/card-action/CardAction.vue';
export * from './components/molecules/cast-card/CastCard.types';
export { default as CastCard } from './components/molecules/cast-card/CastCard.vue';
export * from './components/molecules/cast-map/CastMap.types';
export { default as CastMap } from './components/molecules/cast-map/CastMap.vue';
export * from './components/molecules/connection-status/ConnectionStatus.types';
export { default as ConnectionStatus } from './components/molecules/connection-status/ConnectionStatus.vue';
export * from './components/molecules/date-input/DateInput.types';
export { default as DateInput } from './components/molecules/date-input/DateInput.vue';
export * from './components/molecules/document-authenticity/DocumentAuthenticity.types';
export { default as DocumentAuthenticity } from './components/molecules/document-authenticity/DocumentAuthenticity.vue';
export * from './components/molecules/document-cover/DocumentCover.types';
export { default as DocumentCover } from './components/molecules/document-cover/DocumentCover.vue';
export * from './components/molecules/document-toolbar/DocumentToolbar.types';
export { default as DocumentToolbar } from './components/molecules/document-toolbar/DocumentToolbar.vue';
export * from './components/molecules/evidence-trail/EvidenceTrail.types';
export { default as EvidenceTrail } from './components/molecules/evidence-trail/EvidenceTrail.vue';
export * from './components/molecules/evidence-viewer/EvidenceViewer.types';
export { default as EvidenceViewer } from './components/molecules/evidence-viewer/EvidenceViewer.vue';
export * from './components/molecules/facet-list/FacetList.types';
export { default as FacetList } from './components/molecules/facet-list/FacetList.vue';
export * from './components/molecules/filter-bar/FilterBar.types';
export { default as FilterBar } from './components/molecules/filter-bar/FilterBar.vue';
export * from './components/molecules/flip-book/FlipBook.types';
export { default as FlipBook } from './components/molecules/flip-book/FlipBook.vue';
export * from './components/molecules/group-cards/GroupCards.types';
export { default as GroupCards } from './components/molecules/group-cards/GroupCards.vue';
export * from './components/molecules/image-edit-bar/ImageEditBar.types';
export { default as ImageEditBar } from './components/molecules/image-edit-bar/ImageEditBar.vue';
export * from './components/molecules/line-guide/LineGuide.types';
export { default as LineGuide } from './components/molecules/line-guide/LineGuide.vue';
export * from './components/molecules/marked-text/MarkedText.types';
export { default as MarkedText } from './components/molecules/marked-text/MarkedText.vue';
export * from './components/molecules/new-password/NewPassword.types';
export { default as NewPassword } from './components/molecules/new-password/NewPassword.vue';
export * from './components/molecules/phone-frame/PhoneFrame.types';
export { default as PhoneFrame } from './components/molecules/phone-frame/PhoneFrame.vue';
export * from './components/molecules/playback-controls/PlaybackControls.types';
export { default as PlaybackControls } from './components/molecules/playback-controls/PlaybackControls.vue';
export * from './components/molecules/priority-list/PriorityList.types';
export { default as PriorityList } from './components/molecules/priority-list/PriorityList.vue';
export * from './components/molecules/radio-list/RadioList.types';
export { default as RadioList } from './components/molecules/radio-list/RadioList.vue';
export * from './components/molecules/reader-guide/ReaderGuide.types';
export { default as ReaderGuide } from './components/molecules/reader-guide/ReaderGuide.vue';
export * from './components/molecules/reader-navigation/ReaderNavigation.types';
export { default as ReaderNavigation } from './components/molecules/reader-navigation/ReaderNavigation.vue';
export * from './components/molecules/received-email/ReceivedEmail.types';
export { default as ReceivedEmail } from './components/molecules/received-email/ReceivedEmail.vue';
export * from './components/molecules/received-sms/ReceivedSms.types';
export { default as ReceivedSms } from './components/molecules/received-sms/ReceivedSms.vue';
export * from './components/molecules/station-legend/StationLegend.types';
export { default as StationLegend } from './components/molecules/station-legend/StationLegend.vue';
export * from './components/molecules/station-map/StationMap.types';
export { default as StationMap } from './components/molecules/station-map/StationMap.vue';
export * from './components/molecules/station-rail/StationRail.types';
export { default as StationRail } from './components/molecules/station-rail/StationRail.vue';
export * from './components/molecules/story-card/StoryCard.types';
export { default as StoryCard } from './components/molecules/story-card/StoryCard.vue';
export * from './components/molecules/story-guide/StoryGuide.types';
export { default as StoryGuide } from './components/molecules/story-guide/StoryGuide.vue';
export * from './components/molecules/story-row/StoryRow.types';
export { default as StoryRow } from './components/molecules/story-row/StoryRow.vue';
export * from './components/molecules/surface-table/SurfaceTable.types';
export { default as SurfaceTable } from './components/molecules/surface-table/SurfaceTable.vue';
export * from './components/molecules/tag-picker/filter-tag-options';
export * from './components/molecules/tag-picker/TagPicker.types';
export { default as TagPicker } from './components/molecules/tag-picker/TagPicker.vue';
export * from './components/molecules/text-gutter/TextGutter.types';
export { default as TextGutter } from './components/molecules/text-gutter/TextGutter.vue';
export * from './components/molecules/thumbnail-strip/ThumbnailStrip.types';
export { default as ThumbnailStrip } from './components/molecules/thumbnail-strip/ThumbnailStrip.vue';
// --- Organisms ---
export * from './components/organisms/authenticator-app/AuthenticatorApp.types';
export { default as AuthenticatorApp } from './components/organisms/authenticator-app/AuthenticatorApp.vue';
export * from './components/organisms/cast-panel/CastPanel.types';
export { default as CastPanel } from './components/organisms/cast-panel/CastPanel.vue';
export * from './components/organisms/content-reader/ContentReader.types';
export { default as ContentReader } from './components/organisms/content-reader/ContentReader.vue';
export * from './components/organisms/counter-panel/CounterPanel.types';
export { default as CounterPanel } from './components/organisms/counter-panel/CounterPanel.vue';
export * from './components/organisms/guided-tour/find-missing-tour-targets';
export * from './components/organisms/guided-tour/GuidedTour.types';
export { default as GuidedTour } from './components/organisms/guided-tour/GuidedTour.vue';
export {
  guidedTourStorageKey,
  readGuidedTourMemory,
} from './components/organisms/guided-tour/guided-tour-memory';
export * from './components/organisms/image-variants-viewer/ImageVariantsViewer.types';
export { default as ImageVariantsViewer } from './components/organisms/image-variants-viewer/ImageVariantsViewer.vue';
export * from './components/organisms/map-panel/MapPanel.types';
export { default as MapPanel } from './components/organisms/map-panel/MapPanel.vue';
export * from './components/organisms/scenario-section/ScenarioSection.types';
export { default as ScenarioSection } from './components/organisms/scenario-section/ScenarioSection.vue';
export * from './components/organisms/sound-map/SoundMap.types';
export { default as SoundMap } from './components/organisms/sound-map/SoundMap.vue';
export * from './components/organisms/story-document/StoryDocument.types';
export { default as StoryDocument } from './components/organisms/story-document/StoryDocument.vue';
export * from './components/organisms/tagged-text-editor/TaggedTextEditor.types';
export { default as TaggedTextEditor } from './components/organisms/tagged-text-editor/TaggedTextEditor.vue';
export * from './components/organisms/use-case-card/UseCaseCard.types';
export { default as UseCaseCard } from './components/organisms/use-case-card/UseCaseCard.vue';
export * from './components/templates/document-sheet/DocumentSheet.types';
// --- Templates ---
export { default as DocumentSheet } from './components/templates/document-sheet/DocumentSheet.vue';
export * from './components/templates/print-sheet/PrintSheet.types';
export { default as PrintSheet } from './components/templates/print-sheet/PrintSheet.vue';
export * from './components/templates/print-sheet-grid/PrintSheetGrid.types';
export { default as PrintSheetGrid } from './components/templates/print-sheet-grid/PrintSheetGrid.vue';
export * from './components/templates/tray-board-screen/TrayBoardScreen.types';
export { default as TrayBoardScreen } from './components/templates/tray-board-screen/TrayBoardScreen.vue';
export * from './components/templates/use-case-reader/UseCaseReader.types';
export { default as UseCaseReader } from './components/templates/use-case-reader/UseCaseReader.vue';
export * from './components/templates/use-case-view/UseCaseView.types';
export { default as UseCaseView } from './components/templates/use-case-view/UseCaseView.vue';
// --- Composables ---
export * from './composables/use-image-crop';
export * from './composables/use-print-mode';
export * from './composables/use-simple-reading';
export * from './composables/use-simulated-clock';
export * from './composables/use-tagged-text';
// --- Utils ---
export * from './utils/autofill';
export * from './utils/copy-image';
export * from './utils/earcon';
export * from './utils/edit-history';
export * from './utils/image-crop';
export * from './utils/keyboard-shortcut';
export * from './utils/page-flip';
export * from './utils/print-fragment';
export * from './utils/print-geometry';
export * from './utils/reading-focus';
export * from './utils/simulated-product';
export * from './utils/tab-id';
export * from './utils/tagged-text';
export * from './utils/tagged-text-copy';
export * from './utils/totp';
export * from './utils/use-case-reader';
export * from './utils/use-case-view';
export * from './utils/user-interaction';
