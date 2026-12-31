export interface DocExample {
  title: string;
  description?: string;
  preview: string;
  code: string;
  defaultOpen?: boolean;
}

export interface DocItem {
  slug: string;
  title: string;
  category: string;
  kind: "Web Component" | "CSS Primitive" | "Foundation";
  summary: string;
  examples: DocExample[];
  api: Array<[string, string, string]>;
}

export const CATEGORIES = [
  "Workbench & Instruments",
  "Primitives & Forms",
  "Overlays",
  "Disclosure & Navigation",
  "Data & Feedback",
  "Foundations",
];

export const CATALOG: DocItem[] = [
  {
    slug: "button",
    title: "Button",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary: "Button styles with variants, sizes, and joined groups.",
    examples: [
      {
        title: "Variants",
        description:
          "Use semantic variants to establish clear action hierarchy.",
        defaultOpen: true,
        preview: `<div class="row">
  <button type="button" class="px-btn" data-variant="primary">Primary</button>
  <button type="button" class="px-btn" data-variant="accent">Accent</button>
  <button type="button" class="px-btn">Secondary</button>
  <button type="button" class="px-btn" data-variant="outline">Outline</button>
  <button type="button" class="px-btn" data-variant="ghost">Ghost</button>
  <button type="button" class="px-btn" data-variant="danger">Danger</button>
</div>`,
        code: `<button type="button" class="px-btn" data-variant="primary">Primary</button>
<button type="button" class="px-btn" data-variant="accent">Accent</button>
<button type="button" class="px-btn">Secondary</button>
<button type="button" class="px-btn" data-variant="outline">Outline</button>
<button type="button" class="px-btn" data-variant="ghost">Ghost</button>
<button type="button" class="px-btn" data-variant="danger">Danger</button>`,
      },
      {
        title: "Sizes & Disabled",
        preview: `<div class="row">
  <button type="button" class="px-btn" data-size="sm">Small</button>
  <button type="button" class="px-btn">Default</button>
  <button type="button" class="px-btn" data-size="lg">Large</button>
  <button type="button" class="px-btn" disabled>Disabled</button>
</div>`,
        code: `<button type="button" class="px-btn" data-size="sm">Small</button>
<button type="button" class="px-btn">Default</button>
<button type="button" class="px-btn" data-size="lg">Large</button>
<button type="button" class="px-btn" disabled>Disabled</button>`,
      },
      {
        title: "Button Group",
        preview: `<div class="px-btn-group" role="group" aria-label="View mode">
  <button type="button" class="px-btn" data-size="sm" data-variant="primary">List</button>
  <button type="button" class="px-btn" data-size="sm">Grid</button>
  <button type="button" class="px-btn" data-size="sm">Tree</button>
</div>`,
        code: `<div class="px-btn-group" role="group" aria-label="View mode">
  <button type="button" class="px-btn" data-size="sm" data-variant="primary">List</button>
  <button type="button" class="px-btn" data-size="sm">Grid</button>
  <button type="button" class="px-btn" data-size="sm">Tree</button>
</div>`,
      },
    ],
    api: [
      [".px-btn", "class", "Base flat button primitive."],
      [
        "data-variant",
        "attr",
        "primary | accent | soft | outline | ghost | danger",
      ],
      ["data-size", "attr", "sm | md (default) | lg"],
      [
        ".px-btn-group",
        "class",
        "Joins adjacent buttons into one horizontal strip.",
      ],
    ],
  },
  {
    slug: "input",
    title: "Input",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary: "Text inputs, input groups with addons, selects, and textareas.",
    examples: [
      {
        title: "Text Input & Invalid State",
        defaultOpen: true,
        preview: `<div class="grid-2">
  <input class="px-input" placeholder="Default input" />
  <input class="px-input" aria-invalid="true" value="invalid-slug" />
</div>`,
        code: `<input class="px-input" placeholder="Default input" />
<input class="px-input" aria-invalid="true" value="invalid-slug" />`,
      },
      {
        title: "Input Group",
        preview: `<div class="px-input-group demo-narrow-md">
  <span class="px-input-addon">https://</span>
  <input class="px-input" placeholder="example.dev" />
</div>`,
        code: `<div class="px-input-group">
  <span class="px-input-addon">https://</span>
  <input class="px-input" placeholder="example.dev" />
</div>`,
      },
      {
        title: "Textarea & Native Select",
        preview: `<div class="demo-stack demo-narrow-lg">
  <select class="px-select"><option>Standard</option><option>Compact</option></select>
  <textarea class="px-textarea" placeholder="Write release notes..."></textarea>
</div>`,
        code: `<select class="px-select">
  <option>Standard</option>
  <option>Compact</option>
</select>
<textarea class="px-textarea" placeholder="Write release notes..."></textarea>`,
      },
    ],
    api: [
      [".px-input", "class", "Single-line tonal text input."],
      [
        ".px-input-group",
        "class",
        "Flex wrapper pairing .px-input-addon with .px-input.",
      ],
      [".px-textarea", "class", "Multi-line resizable input."],
      [".px-select", "class", "Styled native select element."],
    ],
  },
  {
    slug: "field",
    title: "Field & Fieldset",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary:
      "Label, helper text, error message, and fieldset wrapper for forms.",
    examples: [
      {
        title: "Labeled Field",
        defaultOpen: true,
        preview: `<div class="px-field demo-narrow-md">
  <label class="px-label" for="ex-slug">Project Slug</label>
  <input id="ex-slug" class="px-input" placeholder="pixel-ops" />
  <span class="px-help">Lowercase letters, numbers, and hyphens.</span>
</div>`,
        code: `<div class="px-field">
  <label class="px-label" for="slug">Project Slug</label>
  <input id="slug" class="px-input" placeholder="pixel-ops" />
  <span class="px-help">Lowercase letters, numbers, and hyphens.</span>
</div>`,
      },
      {
        title: "Fieldset Group",
        preview: `<fieldset class="px-fieldset demo-narrow-lg">
  <legend>Validation</legend>
  <div class="px-field">
    <label class="px-label" for="ex-err">Subdomain</label>
    <input id="ex-err" class="px-input" aria-invalid="true" value="BAD SLUG" />
    <span class="px-error">Spaces are not allowed.</span>
  </div>
</fieldset>`,
        code: `<fieldset class="px-fieldset">
  <legend>Validation</legend>
  <div class="px-field">
    <label class="px-label" for="err">Subdomain</label>
    <input id="err" class="px-input" aria-invalid="true" value="BAD SLUG" />
    <span class="px-error">Spaces are not allowed.</span>
  </div>
</fieldset>`,
      },
    ],
    api: [
      [".px-fieldset", "class", "Grouped form container with legend."],
      [".px-field", "class", "Vertical stack for label, input, help, error."],
      [".px-help / .px-error", "class", "Helper and error feedback text."],
    ],
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary: "Styled native checkbox input.",
    examples: [
      {
        title: "Checkbox Group",
        defaultOpen: true,
        preview: `<div class="px-checkbox-group">
  <label class="px-check"><input class="px-checkbox" type="checkbox" checked />Automatic backups</label>
  <label class="px-check"><input class="px-checkbox" type="checkbox" />Weekly summary</label>
  <label class="px-check"><input class="px-checkbox" type="checkbox" disabled />Locked setting</label>
</div>`,
        code: `<div class="px-checkbox-group">
  <label class="px-check"><input class="px-checkbox" type="checkbox" checked />Automatic backups</label>
  <label class="px-check"><input class="px-checkbox" type="checkbox" />Weekly summary</label>
  <label class="px-check"><input class="px-checkbox" type="checkbox" disabled />Locked setting</label>
</div>`,
      },
    ],
    api: [
      [".px-check", "class", "Label wrapper aligning checkbox and text."],
      [".px-checkbox", "class", 'Styled native <input type="checkbox">.'],
      [".px-checkbox-group", "class", "Vertical group stack."],
    ],
  },
  {
    slug: "radio",
    title: "Radio & Radio Card",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary: "Styled native radio input and selectable radio cards.",
    examples: [
      {
        title: "Basic Radio Group",
        defaultOpen: true,
        preview: `<div class="px-radio-group">
  <label class="px-check"><input class="px-radio" type="radio" name="r-basic" checked />Steady</label>
  <label class="px-check"><input class="px-radio" type="radio" name="r-basic" />Balanced</label>
  <label class="px-check"><input class="px-radio" type="radio" name="r-basic" />Urgent</label>
</div>`,
        code: `<div class="px-radio-group">
  <label class="px-check"><input class="px-radio" type="radio" name="pace" checked />Steady</label>
  <label class="px-check"><input class="px-radio" type="radio" name="pace" />Balanced</label>
  <label class="px-check"><input class="px-radio" type="radio" name="pace" />Urgent</label>
</div>`,
      },
      {
        title: "Radio Cards",
        preview: `<div class="px-radio-group demo-narrow-md">
  <label class="px-radio-card">
    <input class="px-radio" type="radio" name="r-card" checked />
    <span><span class="px-radio-card-title">Starter</span><span class="px-radio-card-desc">Personal projects.</span></span>
  </label>
  <label class="px-radio-card">
    <input class="px-radio" type="radio" name="r-card" />
    <span><span class="px-radio-card-title">Team</span><span class="px-radio-card-desc">Shared design tokens.</span></span>
  </label>
</div>`,
        code: `<label class="px-radio-card">
  <input class="px-radio" type="radio" name="tier" checked />
  <span>
    <span class="px-radio-card-title">Starter</span>
    <span class="px-radio-card-desc">Personal projects.</span>
  </span>
</label>`,
      },
    ],
    api: [
      [".px-radio", "class", 'Styled native <input type="radio">.'],
      [".px-radio-card", "class", "Selectable card highlighting on :checked."],
    ],
  },
  {
    slug: "slider",
    title: "Slider",
    category: "Primitives & Forms",
    kind: "CSS Primitive",
    summary: "Styled native range input.",
    examples: [
      {
        title: "Range Slider",
        defaultOpen: true,
        preview: `<div class="px-field demo-narrow-md">
  <label class="px-label" for="ex-range">Opacity</label>
  <input id="ex-range" class="px-range" type="range" min="0" max="100" value="65" />
</div>`,
        code: `<label class="px-label" for="opacity">Opacity</label>
<input id="opacity" class="px-range" type="range" min="0" max="100" value="65" />`,
      },
    ],
    api: [[".px-range", "class", 'Styled native <input type="range">.']],
  },
  {
    slug: "switch",
    title: "Switch",
    category: "Primitives & Forms",
    kind: "Web Component",
    summary:
      "Form-associated toggle switch using ElementInternals ARIA mixin and :state(checked).",
    examples: [
      {
        title: "Default & Disabled",
        defaultOpen: true,
        preview: `<div class="demo-stack">
  <px-switch checked>Automatic updates</px-switch>
  <px-switch>Compact mode</px-switch>
  <px-switch disabled>Disabled</px-switch>
</div>`,
        code: `<px-switch name="updates" value="on" checked>Automatic updates</px-switch>
<px-switch name="compact" value="on">Compact mode</px-switch>
<px-switch disabled>Disabled</px-switch>`,
      },
    ],
    api: [
      ["checked", "attr/prop", "Boolean state."],
      ["name / value", "attr", "Form submission pair."],
      ["px-change", "event", "Detail: { checked, value }"],
    ],
  },
  {
    slug: "number-field",
    title: "Number Field",
    category: "Primitives & Forms",
    kind: "Web Component",
    summary:
      "Form-associated numeric stepper supporting min/max clamping and PageUp/PageDown.",
    examples: [
      {
        title: "Steppers",
        defaultOpen: true,
        preview: `<div class="row">
  <px-number-field value="4" min="0" max="20" step="1" label="Quantity"></px-number-field>
  <px-number-field value="10" min="0" max="100" step="5" disabled label="Locked"></px-number-field>
</div>`,
        code: `<px-number-field name="qty" value="4" min="0" max="20" step="1" label="Quantity"></px-number-field>`,
      },
    ],
    api: [
      ["value / min / max / step", "attr", "Constraints & increment size."],
      ["stepBy(mult)", "method", "Step by step * mult."],
      ["px-change", "event", "Detail: { value: number }"],
    ],
  },
  {
    slug: "select",
    title: "Select",
    category: "Primitives & Forms",
    kind: "Web Component",
    summary:
      "Form-associated custom select synced to Light DOM <option> elements.",
    examples: [
      {
        title: "Basic Select",
        defaultOpen: true,
        preview: `<div class="demo-narrow">
  <px-select name="role" placeholder="Choose role..." label="Role">
    <option value="eng">Engineer</option>
    <option value="des">Designer</option>
    <option value="pm">Product Manager</option>
  </px-select>
</div>`,
        code: `<px-select name="role" placeholder="Choose role..." label="Role">
  <option value="eng">Engineer</option>
  <option value="des">Designer</option>
  <option value="pm">Product Manager</option>
</px-select>`,
      },
    ],
    api: [
      ["value", "attr/prop", "Selected option value."],
      ["placeholder", "attr", "Shown when empty."],
      ["px-change", "event", "Detail: { value }"],
    ],
  },
  {
    slug: "combobox",
    title: "Combobox",
    category: "Primitives & Forms",
    kind: "Web Component",
    summary:
      "Filterable form-associated autocomplete input with single or multiple selection.",
    examples: [
      {
        title: "Filterable Combobox",
        defaultOpen: true,
        preview: `<div class="demo-narrow">
  <px-combobox name="fw" placeholder="Filter frameworks..." label="Framework">
    <option value="html">Plain HTML</option>
    <option value="svelte">Svelte 5</option>
    <option value="react">React 19</option>
    <option value="vue">Vue 3</option>
    <option value="astro">Astro</option>
  </px-combobox>
</div>`,
        code: `<px-combobox name="fw" placeholder="Filter frameworks..." label="Framework">
  <option value="html">Plain HTML</option>
  <option value="svelte">Svelte 5</option>
  <option value="react">React 19</option>
  <option value="vue">Vue 3</option>
  <option value="astro">Astro</option>
</px-combobox>`,
      },
      {
        title: "Multiple Selection",
        preview: `<div class="demo-narrow">
  <px-combobox name="fws" multiple value="svelte,astro" placeholder="Add frameworks..." label="Frameworks">
    <option value="html">Plain HTML</option>
    <option value="svelte">Svelte 5</option>
    <option value="react">React 19</option>
    <option value="vue">Vue 3</option>
    <option value="astro">Astro</option>
  </px-combobox>
</div>`,
        code: `<px-combobox name="fws" multiple value="svelte,astro" placeholder="Add frameworks..." label="Frameworks">
  <option value="html">Plain HTML</option>
  <option value="svelte">Svelte 5</option>
  <option value="react">React 19</option>
  <option value="vue">Vue 3</option>
  <option value="astro">Astro</option>
</px-combobox>`,
      },
    ],
    api: [
      ["multiple", "attr", "Enable multi-select with checkbox options and inline summary."],
      ["values", "prop", "Array of selected option values (string[])."],
      ["allow-custom", "attr", "Allow arbitrary text values."],
      ["required", "attr", "Participates in native validation."],
      ["px-change", "event", "Detail: { value, values }"],
    ],
  },
  {
    slug: "toggle",
    title: "Toggle & Toggle Group",
    category: "Primitives & Forms",
    kind: "Web Component",
    summary:
      "Pressable toggle buttons and single/multiple toggle groups with arrow-key navigation.",
    examples: [
      {
        title: "Single Toggle",
        defaultOpen: true,
        preview: `<div class="row">
  <px-toggle pressed>Pinned</px-toggle>
  <px-toggle>Muted</px-toggle>
  <px-toggle disabled>Locked</px-toggle>
</div>`,
        code: `<px-toggle pressed>Pinned</px-toggle>
<px-toggle>Muted</px-toggle>
<px-toggle disabled>Locked</px-toggle>`,
      },
      {
        title: "Toggle Group (Single)",
        preview: `<px-toggle-group type="single">
  <px-toggle value="left" pressed>Left</px-toggle>
  <px-toggle value="center">Center</px-toggle>
  <px-toggle value="right">Right</px-toggle>
</px-toggle-group>`,
        code: `<px-toggle-group type="single">
  <px-toggle value="left" pressed>Left</px-toggle>
  <px-toggle value="center">Center</px-toggle>
  <px-toggle value="right">Right</px-toggle>
</px-toggle-group>`,
      },
    ],
    api: [
      ["pressed", "attr/prop", "Toggle active state."],
      ["type", "attr", "single (default) | multiple on <px-toggle-group>."],
      ["px-change", "event", "Detail: { pressed, value } or { value }"],
    ],
  },

  {
    slug: "dialog",
    title: "Dialog",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Native <dialog> modal with clean default styling and optional RLE cloud/stone/wood SVG frames.",
    examples: [
      {
        title: "Default Modal",
        defaultOpen: true,
        preview: `<button type="button" class="px-btn" data-variant="primary" data-open="ex-dlg">Open Dialog</button>
<px-dialog id="ex-dlg" label="Default dialog">
  <span slot="title">Edit Profile</span>
  <p class="demo-p0">Clean theme-aware modal driven by semantic tokens.</p>
  <div slot="footer" class="row demo-end">
    <button type="button" class="px-btn" data-variant="primary" data-close-parent>Save</button>
  </div>
</px-dialog>`,
        code: `<button type="button" class="px-btn" data-open="dlg">Open Dialog</button>
<px-dialog id="dlg" label="Edit profile">
  <span slot="title">Edit Profile</span>
  <p>Clean theme-aware modal.</p>
  <div slot="footer">
    <button type="button" class="px-btn" data-variant="primary">Save</button>
  </div>
</px-dialog>`,
      },
      {
        title: "Decorative SVG Frames (Opt-in)",
        description:
          'Use frame="cloud", frame="stone", or frame="wood" for RLE pixel-art borders.',
        preview: `<div class="row">
  <button type="button" class="px-btn" data-open="ex-dlg-cloud">Cloud Frame</button>
  <button type="button" class="px-btn" data-open="ex-dlg-stone">Stone Frame</button>
  <button type="button" class="px-btn" data-open="ex-dlg-wood">Wood Frame</button>
</div>
<px-dialog id="ex-dlg-cloud" frame="cloud" label="Cloud dialog"><span slot="title">Cloud Frame</span><p class="demo-p0">Opt-in pixel cloud border.</p><div slot="footer"><button type="button" class="px-btn" data-variant="primary" data-close-parent>Close</button></div></px-dialog>
<px-dialog id="ex-dlg-stone" frame="stone" label="Stone dialog"><span slot="title">Stone Frame</span><p class="demo-p0">Opt-in carved stone border with moss.</p><div slot="footer"><button type="button" class="px-btn" data-variant="primary" data-close-parent>Close</button></div></px-dialog>
<px-dialog id="ex-dlg-wood" frame="wood" label="Wood dialog"><span slot="title">Wood Frame</span><p class="demo-p0">Opt-in timber beam border.</p><div slot="footer"><button type="button" class="px-btn" data-variant="primary" data-close-parent>Close</button></div></px-dialog>`,
        code: `<px-dialog frame="cloud" label="Cloud modal">...</px-dialog>
<px-dialog frame="stone" label="Stone modal">...</px-dialog>
<px-dialog frame="wood" label="Wood modal">...</px-dialog>`,
      },
    ],
    api: [
      ["frame", "attr", "none (default) | cloud | stone | wood"],
      ["size", "attr", "sm | md (default) | lg"],
      ["closedby", "attr", "any | closerequest | none"],
      ["px-close", "event", "Detail: { returnValue }"],
    ],
  },
  {
    slug: "alert-dialog",
    title: "Alert Dialog",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Confirmation modal that blocks Escape and backdrop dismissal until an explicit choice is made.",
    examples: [
      {
        title: "Destructive Confirmation",
        defaultOpen: true,
        preview: `<button type="button" class="px-btn" data-variant="danger" data-open="ex-ad">Delete Item</button>
<px-alert-dialog id="ex-ad" label="Delete confirmation">
  <span slot="title">Delete permanently?</span>
  <p class="demo-p0">This action cannot be undone. Choose Cancel or Delete.</p>
  <div slot="footer">
    <button type="button" class="px-btn" data-close-parent>Cancel</button>
    <button type="button" class="px-btn" data-variant="danger" data-close-parent>Delete</button>
  </div>
</px-alert-dialog>`,
        code: `<px-alert-dialog id="confirm" label="Delete confirmation">
  <span slot="title">Delete permanently?</span>
  <p>This action cannot be undone.</p>
  <div slot="footer">
    <button type="button" class="px-btn">Cancel</button>
    <button type="button" class="px-btn" data-variant="danger">Delete</button>
  </div>
</px-alert-dialog>`,
      },
    ],
    api: [
      ["showModal() / close()", "method", "Open or close the dialog."],
      ["px-close", "event", "Detail: { returnValue }"],
    ],
  },
  {
    slug: "drawer",
    title: "Drawer",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Slide-over side panel built on native <dialog> with left/right placement.",
    examples: [
      {
        title: "Right & Left Drawers",
        defaultOpen: true,
        preview: `<div class="row">
  <button type="button" class="px-btn" data-variant="primary" data-open="ex-dr-r">Right Drawer</button>
  <button type="button" class="px-btn" data-variant="outline" data-open="ex-dr-l">Left Drawer</button>
</div>
<px-drawer id="ex-dr-r" side="right" label="Right drawer"><span slot="title">Inspector</span><p class="demo-p0">Right-anchored panel content.</p><div slot="footer"><button type="button" class="px-btn" data-variant="primary" data-close-parent>Done</button></div></px-drawer>
<px-drawer id="ex-dr-l" side="left" size="sm" label="Left drawer"><span slot="title">Menu</span><p class="demo-p0">Left-anchored panel content.</p></px-drawer>`,
        code: `<px-drawer id="inspector" side="right" size="md" label="Inspector">
  <span slot="title">Inspector</span>
  <p>Slide-over content.</p>
</px-drawer>`,
      },
    ],
    api: [
      ["side", "attr", "right (default) | left"],
      ["size", "attr", "sm | md (default) | lg"],
    ],
  },
  {
    slug: "popover",
    title: "Popover",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Non-modal anchored floating panel for filters, settings, or quick forms.",
    examples: [
      {
        title: "Filter Popover",
        defaultOpen: true,
        preview: `<px-popover placement="bottom">
  <button slot="trigger" type="button" class="px-btn" data-variant="primary">Open Popover</button>
  <div class="demo-stack-sm">
    <strong class="px-meta demo-meta-sm">Quick Filter</strong>
    <label class="px-check"><input class="px-checkbox" type="checkbox" checked />Active only</label>
    <label class="px-check"><input class="px-checkbox" type="checkbox" />Pinned</label>
  </div>
</px-popover>`,
        code: `<px-popover placement="bottom" align="start">
  <button slot="trigger" type="button" class="px-btn">Open Popover</button>
  <div>Rich popover content</div>
</px-popover>`,
      },
    ],
    api: [
      ["placement", "attr", "bottom | top | left | right"],
      ["align", "attr", "start | end"],
      ["px-open-change", "event", "Detail: { open }"],
    ],
  },
  {
    slug: "menu",
    title: "Menu (Dropdown)",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Accessible dropdown menu with arrow-key navigation and click-outside close.",
    examples: [
      {
        title: "Action Menu",
        defaultOpen: true,
        preview: `<px-dropdown>
  <button slot="trigger" type="button" class="px-btn" data-variant="primary"><span>Actions</span><svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor" aria-hidden="true"><path d="M1 3h2v1H1V3zm7 0h2v1H8V3zM2 4h2v1H2V4zm5 0h2v1H7V4zM3 5h2v1H3V5zm3 0h2v1H6V5zM4 6h3v1H4V6zm1 1h1v1H5V7z"/></svg></button>
  <button slot="item" data-value="duplicate">Duplicate</button>
  <button slot="item" data-value="rename">Rename</button>
  <button slot="item" data-value="delete" data-tone="danger">Delete</button>
</px-dropdown>`,
        code: `<px-dropdown align="start">
  <button slot="trigger" type="button" class="px-btn"><span>Actions</span><svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor" aria-hidden="true"><path d="M1 3h2v1H1V3zm7 0h2v1H8V3zM2 4h2v1H2V4zm5 0h2v1H7V4zM3 5h2v1H3V5zm3 0h2v1H6V5zM4 6h3v1H4V6zm1 1h1v1H5V7z"/></svg></button>
  <button slot="item" data-value="duplicate">Duplicate</button>
  <button slot="item" data-value="delete">Delete</button>
</px-dropdown>`,
      },
    ],
    api: [
      ['slot="trigger"', "slot", "Menu toggle button."],
      ['slot="item"', "slot", "Menu item button/link."],
      ["px-select", "event", "Detail: { value }"],
    ],
  },
  {
    slug: "context-menu",
    title: "Context Menu",
    category: "Overlays",
    kind: "Web Component",
    summary:
      "Right-click (and Shift+F10) menu clamped cleanly to viewport edges.",
    examples: [
      {
        title: "Right-Click Zone",
        defaultOpen: true,
        preview: `<px-context-menu>
  <div class="demo-context-zone">
    Right-click here (or focus &amp; press Shift+F10)
  </div>
  <button slot="item" data-value="rename">Rename</button>
  <button slot="item" data-value="copy">Copy Path</button>
  <button slot="item" data-value="delete">Delete</button>
</px-context-menu>`,
        code: `<px-context-menu>
  <div>Right-click target area</div>
  <button slot="item" data-value="rename">Rename</button>
  <button slot="item" data-value="delete">Delete</button>
</px-context-menu>`,
      },
    ],
    api: [["px-select", "event", "Detail: { value }"]],
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    category: "Overlays",
    kind: "Web Component",
    summary: "Hover and focus tooltip with Escape dismissal.",
    examples: [
      {
        title: "Placements",
        defaultOpen: true,
        preview: `<div class="row">
  <px-tooltip text="Top placement" placement="top"><button type="button" class="px-btn">Top</button></px-tooltip>
  <px-tooltip text="Bottom placement" placement="bottom"><button type="button" class="px-btn">Bottom</button></px-tooltip>
  <px-tooltip text="Right placement" placement="right"><button type="button" class="px-btn">Right</button></px-tooltip>
</div>`,
        code: `<px-tooltip text="Top placement" placement="top">
  <button type="button" class="px-btn">Top</button>
</px-tooltip>`,
      },
    ],
    api: [
      ["text", "attr", "Tooltip label."],
      ["placement", "attr", "top | bottom | left | right"],
    ],
  },

  {
    slug: "accordion",
    title: "Accordion",
    category: "Disclosure & Navigation",
    kind: "Web Component",
    summary:
      'Coordinates native <details class="px-details"> items with optional exclusive mode.',
    examples: [
      {
        title: "Exclusive Accordion",
        defaultOpen: true,
        preview: `<px-accordion exclusive>
  <details class="px-details" open><summary>Section One</summary><div class="px-details-body">Built on native &lt;details&gt;.</div></details>
  <details class="px-details"><summary>Section Two</summary><div class="px-details-body">Opening this closes Section One.</div></details>
  <details class="px-details"><summary>Section Three</summary><div class="px-details-body">Full keyboard and find-in-page support.</div></details>
</px-accordion>`,
        code: `<px-accordion exclusive>
  <details class="px-details" open>
    <summary>Section One</summary>
    <div class="px-details-body">Content</div>
  </details>
  <details class="px-details">
    <summary>Section Two</summary>
    <div class="px-details-body">Content</div>
  </details>
</px-accordion>`,
      },
    ],
    api: [["exclusive", "attr", "Allows only one open panel at a time."]],
  },
  {
    slug: "collapsible",
    title: "Collapsible",
    category: "Disclosure & Navigation",
    kind: "Web Component",
    summary: "Single accessible disclosure trigger and content panel.",
    examples: [
      {
        title: "Basic Collapsible",
        defaultOpen: true,
        preview: `<px-collapsible>
  <button slot="trigger" type="button" class="px-btn" data-variant="outline">Toggle Details ▾</button>
  <div class="px-card demo-mt"><div class="px-card-body">Hidden content revealed on demand.</div></div>
</px-collapsible>`,
        code: `<px-collapsible>
  <button slot="trigger" type="button" class="px-btn" data-variant="outline">Toggle Details ▾</button>
  <div class="px-card"><div class="px-card-body">Hidden content</div></div>
</px-collapsible>`,
      },
    ],
    api: [
      ["open", "attr/prop", "Expanded state."],
      ["px-open-change", "event", "Detail: { open }"],
    ],
  },
  {
    slug: "tabs",
    title: "Tabs",
    category: "Disclosure & Navigation",
    kind: "Web Component",
    summary:
      'Light DOM tabs & panels with roving tabindex, arrow keys, and hidden="until-found".',
    examples: [
      {
        title: "Horizontal Tabs",
        defaultOpen: true,
        preview: `<px-tabs value="overview" label="Example tabs">
  <button slot="tab" data-value="overview">Overview</button>
  <button slot="tab" data-value="tokens">Tokens</button>
  <button slot="tab" data-value="a11y">A11y</button>
  <div slot="panel" class="demo-panel">Overview panel content.</div>
  <div slot="panel" class="demo-panel">Powered by semantic --px-* tokens.</div>
  <div slot="panel" class="demo-panel">Roving tabindex with arrow navigation.</div>
</px-tabs>`,
        code: `<px-tabs value="overview" label="Example tabs">
  <button slot="tab" data-value="overview">Overview</button>
  <button slot="tab" data-value="tokens">Tokens</button>
  <div slot="panel">Overview panel</div>
  <div slot="panel">Tokens panel</div>
</px-tabs>`,
      },
    ],
    api: [
      ["activation", "attr", "auto | manual"],
      ["orientation", "attr", "horizontal | vertical"],
      ["px-tab-change", "event", "Detail: { value, index }"],
    ],
  },
  {
    slug: "toolbar",
    title: "Toolbar",
    category: "Disclosure & Navigation",
    kind: "Web Component",
    summary:
      "Roving tabindex container grouping controls as a single Tab stop.",
    examples: [
      {
        title: "Editor Toolbar",
        defaultOpen: true,
        preview: `<px-toolbar aria-label="Editor actions">
  <px-toggle value="bold">B</px-toggle>
  <px-toggle value="italic">I</px-toggle>
  <button type="button" class="px-btn" data-size="sm">Undo</button>
  <button type="button" class="px-btn" data-size="sm" data-variant="primary">Save</button>
</px-toolbar>`,
        code: `<px-toolbar aria-label="Editor actions">
  <px-toggle value="bold">B</px-toggle>
  <px-toggle value="italic">I</px-toggle>
  <button type="button" class="px-btn" data-size="sm" data-variant="primary">Save</button>
</px-toolbar>`,
      },
    ],
    api: [['role="toolbar"', "attr", "Applied automatically on connect."]],
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    category: "Disclosure & Navigation",
    kind: "CSS Primitive",
    summary: "Simple hierarchy trail.",
    examples: [
      {
        title: "Default Breadcrumb",
        defaultOpen: true,
        preview: `<nav class="px-breadcrumb" aria-label="Breadcrumb"><a href="#">Home</a><span aria-hidden="true">/</span><a href="#">Docs</a><span aria-hidden="true">/</span><span aria-current="page">Breadcrumb</span></nav>`,
        code: `<nav class="px-breadcrumb" aria-label="Breadcrumb">
  <a href="/">Home</a><span aria-hidden="true">/</span><a href="/docs">Docs</a><span aria-hidden="true">/</span><span aria-current="page">Breadcrumb</span>
</nav>`,
      },
    ],
    api: [[".px-breadcrumb", "class", "Flex hierarchy trail."]],
  },
  {
    slug: "pagination",
    title: "Pagination",
    category: "Disclosure & Navigation",
    kind: "CSS Primitive",
    summary: "Page buttons with current page state.",
    examples: [
      {
        title: "Page Controls",
        defaultOpen: true,
        preview: `<nav class="px-pagination" aria-label="Pagination"><button type="button">←</button><button type="button">1</button><button type="button" aria-current="page">2</button><button type="button">3</button><button type="button">→</button></nav>`,
        code: `<nav class="px-pagination" aria-label="Pagination">
  <button type="button">←</button>
  <button type="button">1</button>
  <button type="button" aria-current="page">2</button>
  <button type="button">3</button>
  <button type="button">→</button>
</nav>`,
      },
    ],
    api: [['aria-current="page"', "attr", "Highlights active page."]],
  },
  {
    slug: "steps",
    title: "Steps",
    category: "Disclosure & Navigation",
    kind: "CSS Primitive",
    summary: "Multi-step progress indicator for wizards and onboarding flows.",
    examples: [
      {
        title: "3-Step Bar",
        defaultOpen: true,
        preview: `<div class="px-steps"><div class="px-step" data-done><span>1. Scope</span><span>✓</span></div><div class="px-step" aria-current="step"><span>2. Build</span></div><div class="px-step"><span>3. Ship</span></div></div>`,
        code: `<div class="px-steps">
  <div class="px-step" data-done><span>1. Scope</span><span>✓</span></div>
  <div class="px-step" aria-current="step"><span>2. Build</span></div>
  <div class="px-step"><span>3. Ship</span></div>
</div>`,
      },
    ],
    api: [
      ["data-done", "attr", "Completed step."],
      ['aria-current="step"', "attr", "Active step."],
    ],
  },

  {
    slug: "avatar",
    title: "Avatar",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Square monogram avatars and overlapping groups.",
    examples: [
      {
        title: "Sizes",
        defaultOpen: true,
        preview: `<div class="row"><span class="px-avatar" data-size="sm">SM</span><span class="px-avatar">PX</span><span class="px-avatar" data-size="lg">LG</span></div>`,
        code: `<span class="px-avatar" data-size="sm">SM</span>
<span class="px-avatar">PX</span>
<span class="px-avatar" data-size="lg">LG</span>`,
      },
      {
        title: "Avatar Group",
        preview: `<div class="px-avatar-group"><span class="px-avatar">A</span><span class="px-avatar">B</span><span class="px-avatar">C</span></div>`,
        code: `<div class="px-avatar-group">
  <span class="px-avatar">A</span>
  <span class="px-avatar">B</span>
  <span class="px-avatar">C</span>
</div>`,
      },
    ],
    api: [
      ["data-size", "attr", "sm | md (default) | lg"],
      [".px-avatar-group", "class", "Overlapping stack."],
    ],
  },
  {
    slug: "badge",
    title: "Badge, Dot & Kbd",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Status badges, square indicator dots, and keyboard keycaps.",
    examples: [
      {
        title: "Badge Tones",
        defaultOpen: true,
        preview: `<div class="row"><span class="px-badge">Default</span><span class="px-badge" data-tone="accent">Accent</span><span class="px-badge" data-tone="success">Success</span><span class="px-badge" data-tone="warning">Warning</span><span class="px-badge" data-tone="danger">Danger</span></div>`,
        code: `<span class="px-badge" data-tone="accent">Accent</span>
<span class="px-badge" data-tone="success">Success</span>
<span class="px-badge" data-tone="warning">Warning</span>
<span class="px-badge" data-tone="danger">Danger</span>`,
      },
      {
        title: "Dots & Keycaps",
        preview: `<div class="row"><span class="px-dot"></span><span class="px-dot" data-tone="success"></span><span class="px-dot" data-tone="warning"></span><span class="px-dot" data-tone="danger"></span><kbd class="px-kbd">Ctrl</kbd><kbd class="px-kbd">K</kbd></div>`,
        code: `<span class="px-dot" data-tone="success"></span>
<kbd class="px-kbd">Ctrl</kbd> <kbd class="px-kbd">K</kbd>`,
      },
    ],
    api: [["data-tone", "attr", "accent | success | warning | danger"]],
  },
  {
    slug: "card",
    title: "Card & Stat",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Container card with optional header/footer, plus stat tiles.",
    examples: [
      {
        title: "Card",
        defaultOpen: true,
        preview: `<div class="px-card demo-narrow-md"><div class="px-card-header"><span>Card Header</span><span class="px-badge">Meta</span></div><div class="px-card-body">Flat tonal content container.</div><div class="px-card-footer"><button type="button" class="px-btn" data-size="sm">Action</button></div></div>`,
        code: `<div class="px-card">
  <div class="px-card-header">Card Header</div>
  <div class="px-card-body">Flat tonal content container.</div>
  <div class="px-card-footer"><button class="px-btn" data-size="sm">Action</button></div>
</div>`,
      },
      {
        title: "Edge-to-Edge KPI Grid (.px-grid)",
        description: "Zero outer padding, adaptive cell height, and non-overlapping 1px shared borders.",
        defaultOpen: true,
        preview: `<div class="px-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
  <div class="px-stat"><span class="px-stat-label">Active Users</span><span class="px-stat-value">4,820</span><span class="px-stat-delta">+12% MoM</span></div>
  <div class="px-stat"><span class="px-stat-label">P95 Latency</span><span class="px-stat-value">18ms</span><span class="px-stat-delta">-4ms</span></div>
  <div class="px-stat"><span class="px-stat-label">Uptime</span><span class="px-stat-value">99.98%</span><span class="px-stat-delta">Nominal</span></div>
</div>`,
        code: `<div class="px-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
  <div class="px-stat">
    <span class="px-stat-label">Active Users</span>
    <span class="px-stat-value">4,820</span>
    <span class="px-stat-delta">+12% MoM</span>
  </div>
  <div class="px-stat">...</div>
  <div class="px-stat">...</div>
</div>`,
      },
    ],
    api: [
      [".px-grid", "class", "Edge-to-edge hairline grid (1px non-overlapping cell seams, zero outer padding)."],
      [".px-grid-flush", "class", "Borderless edge-to-edge hairline grid for nested panes."],
      [".px-card", "class", "Card with header/body/footer."],
      [".px-stat", "class", "KPI metric tile."],
    ],
  },
  {
    slug: "table",
    title: "Table",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Scrollable data table with striped and compact styles.",
    examples: [
      {
        title: "Striped Table",
        defaultOpen: true,
        preview: `<div class="px-table-wrap"><table class="px-table px-table-striped"><thead><tr><th>Service</th><th>Region</th><th>Status</th></tr></thead><tbody><tr><td>gateway</td><td>us-east</td><td><span class="px-badge" data-tone="success">Healthy</span></td></tr><tr><td>worker</td><td>eu-west</td><td><span class="px-badge" data-tone="warning">Deploying</span></td></tr></tbody></table></div>`,
        code: `<div class="px-table-wrap">
  <table class="px-table px-table-striped">
    <thead><tr><th>Service</th><th>Status</th></tr></thead>
    <tbody><tr><td>gateway</td><td><span class="px-badge" data-tone="success">Healthy</span></td></tr></tbody>
  </table>
</div>`,
      },
    ],
    api: [
      [".px-table-striped", "class", "Alternating row tint."],
      [".px-table-compact", "class", "Tighter cell padding."],
    ],
  },
  {
    slug: "alert",
    title: "Alert",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Inline status callouts with a 4px semantic tone bar.",
    examples: [
      {
        title: "Tones",
        defaultOpen: true,
        preview: `<div class="demo-stack-sm">
  <div class="px-alert" role="status"><strong>Info:</strong> Tokens adapt automatically.</div>
  <div class="px-alert" data-tone="success" role="status"><strong>Success:</strong> Build passed.</div>
  <div class="px-alert" data-tone="warning" role="alert"><strong>Warning:</strong> Quota at 82%.</div>
  <div class="px-alert" data-tone="danger" role="alert"><strong>Error:</strong> Unable to connect.</div>
</div>`,
        code: `<div class="px-alert" data-tone="success"><strong>Success:</strong> Build passed.</div>`,
      },
    ],
    api: [["data-tone", "attr", "info | success | warning | danger"]],
  },
  {
    slug: "progress",
    title: "Progress & Spinner",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary:
      "Stepped determinate/indeterminate native progress bars, skeletons, and 3-dot pixel spinners.",
    examples: [
      {
        title: "Determinate & Indeterminate",
        defaultOpen: true,
        preview: `<div class="demo-stack-md">
  <progress class="px-progress" value="68" max="100"></progress>
  <progress class="px-progress"></progress>
</div>`,
        code: `<progress class="px-progress" value="68" max="100"></progress>
<progress class="px-progress"></progress>`,
      },
      {
        title: "Spinner & Skeleton",
        preview: `<div class="row"><span class="px-spinner"><span></span><span></span><span></span></span><span class="px-skeleton demo-skel"></span></div>`,
        code: `<span class="px-spinner"><span></span><span></span><span></span></span>
<span class="px-skeleton" style="width: 180px;"></span>`,
      },
    ],
    api: [
      [".px-progress", "class", "Native <progress> bar."],
      [".px-spinner", "class", "3-dot stepped pulse."],
      [".px-skeleton", "class", "Placeholder pulse bar."],
    ],
  },
  {
    slug: "meter",
    title: "Meter",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary:
      "Styled native <meter> element with semantic optimum/suboptimum/danger coloring.",
    examples: [
      {
        title: "Levels",
        defaultOpen: true,
        preview: `<div class="demo-stack">
  <meter class="px-meter" min="0" max="100" low="33" high="66" optimum="80" value="85"></meter>
  <meter class="px-meter" min="0" max="100" low="33" high="66" optimum="80" value="50"></meter>
  <meter class="px-meter" min="0" max="100" low="33" high="66" optimum="80" value="20"></meter>
</div>`,
        code: `<meter class="px-meter" min="0" max="100" low="33" high="66" optimum="80" value="85"></meter>`,
      },
    ],
    api: [[".px-meter", "class", "Styled native <meter>."]],
  },
  {
    slug: "toast",
    title: "Toast",
    category: "Data & Feedback",
    kind: "Web Component",
    summary:
      "Accessible aria-live toast region with imperative pxToast() helper.",
    examples: [
      {
        title: "Trigger Toasts",
        defaultOpen: true,
        preview: `<div class="row">
  <button type="button" class="px-btn" data-toast-tone="info">Info</button>
  <button type="button" class="px-btn" data-toast-tone="success">Success</button>
  <button type="button" class="px-btn" data-toast-tone="warning">Warning</button>
  <button type="button" class="px-btn" data-toast-tone="danger">Danger</button>
</div>`,
        code: `import { pxToast } from 'pxui';

pxToast({
  title: 'Saved',
  description: 'Changes written.',
  tone: 'success'
});`,
      },
    ],
    api: [["pxToast(opts)", "fn", "{ title, description, tone, duration }"]],
  },
  {
    slug: "scroll-area",
    title: "Scroll Area",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Theme-matched thin pixel scroll container with WebKit fallback.",
    examples: [
      {
        title: "Vertical Scroll Area",
        defaultOpen: true,
        preview: `<div class="px-scroll-area demo-scroll">
  <p class="demo-mt0">Line 1: Styled via scrollbar-color tokens.</p>
  <p>Line 2: Adapts across Cloud, Stone, and Wood (light &amp; dark).</p>
  <p>Line 3: Keeps native scrolling performance.</p>
  <p>Line 4: Zero JavaScript overhead.</p>
  <p class="demo-mb0">Line 5: End of scroll region.</p>
</div>`,
        code: `<div class="px-scroll-area" style="height: 200px; padding: 12px;">...</div>`,
      },
    ],
    api: [[".px-scroll-area", "class", "Thin themed overflow container."]],
  },
  {
    slug: "separator",
    title: "Separator",
    category: "Data & Feedback",
    kind: "CSS Primitive",
    summary: "Horizontal, vertical, and labeled section dividers.",
    examples: [
      {
        title: "Orientations & Label",
        defaultOpen: true,
        preview: `<div class="demo-stack-lg">
  <hr class="px-separator" />
  <div class="px-separator-label">OR</div>
  <div class="row demo-sep-row"><span>Left</span><div class="px-separator" role="separator" aria-orientation="vertical" data-orientation="vertical"></div><span>Right</span></div>
</div>`,
        code: `<hr class="px-separator" />
<div class="px-separator-label">OR</div>
<div class="px-separator" data-orientation="vertical"></div>`,
      },
    ],
    api: [
      [".px-separator", "class", "Horizontal or vertical divider."],
      [".px-separator-label", "class", "Centered label divider."],
    ],
  },

  {
    slug: "themes",
    title: "Themes",
    category: "Foundations",
    kind: "Foundation",
    summary: "Four themes (base, cloud, stone, wood) in light and dark mode.",
    examples: [
      {
        title: "Light Mode",
        defaultOpen: true,
        preview: `<div class="grid-2">
  <div data-px-theme="base" data-px-mode="light" class="demo-theme-tile"><strong class="px-display">Base</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="outline" data-size="sm">Outline</button></div></div>
  <div data-px-theme="cloud" data-px-mode="light" class="demo-theme-tile"><strong class="px-display">Cloud</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Accent</button></div></div>
  <div data-px-theme="stone" data-px-mode="light" class="demo-theme-tile"><strong class="px-display">Stone</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Moss</button></div></div>
  <div data-px-theme="wood" data-px-mode="light" class="demo-theme-tile"><strong class="px-display">Wood</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Amber</button></div></div>
</div>`,
        code: `<html data-px-theme="base" data-px-mode="light">...</html>`,
      },
      {
        title: "Dark Mode",
        preview: `<div class="grid-2">
  <div data-px-theme="base" data-px-mode="dark" class="demo-theme-tile"><strong class="px-display">Base</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="outline" data-size="sm">Outline</button></div></div>
  <div data-px-theme="cloud" data-px-mode="dark" class="demo-theme-tile"><strong class="px-display">Cloud</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Accent</button></div></div>
  <div data-px-theme="stone" data-px-mode="dark" class="demo-theme-tile"><strong class="px-display">Stone</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Moss</button></div></div>
  <div data-px-theme="wood" data-px-mode="dark" class="demo-theme-tile"><strong class="px-display">Wood</strong><div class="row demo-mt"><button class="px-btn" data-variant="primary" data-size="sm">Primary</button><button class="px-btn" data-variant="accent" data-size="sm">Amber</button></div></div>
</div>`,
        code: `<html data-px-theme="base" data-px-mode="dark">...</html>`,
      },
    ],
    api: [
      ["data-px-theme", "attr", "base | cloud (default) | stone | wood"],
      ["data-px-mode", "attr", "light | dark (defaults to system preference)"],
    ],
  },
  {
    slug: "dither",
    title: "Dither & Motion",
    category: "Foundations",
    kind: "Foundation",
    summary:
      "Pure-CSS pixel dither fills and 4-stage Bayer SVG mask reveal animation.",
    examples: [
      {
        title: "Dither Patterns",
        defaultOpen: true,
        preview: `<div class="grid-3">
  <div data-dither-box class="px-dither-25 demo-dither-tile">.px-dither-25</div>
  <div data-dither-box class="px-dither-50 demo-dither-tile">.px-dither-50</div>
  <div data-dither-box class="px-dither-dots demo-dither-tile">.px-dither-dots</div>
</div>
<div><button type="button" class="px-btn" data-size="sm" id="replay-dither">Replay Bayer Dither-In</button></div>`,
        code: `<div class="px-dither-50 px-dither-in">...</div>`,
      },
    ],
    api: [
      [".px-dither-25/50/75/dots", "class", "Pure-CSS dither patterns."],
      [".px-dither-in", "class", "Bayer mask reveal animation."],
      [".px-dither-backdrop", "class", "Ordered 50% Bayer overlay screen."],
      [".px-dither-shadow", "class", "Offset 1-bit dithered drop shadow."],
    ],
  },
  {
    slug: "split",
    title: "Split Pane",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Resizable 1px hairline tiling pane with pointer and keyboard resize.",
    examples: [
      {
        title: "Horizontal Hairline Split",
        defaultOpen: true,
        preview: `<div style="height: 200px;">
  <px-split ratio="38" min="20" max="80">
    <div slot="start" class="px-pane">
      <div class="px-pane-header"><span>Rack A</span><span class="px-muted">38%</span></div>
      <div class="px-pane-body">Drag the 1px center divider or focus it and press arrow keys. Double-click to reset.</div>
    </div>
    <div slot="end" class="px-pane">
      <div class="px-pane-header"><span>Inspector</span><span class="px-muted">62%</span></div>
      <div class="px-pane-body">Child borders collapse automatically against the hairline seam.</div>
    </div>
  </px-split>
</div>`,
        code: `<px-split ratio="38" min="20" max="80">
  <div slot="start" class="px-pane">...</div>
  <div slot="end" class="px-pane">...</div>
</px-split>`,
      },
    ],
    api: [
      ["ratio", "attr/prop", "Initial split percentage (default 34)."],
      ["orientation", "attr", "horizontal (default) | vertical"],
      ["min / max", "attr", "Clamp bounds in percent (default 18 / 82)."],
      ["px-resize", "event", "Fires with { ratio } when resized."],
    ],
  },
  {
    slug: "command",
    title: "Command Palette",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Keyboard-first command bar modal with instant filter and Bayer backdrop.",
    examples: [
      {
        title: "Trigger Command Palette",
        defaultOpen: true,
        preview: `<div class="row">
  <button type="button" class="px-btn" data-variant="primary" data-open="ex-command">Open Palette</button>
  <span class="px-meta px-muted">Or press Ctrl+K anywhere on this site.</span>
</div>
<px-command id="ex-command" placeholder="Run an action...">
  <button type="button" data-value="build" data-group="Task" data-shortcut="B">Run production build</button>
  <button type="button" data-value="clear" data-group="Log" data-shortcut="C">Clear telemetry stream</button>
  <button type="button" data-value="reset" data-group="Rack" data-shortcut="R">Reset all dials</button>
</px-command>`,
        code: `<px-command hotkey placeholder="Type a command...">
  <button type="button" data-value="build" data-group="Task" data-shortcut="B">Run build</button>
</px-command>`,
      },
    ],
    api: [
      ["hotkey", "attr", "Binds global Ctrl+K / Cmd+K toggle."],
      ["showModal() / close()", "method", "Opens or closes the palette."],
      ["px-select", "event", "Fires with { value, label, group }."],
    ],
  },
  {
    slug: "knob",
    title: "Rotary Knob",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Form-associated stepped pixel SVG rotary encoder with drag, wheel, and keyboard input.",
    examples: [
      {
        title: "Hardware Dials",
        defaultOpen: true,
        preview: `<div class="px-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 360px;">
  <div style="display: grid; place-items: center; padding: 14px 8px;">
    <px-knob label="Gain" min="-24" max="12" value="-3" step="1" unit="dB"></px-knob>
  </div>
  <div style="display: grid; place-items: center; padding: 14px 8px;">
    <px-knob label="Cutoff" min="80" max="16000" value="4200" step="100" unit="Hz"></px-knob>
  </div>
  <div style="display: grid; place-items: center; padding: 14px 8px;">
    <px-knob label="Mix" min="0" max="100" value="65" step="5" unit="%"></px-knob>
  </div>
</div>`,
        code: `<px-knob label="Gain" min="-24" max="12" value="-3" step="1" unit="dB"></px-knob>`,
      },
    ],
    api: [
      ["min / max / step / value", "attr/prop", "Numeric bounds and step increment."],
      ["unit / label", "attr", "Unit suffix and caption above dial."],
      ["px-change", "event", "Fires with { value } on drag, wheel, or key step."],
    ],
  },
  {
    slug: "fader",
    title: "Vertical Fader",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Form-associated vertical pixel-grid mixer fader with integer tick rail and notched cap.",
    examples: [
      {
        title: "Channel Strip Faders",
        defaultOpen: true,
        preview: `<div class="px-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 320px;">
  <div style="display: grid; place-items: center; padding: 12px 8px;">
    <px-fader label="CH 1" min="-48" max="6" value="-6" step="1" unit="dB"></px-fader>
  </div>
  <div style="display: grid; place-items: center; padding: 12px 8px;">
    <px-fader label="CH 2" min="-48" max="6" value="-12" step="1" unit="dB"></px-fader>
  </div>
  <div style="display: grid; place-items: center; padding: 12px 8px;">
    <px-fader label="MAIN" min="-48" max="6" value="0" step="1" unit="dB"></px-fader>
  </div>
</div>`,
        code: `<px-fader label="MAIN" min="-48" max="6" value="0" step="1" unit="dB"></px-fader>`,
      },
    ],
    api: [
      ["min / max / step / value", "attr/prop", "Numeric bounds and quantized step."],
      ["unit / label", "attr", "Unit suffix and channel caption."],
      ["px-change", "event", "Fires with { value } on drag, wheel, or keyboard step."],
    ],
  },
  {
    slug: "xy-pad",
    title: "XY Vector Pad",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "2D integer pixel-grid controller with live crosshair, notched reticle, and Arrow/HJKL navigation.",
    examples: [
      {
        title: "Filter Cutoff & Resonance",
        defaultOpen: true,
        preview: `<px-xy-pad label-x="CUT" label-y="RES" x="62" y="38" min-x="0" max-x="100" min-y="0" max-y="100" step="2"></px-xy-pad>`,
        code: `<px-xy-pad label-x="CUT" label-y="RES" x="62" y="38" step="2"></px-xy-pad>`,
      },
    ],
    api: [
      ["x / y", "attr/prop", "Current 2D coordinates."],
      ["min-x / max-x / min-y / max-y", "attr", "Axis bounds (default 0..100)."],
      ["px-change", "event", "Fires with { x, y } on drag or Arrow/HJKL step."],
    ],
  },
  {
    slug: "sparkline",
    title: "Pixel Sparkline",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Quantized pixel-lattice waveform and metric plot with Bresenham line, bar, and Bayer-dither area modes.",
    examples: [
      {
        title: "Dither Area & Discrete Bars",
        defaultOpen: true,
        preview: `<div style="display: grid; gap: 12px; max-width: 380px;">
  <px-sparkline label="DSP LOAD" unit="%" mode="area" cols="48" rows="16" min="0" max="100" values="18,24,22,35,44,41,58,64,52,61,70,66,54,48,56,62"></px-sparkline>
  <px-sparkline label="SPECTRUM" unit="dB" mode="bar" cols="32" rows="12" min="0" max="100" values="20,45,78,92,84,66,52,70,88,60,40,28,36,54,42,22"></px-sparkline>
</div>`,
        code: `<px-sparkline label="DSP LOAD" unit="%" mode="area" values="18,24,35,58,64,52,70"></px-sparkline>`,
      },
    ],
    api: [
      ["values", "attr", "Comma or space separated numeric samples."],
      ["mode", "attr", "area (default) | line | bar."],
      ["push(val)", "method", "Appends a live sample and shifts the window."],
    ],
  },
  {
    slug: "led-matrix",
    title: "LED Matrix",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Interactive pixel-grid dot matrix and step-sequencer pad aligned strictly to --px-unit.",
    examples: [
      {
        title: "Interactive 8×4 Step Pattern",
        defaultOpen: true,
        preview: `<px-led-matrix cols="8" rows="4" cell-size="5" interactive active-col="2" pattern="10001000001000101010101001010010"></px-led-matrix>`,
        code: `<px-led-matrix cols="8" rows="4" interactive pattern="10001000001000101010101001010010"></px-led-matrix>`,
      },
    ],
    api: [
      ["cols / rows / cell-size", "attr", "Grid dimensions and cell size in --px-unit multiples."],
      ["interactive / active-col", "attr", "Enables click-drag painting and playhead highlight."],
      ["px-change", "event", "Fires with { col, row, active, pattern }."],
    ],
  },
  {
    slug: "meter-bar",
    title: "Segmented Meter",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "Discrete LED/VU segmented bar graph with warning, hot, and peak-hold zones.",
    examples: [
      {
        title: "Stereo Output Levels",
        defaultOpen: true,
        preview: `<div style="display: grid; gap: 10px; max-width: 420px;">
  <px-meter-bar label="CH-L" value="64" peak="82" segments="24" unit="%"></px-meter-bar>
  <px-meter-bar label="CH-R" value="88" peak="96" segments="24" unit="%"></px-meter-bar>
</div>`,
        code: `<px-meter-bar label="CH-L" value="64" peak="82" segments="24" unit="%"></px-meter-bar>`,
      },
    ],
    api: [
      ["value / peak / max", "attr/prop", "Current level, peak-hold marker, and ceiling."],
      ["segments", "attr", "Discrete segment count (4–48, default 20)."],
      ["warn / hot", "attr", "Warning and hot threshold percentages (70 / 90)."],
    ],
  },
  {
    slug: "log-view",
    title: "Log View",
    category: "Workbench & Instruments",
    kind: "Web Component",
    summary: "High-density hairline event inspector with level filtering and live search.",
    examples: [
      {
        title: "Telemetry Stream",
        defaultOpen: true,
        preview: `<div style="height: 200px;">
  <px-log-view>
    <template data-log data-time="16:04:01" data-level="info" data-tag="dsp">Audio graph initialized at 48kHz / 24-bit</template>
    <template data-log data-time="16:04:02" data-level="warn" data-tag="buf">Buffer headroom dropped to 128 samples</template>
    <template data-log data-time="16:04:04" data-level="err" data-tag="io">Clock sync drift exceeded 0.4ms threshold</template>
  </px-log-view>
</div>`,
        code: `<px-log-view>
  <template data-log data-time="16:04:01" data-level="info" data-tag="dsp">Audio graph ready</template>
</px-log-view>`,
      },
    ],
    api: [
      ["push({ time, level, tag, message })", "method", "Appends a live log entry."],
      ["clear()", "method", "Empties the log stream."],
    ],
  },
  {
    slug: "hairline-grid",
    title: "Hairline Grid & Shell",
    category: "Workbench & Instruments",
    kind: "CSS Primitive",
    summary: "Edge-to-edge tiled grid primitives (.px-shell, .px-grid-flush, .px-pane, .px-bar, .px-status-bar) locked to --px-unit.",
    examples: [
      {
        title: "Edge-to-Edge Tiled Layout",
        defaultOpen: true,
        preview: `<div class="px-pane" style="max-width: 560px;">
  <div class="px-pane-header">
    <span>Workspace Shell</span>
    <span class="px-muted">3 cols · flush</span>
  </div>
  <div class="px-grid-flush" data-cols="3">
    <div class="px-cell" data-pad="sm">
      <div class="px-meta px-muted">CPU</div>
      <strong class="px-display">24%</strong>
    </div>
    <div class="px-cell" data-pad="sm">
      <div class="px-meta px-muted">MEM</div>
      <strong class="px-display">4.2G</strong>
    </div>
    <div class="px-cell" data-pad="sm">
      <div class="px-meta px-muted">LAT</div>
      <strong class="px-display">1.8ms</strong>
    </div>
  </div>
  <div class="px-status-bar" style="border: 0; border-top: var(--px-bw, var(--px-unit, 2px)) solid var(--px-border);">
    <span class="px-status-item" data-tone="accent">ONLINE</span>
    <span class="px-status-item" data-push>PIXEL-LOCKED</span>
  </div>
</div>`,
        code: `<div class="px-shell">
  <div class="px-bar"><span>App Header</span><span>v1.0</span></div>
  <div class="px-grid-flush" data-cols="3">
    <div class="px-cell">Pane A</div>
    <div class="px-cell">Pane B</div>
    <div class="px-cell">Pane C</div>
  </div>
  <div class="px-status-bar">
    <span class="px-status-item" data-tone="accent">READY</span>
  </div>
</div>`,
      },
    ],
    api: [
      [".px-shell", "class", "Full-height outer hairline rail container."],
      [".px-grid / .px-grid-flush", "class", "Zero-double-border hairline grid; supports data-cols=\"2|3|4\"."],
      [".px-stack-flush / .px-bar / .px-cell", "class", "Composable vertical seams, flush bars, and padded grid cells."],
      ["data-px-unit", "attr", "1 | 2 | 3 | 4 — sets global --px-unit and border width --px-bw."],
    ],
  },
  {
    slug: "tactile",
    title: "Tactile Audio & Grid Nav",
    category: "Workbench & Instruments",
    kind: "Foundation",
    summary: "Zero-dependency Web Audio micro-clicks (data-px-sound) and spatial keyboard navigation (data-px-nav=\"grid\").",
    examples: [
      {
        title: "Spatial Grid Navigation (Arrows or H/J/K/L)",
        defaultOpen: true,
        preview: `<div class="px-grid" data-px-nav="grid" style="grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 420px;">
  <button type="button" class="px-btn" data-variant="ghost">A1</button>
  <button type="button" class="px-btn" data-variant="ghost">A2</button>
  <button type="button" class="px-btn" data-variant="ghost">A3</button>
  <button type="button" class="px-btn" data-variant="ghost">A4</button>
  <button type="button" class="px-btn" data-variant="ghost">B1</button>
  <button type="button" class="px-btn" data-variant="ghost">B2</button>
  <button type="button" class="px-btn" data-variant="ghost">B3</button>
  <button type="button" class="px-btn" data-variant="ghost">B4</button>
</div>`,
        code: `<html data-px-sound="on">
  <div class="px-grid" data-px-nav="grid">...</div>
</html>`,
      },
    ],
    api: [
      ["data-px-sound=\"on\"", "attr", "Enables procedural Web Audio feedback on <html>."],
      ["data-px-nav=\"grid\"", "attr", "Enables Arrow + HJKL spatial focus traversal inside any grid."],
    ],
  },
];
