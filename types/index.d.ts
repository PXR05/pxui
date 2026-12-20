export interface PxCloseEventDetail { returnValue: string; }
export interface PxTabChangeEventDetail { value: string; index: number; }
export interface PxOpenChangeEventDetail { open: boolean; }
export interface PxValueChangeEventDetail { value: string | number | string[]; }
export interface PxSwitchChangeEventDetail { checked: boolean; value: string | null; }
export interface PxSelectEventDetail { value: string; }

export interface PxToastOptions {
  title?: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  duration?: number;
}

export declare class PxDialog extends HTMLElement {
  open: boolean; frame: 'none' | 'cloud' | 'stone' | 'wood'; closedby: 'any' | 'closerequest' | 'none';
  showModal(): void; close(returnValue?: string): void;
}
export declare class PxAlertDialog extends HTMLElement {
  open: boolean; showModal(): void; close(returnValue?: string): void;
}
export declare class PxDrawer extends HTMLElement {
  open: boolean; closedby: 'any' | 'closerequest' | 'none';
  showModal(): void; close(returnValue?: string): void;
}
export declare class PxTabs extends HTMLElement {
  readonly orientation: 'horizontal' | 'vertical'; readonly activation: 'auto' | 'manual';
  value: string; select(valueOrIndex: string | number): void;
}
export declare class PxAccordion extends HTMLElement {}
export declare class PxCollapsible extends HTMLElement { open: boolean; toggle(): void; }
export declare class PxCombobox extends HTMLElement { static formAssociated: boolean; value: string; multiple: boolean; values: string[]; readonly form: HTMLFormElement | null; }
export declare class PxSelect extends HTMLElement { static formAssociated: boolean; value: string; }
export declare class PxNumberField extends HTMLElement { static formAssociated: boolean; value: number; stepBy(mult?: number): void; }
export declare class PxSwitch extends HTMLElement { static formAssociated: boolean; checked: boolean; value: string; readonly form: HTMLFormElement | null; toggle(): void; }
export declare class PxToggle extends HTMLElement { pressed: boolean; value: string; toggle(): void; }
export declare class PxToggleGroup extends HTMLElement { readonly type: 'single' | 'multiple'; }
export declare class PxToolbar extends HTMLElement {}
export declare class PxDropdown extends HTMLElement { open(): void; close(): void; toggle(): void; }
export declare class PxContextMenu extends HTMLElement { close(): void; }
export declare class PxPopover extends HTMLElement { open(): void; close(): void; toggle(): void; }
export declare class PxTooltip extends HTMLElement {}
export declare class PxToastRegion extends HTMLElement { show(options?: PxToastOptions): HTMLElement | null; }

export declare function pxToast(options?: PxToastOptions): HTMLElement | null;
export declare function defineAll(): void;

declare global {
  interface HTMLElementTagNameMap {
    'px-dialog': PxDialog;
    'px-alert-dialog': PxAlertDialog;
    'px-drawer': PxDrawer;
    'px-tabs': PxTabs;
    'px-accordion': PxAccordion;
    'px-collapsible': PxCollapsible;
    'px-combobox': PxCombobox;
    'px-select': PxSelect;
    'px-number-field': PxNumberField;
    'px-switch': PxSwitch;
    'px-toggle': PxToggle;
    'px-toggle-group': PxToggleGroup;
    'px-toolbar': PxToolbar;
    'px-dropdown': PxDropdown;
    'px-context-menu': PxContextMenu;
    'px-popover': PxPopover;
    'px-tooltip': PxTooltip;
    'px-toast-region': PxToastRegion;
  }

  interface GlobalEventHandlersEventMap {
    'px-open': CustomEvent<void>;
    'px-close': CustomEvent<PxCloseEventDetail>;
    'px-open-change': CustomEvent<PxOpenChangeEventDetail>;
    'px-tab-change': CustomEvent<PxTabChangeEventDetail>;
    'px-change': CustomEvent<PxValueChangeEventDetail | PxSwitchChangeEventDetail>;
    'px-select': CustomEvent<PxSelectEventDetail>;
  }
}
