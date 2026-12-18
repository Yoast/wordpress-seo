# Accessibility

Yoast SEO is used by millions of people. Many of them rely on a keyboard, a screen reader, magnification, voice control, or other assistive technology to work in WordPress.
We believe everyone should be able to use the plugin’s interfaces. If an accessibility problem prevents someone from doing that, we treat it as a bug.

This page explains our accessibility goals, how we build and test for accessibility, and how to contact us if you run into a barrier.

## Our priorities

The focus of this repository is on the Yoast interfaces people use in the WordPress admin and editors:

- The Yoast SEO metabox and sidebar in the block editor, the classic editor, and the Elementor editor.
- The SEO and readability analysis results, and the search and social previews.
- The Yoast SEO settings, dashboard, tools, and other admin screens.
- Notices, modals, and other overlays the plugin adds to WordPress.

Our goals:

- **Consistency with WordPress:** we aim to meet WCAG 2.2 at level AA, the same target as the [WordPress accessibility coding standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/accessibility/), and we follow the guidance of the [WordPress Accessibility Team](https://make.wordpress.org/accessibility/). This way, Yoast SEO works the same as the rest of the WordPress admin for people who use assistive technology.
- **Keyboard support:** every feature works with a keyboard alone, and focus is always visible and logically ordered.
- **Assistive technology:** controls have accessible names, roles, and states, and dynamic changes are announced where relevant.
- **Right-to-left languages:** layouts work in RTL locales as well as LTR.

## Supported environments

Yoast SEO runs inside WordPress, so its accessibility also depends on WordPress core, your theme, and other plugins like Elementor. In the Elementor editor, we're responsible for the Yoast SEO panel; the rest of the editor interface is Elementor's.

- **WordPress:** the latest two major versions, the same versions we officially support (see [`CONTRIBUTING.md`](./CONTRIBUTING.md#supported-environment)).
- **Browsers we test with:** Chrome, Firefox, and Edge on macOS, Windows, and Linux, and Safari on macOS.

If you hit a barrier in a combination that isn't listed, please report it.

## Known barriers

For known accessibility issues, see the [open issues labelled `Yoast: Accessibility`](https://github.com/Yoast/wordpress-seo/issues?q=is%3Aissue+is%3Aopen+label%3A%22Yoast%3A+Accessibility%22).

## Our component library

Most new Yoast SEO interfaces are built with our shared React component library, [`@yoast/ui-library`](../packages/ui-library). Each component is developed and documented in [Storybook](https://ui-library.yoast.com/), which also serves as its accessibility check:

- **Automated checks:** the Storybook [accessibility addon](https://storybook.js.org/addons/@storybook/addon-a11y) runs axe-core checks against every story and lists violations in its **Accessibility** panel.
- **RTL preview:** a toolbar toggle renders each story right-to-left.
- **Component docs:** where a component has specific accessibility needs, its Storybook docs explain them, for example how to label a checkbox that has no visible label.

These checks run when someone opens Storybook. They aren't part of CI.

To run Storybook locally:

```sh
yarn workspace @yoast/ui-library storybook
```

## Expectations for contributors

Accessibility is part of the definition of done for any change to the user interface. When you contribute:

- **Use semantic HTML first.** Use native elements (`button`, `a`, `label`, `fieldset`) before adding ARIA. Use ARIA only when no native element does the job.
- **Prefer the shared UI library.** Components in [`packages/ui-library`](../packages/ui-library) already handle focus, labelling, and RTL. Reuse them rather than building custom widgets.
- **Run the linter.** Our ESLint config ([`packages/eslint`](../packages/eslint)) includes the recommended [`eslint-plugin-jsx-a11y`](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y) rules. Among other things, they flag invalid or misspelled ARIA attributes, wrong ARIA values, invalid roles, roles missing their required attributes, and redundant roles. `yarn lint` must pass. Don't disable these rules to get a change through. If a rule really doesn't apply, explain why in a comment next to the disable. These rules only check JSX: they don't cover PHP-rendered markup, and they can't tell whether a label actually makes sense, so manual testing still matters.
- **Check components in Storybook.** For any UI library component you add or change, add or update its stories, then make sure the Accessibility panel shows no violations and the RTL view looks right. See [Our component library](#our-component-library).
- **Test it yourself.** Test your change with a keyboard only and, where possible, with a screen reader. Check colour contrast, zoom up to 200%, and text in RTL languages.
- **Describe it in your PR.** In the test instructions, describe any accessibility impact and how to verify it.

## Reporting an accessibility barrier

If something in Yoast SEO is hard or impossible to use with your setup, please let us know:

1. Search the [existing issues](https://github.com/Yoast/wordpress-seo/issues) to see if it has already been reported.
2. Open a [bug report](https://github.com/Yoast/wordpress-seo/issues/new/choose) and say in the title that it's an accessibility issue.
3. Include, where you can:
   - the screen or feature where it happens;
   - what you tried to do and what happened instead;
   - your browser, operating system, and any assistive technology you use, with versions;
   - your WordPress and Yoast SEO versions.

You don't need to know about accessibility standards or how to fix the problem. Just tell us what you were trying to do and what stopped you.

If you'd rather not report on GitHub, you can contact [Yoast support](https://yoast.com/help/support/) instead. That page explains the options for the free plugin and for Premium. Everyone can also use the [WordPress.org support forums](https://wordpress.org/support/plugin/wordpress-seo).

If the barrier is in WordPress itself rather than in Yoast SEO, for example in the block editor or a core admin screen, please report it to WordPress, following the Accessibility Team's [guide to reporting issues](https://make.wordpress.org/accessibility/handbook/get-involved/reporting-issues/).

**Security issues** do not belong in public issues. Please follow our [security program](https://yoast.com/security-program/) instead.

## Ownership and response

- **Owner:** the Yoast SEO plugin team is responsible for accessibility reports.
- **Triage:** we review new reports as soon as our capacity allows, and label them `Yoast: Accessibility`.
- **Prioritisation:** we decide internally which issues to fix first, based on our priority standards.

## Maintaining this page

The Yoast SEO plugin team maintains this page.

Last reviewed: December 2026
