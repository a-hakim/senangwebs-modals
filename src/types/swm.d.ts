export type ModalPosition = 'center' | 'top' | 'bottom' | 'left' | 'right'
  | 'top left' | 'top right' | 'bottom left' | 'bottom right';

export interface ModalOptions {
  title?: string;
  /** Trusted HTML by default. Use contentMode: 'text' for untrusted strings. */
  content?: string;
  /** Trusted HTML by default. contentMode also applies to the footer. */
  footer?: string;
  position?: ModalPosition;
  bgColor?: string;
  bgOpacity?: number | string;
  bgBlur?: number | string;
  zIndex?: number | string;
  contentMode?: 'html' | 'text';
}

export interface ModalHandle {
  modalOverlay: HTMLDivElement;
  modal: HTMLDivElement;
  /** Idempotent. DOM removal completes after the closing animation. */
  closeModal(): void;
}

export interface SenangWebsModals {
  createModal(options?: ModalOptions): ModalHandle;
  openModal(selector: string): ModalHandle | undefined;
  init(): void;
  destroy(): void;
}
