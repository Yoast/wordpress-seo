# Changelog

## 4.8.0

### Enhancements:

* Adds the `--yst-button-ai-secondary-background` and `--yst-button-ai-secondary-hover-background` CSS variables to change the background of the `ai-secondary` button. [#23880](https://github.com/Yoast/wordpress-seo/pull/23880)

### Bugfixes:

* Fixes a bug where the `ai-secondary` button showed the background of its container instead of white when it was placed on a non-white background. [#23880](https://github.com/Yoast/wordpress-seo/pull/23880)

### Non user facing:

* Bumps `@yoast/eslint-config` to version `8.4.0` from `8.3.0`. [#23838](https://github.com/Yoast/wordpress-seo/pull/23838)
* Upgrades Storybook from 7 to 8. [#23853](https://github.com/Yoast/wordpress-seo/pull/23853)

## 4.7.0

### Enhancements:

* Adds the `ContentTabs` component and its sub-components. [#23572](https://github.com/Yoast/wordpress-seo/pull/23572) [#23608](https://github.com/Yoast/wordpress-seo/pull/23608)
* Adds an accordion mode to `ContentTabs`, which turns the tabs into an accordion when the component is narrower than `accordionBreakpoint`. [#23710](https://github.com/Yoast/wordpress-seo/pull/23710)
* Adds a `useIsNarrowerThan` hook that tracks whether an element is narrower than a given width. [#23710](https://github.com/Yoast/wordpress-seo/pull/23710)
* Adds `Table.CheckboxHeader` and `Table.CheckboxCell` sub-components to the `Table` element. [#23573](https://github.com/Yoast/wordpress-seo/pull/23573) [#23608](https://github.com/Yoast/wordpress-seo/pull/23608)
* Adds a `Table.ImageCell` sub-component that renders a thumbnail, and a placeholder when no image source is given. [#23574](https://github.com/Yoast/wordpress-seo/pull/23574) [#23608](https://github.com/Yoast/wordpress-seo/pull/23608)
* Adds a `Table.Pagination` sub-component to the `Table` element. [#23632](https://github.com/Yoast/wordpress-seo/pull/23632)

### Bugfixes:

* Fixes a bug where `TooltipWithContext` threw an error when its tooltip element was not rendered. [#23051](https://github.com/Yoast/wordpress-seo/pull/23051)

### Other:

* Widens the `react` and `react-dom` peer-dependency range to also allow React 19. [#23562](https://github.com/Yoast/wordpress-seo/pull/23562)

### Non user facing:

* Bumps `@yoast/eslint-config` to version `8.3.0` from `8.1.0`. [#23576](https://github.com/Yoast/wordpress-seo/pull/23576)

## 4.6.0

### Enhancements:

* Exposes the sparkles gradient icon and decouples the gradient border styling. [#23205](https://github.com/Yoast/wordpress-seo/pull/23205)
* Adds `yst-mt-2` spacing to the `TextField` description. [#23233](https://github.com/Yoast/wordpress-seo/pull/23233)
* Adds a `Divider` element and a `SidebarNavigation.MenuItemWithLimiter` component. [#23343](https://github.com/Yoast/wordpress-seo/pull/23343)
* Adds support for using the `TextareaField` without a label. [#23534](https://github.com/Yoast/wordpress-seo/pull/23534)

### Bugfixes:

* Fixes a bug where a table's row separator was not rendered next to a taller cell in Firefox. [#23387](https://github.com/Yoast/wordpress-seo/pull/23387)
* Fixes a bug where the text color of the `ai-primary` and `ai-secondary` button variants would change to the browser's default visited-link color when the button was rendered as a link. [#23567](https://github.com/Yoast/wordpress-seo/pull/23567)

### Other:

* Improves the tooltip arrow styling to avoid conflicting style sheets. [#23205](https://github.com/Yoast/wordpress-seo/pull/23205)

### Non user facing:

* Switches Heroicons imports to individual ESM paths, to reduce the plugin bundle size. [#23292](https://github.com/Yoast/wordpress-seo/pull/23292)
* Replaces deprecated `defaultProps` with ES6 default parameters across components, for React 19 compatibility. [#23317](https://github.com/Yoast/wordpress-seo/pull/23317)
* Adds a React render smoke test that mounts every component, runs in CI on React 18.3 and 19.2. [#23320](https://github.com/Yoast/wordpress-seo/pull/23320)
* Makes `SidebarNavigation.Sidebar` pass extra props to the `nav` element, so the navigation landmark can be named via `aria-label`. [#23333](https://github.com/Yoast/wordpress-seo/pull/23333)

## 4.5.0

### Enhancements:

* Adds support to change the icons for the Toggle component. [#22890](https://github.com/Yoast/wordpress-seo/pull/22890)
* Adds the ImageSelect component. [#22580](https://github.com/Yoast/wordpress-seo/pull/22580) [#22911](https://github.com/Yoast/wordpress-seo/pull/22911)
* Adds a new `ModalNotification` component with focus trapping, Escape key dismissal, and focus restoration for interactive notifications. [#22939](https://github.com/Yoast/wordpress-seo/pull/22939)
* Adds two Button variants for AI features and improves button icons accessibility. [#22692](https://github.com/Yoast/wordpress-seo/pull/22692) [#22580](https://github.com/Yoast/wordpress-seo/pull/22580)
* Adds the ScoreIcon component. [#22963](https://github.com/Yoast/wordpress-seo/pull/22963)
* Improves Toast component accessibility and documentation. [#22978](https://github.com/Yoast/wordpress-seo/pull/22978)
* Updates position classes yst-left-0/yst-right-0 with logical properties yst-start-0/yst-end-0 in the ModalNotification component for correct RTL positioning. [#22960](https://github.com/Yoast/wordpress-seo/pull/22960)

### Bugfixes:

* Fixes a bug where link buttons would be outlined on mouse click when using tertiary buttons and links.  [#22796](https://github.com/Yoast/wordpress-seo/pull/22796)

### Other:

* Applies `Table.Head` background color styling to the header cell instead of the row. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)
* Applies striped table row styling on the cell, instead of the row. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)
* Adds support to add styling to the progress indicator for the progress bar component. [#22720](https://github.com/Yoast/wordpress-seo/pull/22720)

### Non user facing:

* Adds the AI variant to the Badge component. [#22717](https://github.com/Yoast/wordpress-seo/pull/22717)
* Bumps `@yoast/tailwindcss-preset` to version `2.6.0` from `2.5.0`. [#23045](https://github.com/Yoast/wordpress-seo/pull/23045)

## 4.4.0

### Enhancements:

* Adds two button variants for AI features and improves button icons accessibility.  [#22692](https://github.com/Yoast/wordpress-seo/pull/22692)
* Adds the `ai` variant to the Badge component. [#22717](https://github.com/Yoast/wordpress-seo/pull/22717)
* Adds support to add styling to the progress indicator for the progress bar component. [#22720](https://github.com/Yoast/wordpress-seo/pull/22720)
* Adds the ImageSelect component. [#22580](https://github.com/Yoast/wordpress-seo/pull/22580)

### Bugfixes:

* Fixes a bug where table backgrounds would expand beyond the rounded corners in Firefox. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)
* Fixes a bug where link buttons would be outlined on mouse click when using tertiary buttons and links.  [#22796](https://github.com/Yoast/wordpress-seo/pull/22796)

### Other:

* Removes unused `Table.Cell` prop `variant` from definition. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)
* Applies `Table.Head` background color styling to the header cell instead of the row. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)
* Applies striped table row styling on the cell, instead of the row. [#22709](https://github.com/Yoast/wordpress-seo/pull/22709)


## 4.3.0

### Enhancements:
* Adds support to add steps to the stepper as a prop. [#22151](https://github.com/Yoast/wordpress-seo/pull/22151)
* Adds support to remove steps. [#22151](https://github.com/Yoast/wordpress-seo/pull/22151)
* Adds support to custom progress bar as a prop. [#22151](https://github.com/Yoast/wordpress-seo/pull/22151)
* Adds `success` and `error` variants to the Badge component. [#22374](https://github.com/Yoast/wordpress-seo/pull/22374)
* Adds support for optional label for checkbox components. [#22372](https://github.com/Yoast/wordpress-seo/pull/22372)

### Bugfixes:
* Adds supprt for collapsable history to the `Sidebar navigation` context. [#22681](https://github.com/Yoast/wordpress-seo/pull/22681)

### Other:
* Re-arranges the stepper elements rendering order to avoid specifying their z-index. [#22235](https://github.com/Yoast/wordpress-seo/pull/22235)

### Non user facing:
* Allows anyone interested in our `FeatureUpsell` to switch between the upsell and non-upsell state. [#20263](https://github.com/Yoast/wordpress-seo/pull/20263)
* Bumps `@yoast/eslint-config` to version `8.1.0` from `8.0.0`. [#22256](https://github.com/Yoast/wordpress-seo/pull/22256)
* Adds stories to custom step, custom progress bar and steps as a prop. [#22151](https://github.com/Yoast/wordpress-seo/pull/22151)
* Improves the popover component in the UI library. [#22326](https://github.com/Yoast/wordpress-seo/pull/22326)

## 4.2.0

### Enhancements:
* Adds a `useKeydown` hook to handle the `keydown` event listener subscription. [#21870](https://github.com/Yoast/wordpress-seo/pull/21870)
* Adds a `TooltipContainer` component to provide a11y functionality around the Tooltip element. [#21870](https://github.com/Yoast/wordpress-seo/pull/21870)
* Adds a new `Table` property `variant` to support a `minimal` style. [#21951](https://github.com/Yoast/wordpress-seo/pull/21951)
* Exposes the `Modal.Panel`' close button as `Modal.CloseButton` to support styling overrides via its `className` prop. [#21984](https://github.com/Yoast/wordpress-seo/pull/21984)
* Improves the RTL support. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)
* Upgrades the Root reset styling to match the Tailwind v3.4.16 preflight style. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)
* Adds optional `onClear` to the Autocomplete to support detecting of the difference between a `null` value and the user clearing the value. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)
* Improves the RTL support in the Pagination component to always have the LTR direction. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)

### Bugfixes:
* Fixes a bug where the Autocomplete would have an empty trailing space after the input, which would especially show when using `nullable`. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)
* Fixes a bug where the Tooltip would be positioned wrong when using a RTL language. [#21870](https://github.com/Yoast/wordpress-seo/pull/21870)

### Other:
* Fixes a bug in the storybook where the RTL styling would not affect the dialogs. [#21909](https://github.com/Yoast/wordpress-seo/pull/21909)
* Improves contrast of default text color in `Table.Cell`. [#21916](https://github.com/Yoast/wordpress-seo/pull/21916)

## 4.1.0

### Enhancements:
* Improves styling of Autocomplete disabled state. [#21321](https://github.com/Yoast/wordpress-seo/pull/21321)
* Adds a `Toast` element. [#21407](https://github.com/Yoast/wordpress-seo/pull/21407)

### Bugfixes:
* Removes the 100% height styling from the Autocomplete `.yst-autocomplete__button` class. [#21323](https://github.com/Yoast/wordpress-seo/pull/21323)

## 4.0.0

### Enhancements:
* Replaces peer dependency `@wordpress/element:^4.1.1` (containing `react:^17.0.2`) with `react:^18.2.0`. [#20944](https://github.com/Yoast/wordpress-seo/pull/20944)
* Now compatible with the latest two stable versions of actively maintained browsers, through the usage of browserslist config. [#20944](https://github.com/Yoast/wordpress-seo/pull/20944)
* Adds a new "extra-large" value for the `Button` property `size`, re-aligning the entire sizing scale. [#21121](https://github.com/Yoast/wordpress-seo/pull/21121)
* Changes focus styles to use outline styling for anchors, buttons and inputs. [#21121](https://github.com/Yoast/wordpress-seo/pull/21121)
* Changes border styles to use box-shadow styling for buttons and inputs. [#21121](https://github.com/Yoast/wordpress-seo/pull/21121)
* Adds support for disabled styling in `Autocomplete` component. [#21129](https://github.com/Yoast/wordpress-seo/pull/21129)
* Adds a `Tooltip` element.  [#21197](https://github.com/Yoast/wordpress-seo/pull/21197)
* Adds `reset` as valid value of `type`, in the `Button` element. [#21309](https://github.com/Yoast/wordpress-seo/pull/21309)

### Bugfixes:
* Fixes a bug where the `Textarea` element did not use the `cols` default. [#20944](https://github.com/Yoast/wordpress-seo/pull/20944)
* Fixes a bug where the `TextInput` with type `date` would span 2 lines in Chrome, by removing our placeholder and icon overrides. [#21187](https://github.com/Yoast/wordpress-seo/pull/21187)
* Fixes a bug where the background of the `Autocomplete` element would not be applied to the full width of the element. [#21173](https://github.com/Yoast/wordpress-seo/pull/21173)

## 3.3.0

### Enhancements:
* Adds support for readonly and disabled styling in `Textarea` component. [#21008](https://github.com/Yoast/wordpress-seo/pull/21008)
* Adds styling and placeholder to date type of `TextInput` component. [#21008](https://github.com/Yoast/wordpress-seo/pull/21008)

### Bugfixes:
* Adds missing button type to the Notifications' dismiss button. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)
* Adds missing button type to the SidebarNavigation MenuItem' button. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)
* Adds missing button type to the SidebarNavigation Mobile' open and close buttons. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)
* Adds missing button type to the Autocomplete' clear selection button. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)
* Adds missing button type to the TagInput' remove tag button. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)
* Fixes a bug where a longer text for the `selectLabel` value would cause alignment issues in the `FileInput` element. [#21054](https://github.com/Yoast/wordpress-seo/pull/21054)
* Adds missing button type to the FileImport' abort button. [#20920](https://github.com/Yoast/wordpress-seo/pull/20920)

## 3.2.1

### Bugfixes:

* Fixes a bug in the `FileInput` element where the `onChange` callback would sometimes retrieve an unexpected `File` instead of the intended change event. This introduces an `onDrop` callback to retrieve the drop event containing the dropped files. [#20646](https://github.com/Yoast/wordpress-seo/pull/20646)
* Fixes a bug in the `FileImport` component where drag-and-drop would not provide the uploaded file and throw an error instead. [#20646](https://github.com/Yoast/wordpress-seo/pull/20646)

## 3.2.0

### Enhancements:
* Increases the z-index of the AutoSuggest component. [#20349](https://github.com/Yoast/wordpress-seo/pull/20349)
* Adds a Container to the Modal. It has a Header, Content and Footer. The Content can overflow. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Adds the `initialFocus` prop to the modal context. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Adds `className` and prop spreading to the Notifications, applying it to the internal `aside`. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Adds a Pagination component. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Changes the Notification `title` prop to be optional. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Adds a SkeletonLoader element. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Fixes a bug where the Notification `onDismiss` would not be a function by default. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Adds a `tertiary` variant to the Button. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Updates minimum `@headlessui/react` dependency from `1.7.7` to `1.7.8`. [#19759](https://github.com/Yoast/wordpress-seo/pull/19759)
* Adds Paper element. [#20359](https://github.com/Yoast/wordpress-seo/pull/20359)
* Add a clear button to nullable autocomplete field. [#20496](https://github.com/Yoast/wordpress-seo/pull/20496)

### Bugfixes:
* Fixes a bug where the Notifications max width and height would not handle scrolling properly. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Fixes a bug where the Modal overlay would not handle scrolling properly. [#20546](https://github.com/Yoast/wordpress-seo/pull/20546)
* Fixes the default color for placeholder and removed placeholder color styles from components css files. [#20433](https://github.com/Yoast/wordpress-seo/pull/20433)
* Fixes a bug where box shadow would be missing when using autocomplete field. [#20501](https://github.com/Yoast/wordpress-seo/pull/20501)
* Adds the missing dependency on `@reduxjs/toolkit` explicitly. [8a4252d](https://github.com/Yoast/wordpress-seo/commit/8a4252d6d99e09d09af6e5c2a9bfe0bdd57dcf88)

## 3.1.0

* Improves the focus style of anchors by making it more pronounced. This affects: all anchors within the `yst-root` and `yst-validation-message` classes as well as the `Link` and `SidebarNavigation.SubmenuItem` components. And lastly, the `Button` element, if rendered `as` an anchor. [#19535](https://github.com/Yoast/wordpress-seo/pull/19535)
* Removes the `TagInput` _tabindex_ override. [#19535](https://github.com/Yoast/wordpress-seo/pull/19535)
* Adds `openButtonId` and `closeButtonId` props to the _SidebarNavigation.Mobile_ component. [#19646](https://github.com/Yoast/wordpress-seo/pull/19646)
* Adds focus to radio buttons with `inline-block` variant. [#19633](https://github.com/Yoast/wordpress-seo/pull/19633)
* Notifications will now provide vertical scrolling if the content does not fit. [#19658](https://github.com/Yoast/wordpress-seo/pull/19658)
* Uses `forwardRef` for the `Modal` component to get a references of the `Dialog` DOM node, necessary to move keyboard focus on it. [#19652](https://github.com/Yoast/wordpress-seo/pull/19652)
* Increases the contrast of the `Toggle`. [#19608](https://github.com/Yoast/wordpress-seo/pull/19608)
* Adds `aria-label` support for `label` in `ToggleField` component. [#19536](https://github.com/Yoast/wordpress-seo/pull/19536)
* Improves accessibility for mobile navigation by changing style of menu open and close button, and the default screen reader text of that component. [#19604](https://github.com/Yoast/wordpress-seo/pull/19604)
* Adds the ability to use xs text format for `title` elements [#19592](https://github.com/Yoast/wordpress-seo/pull/19592)
* Exports the `useNavigationContext` hook for when you use the `SidebarNavigation`. [#19497](https://github.com/Yoast/wordpress-seo/pull/19497)
* Adds the ability to clear a tag input field by using the `ctrl + backspace` keyboard shortcut. [#19589](https://github.com/Yoast/wordpress-seo/pull/19589)

## 3.0.0 (2022-12-15)

### Breaking changes:
* Adds the need for the `Modal.Panel` component to be rendered inside the `Modal` [component](https://ui-library.yoast.com/?path=/docs/2-components-modal--factory) to give more control over the modal panel.
* Removes `error` and `isError` prop support on `Select` [element](https://ui-library.yoast.com/?path=/docs/1-elements-select--factory), `Autocomplete` [element](https://ui-library.yoast.com/?path=/docs/1-elements-autocomplete--factory) and all `*Field` components, ie. the `TextField` [component](https://ui-library.yoast.com/?path=/docs/2-components-text-field--factory), in favour of a more flexible `validation` prop which supports additional `info`, `warning` and `success` variants.

### New components:
* Introduces the `Autocomplete` [element](https://ui-library.yoast.com/?path=/docs/1-elements-autocomplete--factory) and `AutocompleteField` [component](https://ui-library.yoast.com/?path=/docs/2-components-autocomplete-field--factory) for a queryable select interface.
* Introduces the `Card` [component](https://ui-library.yoast.com/?path=/docs/2-components-card--factory).
* Introduces the `ChildrenLimiter` [component](https://ui-library.yoast.com/?path=/docs/2-components-children-limiter--factory) for restricting and expanding its sub-component.
* Introduces the `FeatureUpsell` [component](https://ui-library.yoast.com/?path=/docs/2-components-feature-upsell--factory) for upselling features by wrapping its sub-components.
* Introduces the `Notifications` [component](https://ui-library.yoast.com/?path=/docs/2-components-notifications--factory) for displaying toast notifications.
* Introduces the `SidebarNavigation` [component](https://ui-library.yoast.com/?path=/docs/2-components-sidebar-navigation--factory) for displaying sidebar navigation with mobile support.
* Introduces the `TagInput` [element](https://ui-library.yoast.com/?path=/docs/1-elements-tag-input--factory) and `TagField` [component](https://ui-library.yoast.com/?path=/docs/2-components-tag-field--factory) for a richer interface for ie. comma separated list inputs.
* Introduces the `Code` [element](https://ui-library.yoast.com/?path=/docs/1-elements-code--factory) for displaying code snippets.
* Introduces the `ErrorBoundary` [element](https://ui-library.yoast.com/?path=/docs/1-elements-error-boundary--factory) for catching unforeseen errors in the component tree and displaying a fallback UI.
* Introduces the `FileInput` [element](https://ui-library.yoast.com/?path=/docs/1-elements-file-input--factory) for a richer interface for `type="file"` inputs.
* Introduces the `Table` [element](https://ui-library.yoast.com/?path=/docs/1-elements-table--factory).
* Introduces the `ValidationIcon` and `ValidationMessage` elements for diplaying icons and text based on a validation variant.

### Other changes:
* Adds `disabled` prop support to the `CheckboxGroup` [component](https://ui-library.yoast.com/?path=/docs/2-components-checkbox-group--factory).
* Adds new `selected` and `aborted` status to the `FileImport` [component](https://ui-library.yoast.com/?path=/docs/2-components-file-import--factory).
* Adds `labelSuffix` prop support to various `*Field` components for displaying nodes next to label elements.
* Adds an export for the `VALIDATION_VARIANTS` and `VALIDATION_ICON_MAP` constants which hold supported validation variants and their associated icons.
* Adds `size` prop support to the `Badge` [element](https://ui-library.yoast.com/?path=/docs/1-elements-badge--factory).
* Adds `children`  prop support to the `Label` [element](https://ui-library.yoast.com/?path=/docs/1-elements-label--factory).
* Adds `children` prop support to the `Select` [element](https://ui-library.yoast.com/?path=/docs/1-elements-select--factory) and `Autocomplete` [element](https://ui-library.yoast.com/?path=/docs/1-elements-select--factory) for rendering options as children instead of via the `options` prop.
* Introduces various [hooks](https://ui-library.yoast.com/?path=/docs/other-exports-hooks--page).

&nbsp;

## 2.1.2 (2022)

No changelog before this version.
