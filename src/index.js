import { PxDialog, definePxDialog } from './components/px-dialog.js';
import { PxAlertDialog, definePxAlertDialog } from './components/px-alert-dialog.js';
import { PxDrawer, definePxDrawer } from './components/px-drawer.js';
import { PxTabs, definePxTabs } from './components/px-tabs.js';
import { PxCombobox, definePxCombobox } from './components/px-combobox.js';
import { PxSelect, definePxSelect } from './components/px-select.js';
import { PxNumberField, definePxNumberField } from './components/px-number-field.js';
import { PxSwitch, definePxSwitch } from './components/px-switch.js';
import { PxToggle, PxToggleGroup, definePxToggle } from './components/px-toggle.js';
import { PxToolbar, definePxToolbar } from './components/px-toolbar.js';
import { PxDropdown, definePxDropdown } from './components/px-dropdown.js';
import { PxContextMenu, definePxContextMenu } from './components/px-context-menu.js';
import { PxPopover, definePxPopover } from './components/px-popover.js';
import { PxTooltip, definePxTooltip } from './components/px-tooltip.js';
import { PxToastRegion, definePxToast, pxToast } from './components/px-toast.js';
import { PxAccordion, definePxAccordion } from './components/px-accordion.js';
import { PxCollapsible, definePxCollapsible } from './components/px-collapsible.js';
import { PxSplit, definePxSplit } from './components/px-split.js';
import { PxCommand, definePxCommand } from './components/px-command.js';
import { PxKnob, definePxKnob } from './components/px-knob.js';
import { PxMeterBar, definePxMeterBar } from './components/px-meter-bar.js';
import { PxLogView, definePxLogView } from './components/px-log-view.js';
import { PxFader, definePxFader } from './components/px-fader.js';
import { PxXyPad, definePxXyPad } from './components/px-xy-pad.js';
import { PxSparkline, definePxSparkline } from './components/px-sparkline.js';
import { PxLedMatrix, definePxLedMatrix } from './components/px-led-matrix.js';
import * as pixelGrid from './utils/pixel-grid.js';
import * as sound from './utils/sound.js';
import { installGridNav } from './utils/grid-nav.js';

export {
  PxDialog, PxAlertDialog, PxDrawer,
  PxTabs, PxAccordion, PxCollapsible,
  PxCombobox, PxSelect, PxNumberField, PxSwitch, PxToggle, PxToggleGroup,
  PxToolbar, PxDropdown, PxContextMenu, PxPopover, PxTooltip,
  PxToastRegion, pxToast,
  PxSplit, PxCommand, PxKnob, PxMeterBar, PxLogView,
  PxFader, PxXyPad, PxSparkline, PxLedMatrix,
  pixelGrid, sound, installGridNav,
  definePxDialog, definePxAlertDialog, definePxDrawer,
  definePxTabs, definePxAccordion, definePxCollapsible,
  definePxCombobox, definePxSelect, definePxNumberField, definePxSwitch, definePxToggle,
  definePxToolbar, definePxDropdown, definePxContextMenu, definePxPopover, definePxTooltip,
  definePxToast, definePxSplit, definePxCommand, definePxKnob, definePxMeterBar, definePxLogView,
  definePxFader, definePxXyPad, definePxSparkline, definePxLedMatrix
};

export function defineAll() {
  definePxDialog();
  definePxAlertDialog();
  definePxDrawer();
  definePxTabs();
  definePxAccordion();
  definePxCollapsible();
  definePxCombobox();
  definePxSelect();
  definePxNumberField();
  definePxSwitch();
  definePxToggle();
  definePxToolbar();
  definePxDropdown();
  definePxContextMenu();
  definePxPopover();
  definePxTooltip();
  definePxToast();
  definePxSplit();
  definePxCommand();
  definePxKnob();
  definePxMeterBar();
  definePxLogView();
  definePxFader();
  definePxXyPad();
  definePxSparkline();
  definePxLedMatrix();
}

if (typeof customElements !== 'undefined') {
  defineAll();
  sound.installSoundLayer();
  installGridNav();
}
