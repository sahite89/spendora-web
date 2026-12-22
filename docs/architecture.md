# Spendora web · Application structure and routing

Apply the [Angular instructions](../AGENTS.md). Follow the [state](state.md), [HTTP](http.md) and [forms](forms.md) guides for each relevant flow.

## Application structure

- Organize standalone Angular code by feature under `src/app/`. Keep zoneless change detection, strict TypeScript and strict templates. Avoid new application NgModules. Follow `.editorconfig`, `.prettierrc` and `eslint.config.js`. Prefer typed inputs, outputs, signals, computed values and built-in control flow with stable tracking keys.
- Use `src/app/app.config.ts` for application-wide providers and `app.routes.ts` for top-level routes. Lazy-load feature screens via `loadComponent` or `loadChildren`. Add folders and files only as required by approved work. Never scaffold empty layers or speculative stores.

### Responsibilities and dependencies

- `core/` owns cross-cutting infrastructure such as session state, guards, interceptors, shared HTTP error contracts and application-wide services. Keep its dependencies technical and independent of business features.
- `shared/` holds reusable business-independent UI, directives, pipes and pure utilities. Keep these independent of session state, layout and feature internals. Keep components in their original feature until actual reuse warrants extracting them.
- `layout/` owns the navigation shell, sidebar, header, mobile navigation and outlet. It may use core and shared. Keep financial calculations and feature-specific data requests outside the shell.
- `features/<feature>/` owns its pages, components, models, API services, state and routes when needed. For example, login and registration screens belong to `features/auth/` while the session service belongs to `core/auth/`. Keep category-specific request and response types under `features/categories/models/`.
- Features can use core and shared. Avoid importing another feature's private components, services or store. For a real cross-feature need, expose a narrow public contract and avoid cycles. For example, an expense form can consume a category selection service without accessing category management state.
- The application root composes core, shared, layout and features. Start small. A simple feature may need just a page, a typed model and an API service.

### Naming and colocated tests

- Use English identifiers and filenames and Spanish (es-ES) interface text. Use modern short kebab-case filenames, PascalCase for classes and types, and camelCase for functions. Use the `app-` prefix and kebab-case for component selectors. Preserve the configured directive selector convention.
- Keep TypeScript, HTML and component-specific CSS in separate files with the same base name. Use `templateUrl` and, when custom styles are needed, `styleUrl`. Omit empty stylesheets. Reserve inline templates for exceptional, truly minimal components. Place each `*.spec.ts` beside the file under test. Avoid a central unit test directory.

| Role | File | Export |
| --- | --- | --- |
| Page | `categories-page.ts` | `CategoriesPage` |
| Component | `category-form.ts` | `CategoryForm` |
| API service | `categories-api.ts` | `CategoriesApi` |
| Feature state, when needed | `categories-store.ts` | `CategoriesStore` |
| Session service | `auth-service.ts` | `AuthService` |
| Guard | `auth-guard.ts` | `authGuard` |
| Interceptor | `auth-interceptor.ts` | `authInterceptor` |
| Model | `category.ts` | `Category` |

For example, keep `category-form.ts`, `category-form.html`, `category-form.css` and `category-form.spec.ts` together when all four are needed. Use `app-category-form` as the component selector.

### Components and communication

- A page coordinates the screen, data loading, errors, dialogs and user actions. Give each feature component a focused responsibility. Keep shared components independent of business rules. Split by responsibility, meaningful reuse or independent behavior. Avoid arbitrary line limits and components that only forward values or events.
- Use `inject()` by default for dependencies. Use constructor injection when there is a specific reason. Put HTTP calls in dedicated API services. Presentation components receive typed data and emit user intent. Keep financial calculations in the backend.
- Prefer `input.required<T>()` for mandatory inputs and `input<T>()` or `input(defaultValue)` for optional ones. Use typed `output<T>()` or `output<void>()` for events. Avoid mutating objects received from a parent. For example, `CategoryList` receives a read-only list and emits `editRequested` or `archiveRequested`. The page coordinates the operation.
- Use `model()` only for controls that genuinely need two-way binding. Keep a single owner for each value. A period selector may request a month change, but the page coordinates navigation and the URL remains authoritative for an explicitly selected month.
- Use `signal()` for local mutable state and `computed()` for derived UI values such as filtered lists. Mark signal references, inputs, models and outputs `readonly`. This prevents reassignment of the field. Update writable signals through their API.
- Keep templates focused on rendering and event bindings. Move complex expressions, repeated filtering and expensive transformations out of the template. Use built-in `@if`, `@for` and `@switch`. Use `@empty` where appropriate after distinguishing loading and error states from an empty result.
- Track dynamic collections by stable unique identifiers, for example `@for (category of categories(); track category.id)`. Reserve `$index` for static collections where positions cannot change.

## Routing and navigation

- Use Angular Router. Compose top-level routes in `src/app/app.routes.ts`. Use lowercase English kebab-case paths and Spanish interface labels. Keep public authentication pages in `AuthLayout` and protected pages in `MainLayout`. Keep the main shell mounted when switching between its child routes.
- Lazy-load a single page with `loadComponent`. Use `loadChildren` and a feature-level `<feature>.routes.ts` when a feature has several related routes. Declare specific paths before generic ones. End with a dedicated not-found page for `**`. Do not silently redirect unknown URLs to the dashboard.
- The paths below are navigation targets for approved features. They do not authorize scaffolding routes or implementing screens.

| Layout | Browser routes | Monthly selection |
| --- | --- | --- |
| `AuthLayout` | `/auth/login`, `/auth/register` | None |
| `MainLayout` | `/dashboard`, `/incomes`, `/variable-expenses`, `/budgets` | `?period=yyyy-MM` |
| `MainLayout` | `/categories`, `/recurring-expenses` | None for the general lists |

### Guards and session restoration

- Use functional guards. Apply `authGuard` to protected navigation including child routes. Apply `guestGuard` to login and registration. Wait for the shared session restoration result before deciding access. Distinguish an unavailable API from an invalid session. The backend enforces authorization on every protected request.
- Return a `UrlTree` or `RedirectCommand` for redirects. After an expired session, retain the requested internal destination including its valid period in `returnUrl`. Validate the destination before navigating after login. Accept only trusted internal application routes. Reject external, protocol-relative, malformed or looping destinations and use a safe internal fallback.
- Use a functional `unsavedChangesGuard` with `CanDeactivate` when leaving a dirty page could discard edits. Apply the same discard decision to closing an editor without leaving the route, including switching months when it would lose work. Do not prompt after a successful save or for an unchanged form.

### Monthly navigation

- Use the URL query parameter `period` as the source of truth for an explicitly selected month. Accept a real month in exact `yyyy-MM` format. A change to the URL must update the view even when Angular reuses the page. Preserve the month across monthly screens, reload, browser history and validated login redirects. Carry only the parameters relevant to the destination.
- Example: moving from `/dashboard?period=2026-12` to budgets opens `/budgets?period=2026-12`. Category and template lists do not require a month. Never send an invalid month as a valid filter or silently replace it with an unrelated month.
- When the period is absent, use the backend's current accounting month in Europe/Madrid. Never derive it from the browser clock. Keep browser query parameters distinct from API paths. For example, an explicit dashboard month maps to the planned `GET /api/v1/periods/{period}/summary`.
- A direct visit to `/dashboard` needs a verified way to obtain the backend-selected month before calling a period-required endpoint. Resolve this in the relevant feature plan if the contract is missing. Do not invent a default endpoint or rely on placeholder responses.

### Editors and verification

Follow the [preferred editor patterns](design-system.md). Preserve unsaved changes as specified in the [forms guide](forms.md).

- Test deep links, guest and protected navigation, session restoration, invalid return destinations, unknown paths, history, month switching, dirty editor cancellation and responsive behavior when those flows are implemented.
