/**
 * ImageEditBar — the edit actions of a collection of images: upload, choose an
 * existing one, move the image in focus and remove it, with the confirmation
 * inside. It knows nothing about where the files go.
 */
export interface ImageEditBarType {
  models: ImageEditBarModels;
  props: ImageEditBarProps;
  emits: ImageEditBarEmits;
}

export interface ImageEditBarModels {}

/**
 * Where the file came from. Whoever uses the bar does not have to treat each
 * one differently — it serves an audit trail, and a specific feedback ("pasted
 * picture") for whoever wants one.
 */
export const FILE_ORIGINS = ['picker', 'drop', 'paste'] as const;

export type FileOrigin = (typeof FILE_ORIGINS)[number];

/**
 * What the person may do. Whoever uses the bar decides (from the permissions
 * of its own back end); the bar only hides what is not allowed — it never
 * shows a disabled button for an action the person will never be able to
 * perform.
 */
export interface EditPermissions {
  /** Upload a new file (picker, drop, paste). */
  upload: boolean;
  /** Choose a file that already exists in the library. */
  chooseExisting: boolean;
  /** Take the image out of the record. */
  remove: boolean;
  /** Change the order of the images. */
  reorder: boolean;
}

export const FULL_EDIT_PERMISSIONS: EditPermissions = {
  upload: true,
  chooseExisting: true,
  remove: true,
  reorder: true,
};

export function mergeEditPermissions(partial?: Partial<EditPermissions>): EditPermissions {
  return { ...FULL_EDIT_PERMISSIONS, ...partial };
}

/** The direction of one reorder step, by the buttons or by the keyboard. */
export type ReorderStep = -1 | 1;

/** The texts of the bar. All of them default to English (`IMAGE_EDIT_LABELS`). */
export interface ImageEditBarLabels {
  /** Accessible label of the group of actions. */
  group: string;
  upload: string;
  /** In place of `upload` when the collection holds a single image and it already exists. */
  replace: string;
  chooseExisting: string;
  remove: string;
  moveBefore: string;
  moveAfter: string;
  /** Hint that dragging and pasting work too. */
  hint: string;
  /** Overlay while a file is dragged over. */
  dropToUpload: string;
  confirmRemovalTitle: string;
  /** Makes it clear that removing does not delete the file. */
  confirmRemovalDetail: string;
  confirm: string;
  cancel: string;
}

export const IMAGE_EDIT_LABELS: ImageEditBarLabels = {
  group: 'Image editing',
  upload: 'Upload image',
  replace: 'Replace image',
  chooseExisting: 'Choose existing',
  remove: 'Remove image',
  moveBefore: 'Move before',
  moveAfter: 'Move after',
  hint: 'or drag and drop, or paste (Ctrl+V)',
  dropToUpload: 'Drop to upload',
  confirmRemovalTitle: 'Remove this image from the record?',
  confirmRemovalDetail: 'The file stays in the library.',
  confirm: 'Remove',
  cancel: 'Cancel',
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const IMAGE_EDIT_LABELS_PT_BR: ImageEditBarLabels = {
  group: 'Edição das imagens',
  upload: 'Enviar imagem',
  replace: 'Trocar imagem',
  chooseExisting: 'Escolher existente',
  remove: 'Remover imagem',
  moveBefore: 'Mover para antes',
  moveAfter: 'Mover para depois',
  hint: 'ou arraste e solte, ou cole (Ctrl+V)',
  dropToUpload: 'Solte para enviar',
  confirmRemovalTitle: 'Remover esta imagem do registro?',
  confirmRemovalDetail: 'O arquivo continua na biblioteca.',
  confirm: 'Remover',
  cancel: 'Cancelar',
};

export interface ImageEditBarProps {
  /** Takes several images; `false` = a single one, and upload becomes replace. Default `true`. */
  multiple?: boolean;

  /** There is an image in focus — enables remove (and the "replace" of the single mode). */
  hasImage?: boolean;

  /** Default `FULL_EDIT_PERMISSIONS`. */
  permissions?: Partial<EditPermissions>;

  /** Filter of the file picker (the `accept` attribute). Default `image/*`. */
  accept?: string;

  /** The image in focus can go backwards. */
  canMoveBefore?: boolean;
  /** The image in focus can go forwards. */
  canMoveAfter?: boolean;

  /** Shallow merge over `IMAGE_EDIT_LABELS`. */
  labels?: Partial<ImageEditBarLabels>;
}

export interface ImageEditBarEmits {
  /** `upload-files`: files chosen in the picker (already filtered by `accept`). */
  (e: 'upload-files', files: File[], origin: FileOrigin): void;
  /** `choose-existing`: whoever uses the bar opens its own file library. */
  (e: 'choose-existing'): void;
  /** `remove`: removal of the image in focus, ALREADY confirmed by the person. */
  (e: 'remove'): void;
  /** `move`: the image in focus goes one step backwards (`-1`) or forwards (`1`). */
  (e: 'move', step: ReorderStep): void;
}

export interface ImageEditBarSlots {}

/**
 * Only the files the `accept` takes — dragging and pasting do not go through
 * the filter of the native picker, so the rule has to exist outside it.
 */
export function filterAcceptedFiles(
  files: Iterable<File>,
  accept: string,
  multiple: boolean
): File[] {
  const rules = accept
    .split(',')
    .map(r => r.trim().toLowerCase())
    .filter(Boolean);

  const accepted = (file: File) => {
    if (rules.length === 0) return true;
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();
    return rules.some(rule => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
  };

  const filtered = [...files].filter(accepted);
  return multiple ? filtered : filtered.slice(0, 1);
}
