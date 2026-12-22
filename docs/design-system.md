# Spendora web design system

Use this guide when planning, implementing or reviewing an approved UI change in `spendora-web`. Follow the repository's `AGENTS.md` and the relevant guides in `docs/forms.md`, `docs/state.md` and `docs/http.md`. These decisions do not authorize a new screen, component, theme implementation or dependency.

## Design baseline

- Use Spanish (es-ES) for visible text, accessible names and the document language. Use English identifiers. Format amounts in EUR and retain the meaning and precision of the API data.
- Keep equivalent actions, labels, states and financial meanings consistent across features. Start from the nearest existing screen. Update this guide with approved design decisions before propagating a new pattern.
- Use Tailwind CSS for layout, spacing, sizing and responsive behavior. Use DaisyUI for component styling and semantic colors. Use Angular CDK for dialog and overlay behavior. Keep the existing stack. Defer additional UI libraries until a specific approved requirement warrants one.
- Use `src/styles.css` as the global entry point. Keep theme definitions centralized. Extract themes, typography or reusable utilities into imported stylesheets as they grow. Keep custom CSS local when it belongs to a single component. Avoid empty files, arbitrary per-screen colors, duplicated global rules and unnecessary `!important`.

## Themes from the first screen

Offer **Claro**, **Oscuro** and **Sistema**. Keep the saved preference separate from the resolved light or dark theme.

| Preference | Expected behavior |
| --- | --- |
| Claro | Keep the light theme even when the operating system switches to dark. |
| Oscuro | Keep the dark theme even when the operating system switches to light. |
| Sistema | Follow the current system preference and subsequent changes. |

- Use the system preference when there is no saved choice or the saved value is invalid. Persist only the non-sensitive theme choice in `localStorage`. If storage is unavailable, keep the current choice in memory and leave the UI usable.
- Apply the resolved theme through `data-theme` on the document root so the page, CDK overlays, menus and dialogs share it. Update chart colors when the theme changes. Preserve open forms, navigation and the selected period.
- Check initial rendering and reload for an unintended flash of the opposite theme. Ensure readable text, borders, active states and focus indicators on every surface.

## Color and financial meaning

Use semantic utilities such as `btn btn-primary`, `bg-base-100` and `text-base-content`. Define their actual values once per theme.

| Role | Intended use |
| --- | --- |
| `primary`, `secondary`, `accent` | Main action, secondary actions and selective emphasis |
| `base-100`, `base-200`, `base-300`, `base-content` | Cards, surrounding surface, separators and readable text |
| `success`, `warning`, `error`, `info` | Confirmed success, attention, failure or destructive action, and contextual information |

Give financial data its own reusable color roles. Keep semantic meanings stable in both themes. The following hue families guide future design. Exact hues and contrast pairs remain open.

| Meaning | Color direction | Additional cue in Spanish |
| --- | --- | --- |
| Income | Green | “Ingresos” and a plus sign where appropriate |
| Expense | Coral or red | “Gastos” or an expense label |
| Budget | Blue | “Presupuesto” and the amount |
| Pending payment | Amber | “Pendiente” and the due date |
| Positive or negative balance | Green or red | Explicit sign and balance label |

An expense is a normal transaction. Reserve failure messages for actual errors. Never encode a financial result solely by color. Keep zero, missing data and a failed request visually distinct. Preserve backend totals and distinguish current from projected balance.

## Responsive navigation and layout

Design mobile first. Start with unprefixed utilities and add Tailwind's standard breakpoints as space permits. The defaults are `sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem and `2xl` 96rem. Choose the point of transition by checking real Spanish content.

| Area | Narrow screens | Wide screens |
| --- | --- | --- |
| Navigation | Header with a hamburger button opening a side drawer | Persistent sidebar with active route |
| Summary | One readable column with clear amount labels | Aligned cards in a responsive grid |
| Forms | One column, accessible actions above the keyboard | Group related controls when space permits |
| Editors | Allow a side panel to fill the screen | Bound panel width and keep actions reachable |
| Lists | Labelled rows or cards with essential actions | Semantic tables with labelled columns |

- Use one source for navigation destinations across both layouts. Mark the current page with `aria-current="page"`. Hide inactive navigation from keyboard and assistive technology. Preserve the selected month between monthly screens.
- Give the hamburger button a Spanish accessible name such as “Abrir menú”, expose its expanded state and link it to the drawer. Provide a visible “Cerrar menú” action. Close on successful navigation. When dismissed without navigating, return focus to the trigger. When a route changes, move focus to an appropriate destination such as the page heading.
- If the drawer is modal, apply the dialog behavior below. When resizing to desktop, release any modal focus trap and scroll lock. Avoid duplicate navigation landmarks, hidden focus targets and horizontal page scrolling.

## Components and states

- Create reusable Angular components progressively when common interaction or accessibility behavior warrants it. Prefer a native element with DaisyUI classes for a simple button. Keep financial and feature-specific rules out of generic shared UI.
- Give the primary action a clear verb such as “Guardar”. Keep pending feedback local to the active operation. Prevent duplicate execution and preserve the draft on recoverable errors.
- Distinguish initial loading, a successful empty result, a recoverable error and populated data. For example, “No hay gastos este mes” can follow a successful empty result. A failed request should offer “Reintentar”. Avoid duplicate notifications for the same failure.
- Use visible labels, associated field errors and a logical focus order. Preserve category history by using “Archivar” and “Recuperar” for those operations. Follow the routing guide in `AGENTS.md` for modal, panel and dedicated editor choices.
- Use Angular CDK Dialog with DaisyUI styling for modal interactions. Use Angular CDK Overlay for side panels when needed. Keep modal behavior under one owner. Give the surface an accessible name, move focus inside, keep Tab and Shift+Tab inside while modal, and prevent interaction with the background. Handle Escape and backdrop dismissal through the same unsaved-change policy. Restore focus to the invoking control or a logical successor on dismissal.
- Use Ng Icons with Lucide. Register only icons used by the relevant UI. Hide decorative icons from assistive technology and give icon-only controls an accessible name. Indicative icon sizes are 16px for small details, 18–20px in buttons, 20–24px in navigation, 24–32px in cards and 40–48px in empty states. Allow sufficient space for the actual interactive target.

## Creation and editing

Use a hybrid approach. Choose the simplest presentation suitable for the task and viewport. Preserve the current list and selected period on completion or cancellation where applicable. These are starting points for each feature plan.

| Operation | Preferred presentation |
| --- | --- |
| Create or edit a category | Modal dialog |
| Archive or restore a category | Confirmation dialog |
| Record income | Modal dialog or side panel |
| Record a variable expense | Side panel |
| Create or edit a recurring expense | Dedicated page |
| Configure budgets | Dedicated page |
| Copy budgets from the previous month | Confirmation dialog |

## Dashboard and charts

Use a Spanish document language and register locale data when implementing localized UI. Keep month keys in `yyyy-MM` and calendar days as date-only values. Test for timezone shifts. Confirm the selected period, category IDs, percentage scale and empty values in the API plan.

### Start with the monthly decision

Show the selected month and a few financial indicator cards first. Prioritize amounts the user can act on. Keep current and projected values clearly labelled. If a number and a short label answer the question, use a card. Reserve charts for relationships that are easier to compare visually.

| User question | Suggested presentation | Condition |
| --- | --- | --- |
| ¿Qué saldo tengo y cómo cerraré el mes? | Separate “Saldo actual” and “Saldo previsto” cards | The API provides both values and defines their meaning |
| ¿En qué categorías he gastado más? | Horizontal bars with a labelled list of amounts | The response supplies a category breakdown for the selected month |
| ¿Qué parte del presupuesto he consumido? | A compact progress indicator with explicit amounts and percentage | The API supplies a meaningful ratio. Keep any overspend visible, including values above 100% |

Start with one useful chart when the data warrants it. Add a second only if it answers a distinct question. Avoid repeating a breakdown in several chart types. A doughnut can show a small number of non-negative shares of a meaningful whole. Prefer bars for close amounts, many categories or long labels. These examples guide selection. Confirm the metrics, data contract and layout in the feature plan before implementation.

### Data and rendering

- Use Chart.js through ng2-charts. Keep each chart in its feature until multiple uses justify a shared component. Centralize palette tokens, formatting and common chart options. Avoid a second chart library or a generic chart abstraction for one use.
- The page or feature store loads the summary once per required refresh and shares it with the cards and charts. Chart components receive typed inputs. They never fetch their own copy. Keep the selected month, cards, labels and data in sync. Ignore late responses for previous months.
- The API owns totals, financial grouping, percentages, projections and alert thresholds. Angular maps returned values to labels, series, presentation order and colors. Use typed signals and `computed()` for derived data and options. Do not recalculate business values, invent missing series or combine small categories into “Otros” on the client.
- Use the same es-ES EUR formatter for cards, lists and tooltips. For example, show “42,50 €” for an amount of 42.5. Confirm the percentage scale in the contract before formatting. Keep numeric data separate from localized display strings.
- Keep the chart code in the lazy feature that needs it. Register only the required chart elements, scales, controllers and plugins. Keep authentication screens free of chart dependencies. Update existing charts when inputs or the theme change. Let the Angular integration manage the chart lifecycle and release any manually created listeners, observers or instances on teardown.

### Stable category colors

Assign a color automatically from a common categorical palette. Map the stable category identifier deterministically to a palette key using the same function throughout the application. Each key has a light and a dark variant in the same hue family. Keep the key order stable. Review existing assignments before changing the mapping or palette size.

- Use the category ID even when a category is renamed, temporarily absent, archived or restored. Never choose by name, array position, rank, amount or month. A manual picker and stored color preferences are unnecessary.
- Check for a stable identifier such as `categoryId` in the breakdown during planning. If it is missing, record the contract gap and resolve it before implementing persistent color identity. Keep a labelled list usable without that mapping.
- Keep category identity separate from meanings such as income, expense or warning. A finite palette can repeat. Preserve assignments and distinguish similar colors with direct labels, boundaries or patterns. Always expose names and values.
- Apply theme changes immediately to marks, axes, grid lines, legends, tooltips and labels. Keep the same category identity and data when the theme changes. Never refetch the summary for a theme change.

### States and accessibility

| State | Expected behavior |
| --- | --- |
| Initial load | Reserve space with a local skeleton and announce loading once for the affected region. Keep unrelated controls available. |
| Empty period | After a successful empty response, show a specific message such as “No hay gastos este mes”. Do not draw sample data. |
| All values zero | Preserve valid zero amounts. If there is no meaningful distribution, omit the chart and explain the result in text. Keep unavailable values distinct from zero. |
| Recoverable failure | Explain which data could not be loaded and offer “Reintentar” at the owner of the failed request. A shared summary failure needs only one retry action. Keep unrelated data available. |
| Ready | Give the figure a visible heading, an accessible name and a text, list or table equivalent with the period, labels and values. Make every essential detail available without hovering or distinguishing colors. |

Give each chart a responsive container. Check long Spanish names, touch input, zoom and narrow screens. Prefer the equivalent list when a chart becomes unreadable. Keep interactive controls keyboard accessible. Use subtle transitions and disable nonessential animations for reduced motion.

Verify with two months where “Alimentación” changes rank and a third where it is absent. On return, its color key must be unchanged. Also check renaming, archival and restoration, palette collisions, both themes, late responses and agreement between displayed values and the API. Test mapping and accessible content independently of canvas pixels.

## Accessibility and verification

Target WCAG 2.2 AA. Use semantic HTML, keyboard-operable controls, visible focus, adequate contrast and meaningful text alternatives. Respect reduced motion. Provide a text or table equivalent for chart values. A checklist alone does not establish conformance.

For each visual change, record the affected checks and any limitations in the verification report.

- Check a narrow phone, an intermediate width and a wide desktop. Test zoom, long Spanish labels, large and negative amounts, focus visibility and clipping.
- Check light and dark themes. For preference changes, also verify system switching, reload, unavailable storage and open overlays.
- Navigate with a keyboard. Test the drawer, dialogs, cancellation, focus return and switching between layouts. Verify that hidden controls cannot receive focus.
- Exercise relevant loading, empty, error, disabled, pending and populated states. Confirm a failure is distinguishable from an empty list or zero amount.
- Check contrast and non-color indicators, including charts. Verify accessible labels and error announcements. Report what was tested and what remains unverified.

## Decisions awaiting visual design

The brand identity, exact palette for both themes, typeface and scale, spacing scale, radii, shadows, final layout proportions and approved reference screens remain open. Record each approved choice here with its purpose, examples and responsive behavior. Do not treat illustrative values or individual feature experiments as final design decisions.
