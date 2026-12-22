# Spendora web · Errors, notifications and diagnostics

Use this guide with AGENTS.md and the local guides in `docs/http.md`, `docs/state.md`, `docs/forms.md`, `docs/design-system.md` and `docs/testing.md`. These decisions describe future work. They do not authorize creating services, pages, endpoints or dependencies.

## Decide who can recover

Handle each failure as close as possible to the operation that can recover. Give one owner responsibility for the user message. Use Spanish for the interface and stable technical codes for decisions. Never branch on translated error text.

| Situation | Owner | User experience |
| --- | --- | --- |
| Missing field or invalid amount | Form | Associate the message with the field. Explain how to correct it. |
| Server validation | Form or editor | Map known fields from `ValidationProblemDetails`. Provide a safe form-level message for other errors. Keep the draft. |
| Business conflict | Feature | Explain the next action. Offer “Recuperar” only for a verified archived-category conflict and ask before restoring. |
| Failed HTTP read | Page or affected section | Keep unaffected data available. Show a local failure and a “Reintentar” action. An unsuccessful read cannot establish an empty result or a zero balance. |
| Connectivity or timeout | Operation owner | Explain the uncertainty. Allow safe reads to be retried. Follow the write rules below for saves. |
| Unexpected unhandled exception | Application error handler | Record a safe diagnostic. Present a recovery screen only if continued use is unsafe. |

The HTTP interceptor normalizes final transport and API errors after eligible session recovery. It preserves safe fields, status, code and an available server reference. Keep notifications, navigation decisions about business errors and recovery dialogs out of the interceptor. Do not report the same handled error again through Angular's global handler.

## Saving an expense

Apply the same states to the [submission controls](forms.md) and [regression tests](testing.md).

| Evidence | What the user sees | What the feature does |
| --- | --- | --- |
| Save confirmed and visible state updated | One brief “Gasto registrado” confirmation | Finish the editor, restore focus and update the list using the confirmed state. |
| Save confirmed but the list could not reload | “El gasto se ha guardado, pero no se ha podido actualizar la lista.” | Offer “Actualizar lista”. Retry the read only. Use this combined message instead of a second generic notification when both facts are known. |
| Save explicitly rejected | The relevant field or form error | Preserve editable values, explain the correction and allow a deliberate resubmission. |
| Response lost and outcome unknown | “No hemos podido confirmar si el gasto se ha registrado. Comprueba tus movimientos antes de volver a intentarlo.” | Keep the draft in memory within the current session. Offer “Comprobar movimientos”. Prevent accidental duplicate submission. Do not claim success or failure. |

- Keep the pending state local to the operation. Prevent double-clicks and repeated Enter presses from sending a second write. Never replay a financial write automatically after an uncertain result.
- Reconcile against the original account and month using a fresh read or a verified operation lookup if available. A matching amount and date alone cannot identify a transaction. If the result remains uncertain, keep that fact visible. Never invent an idempotency key contract or a status endpoint.
- Apply the session and eligible 401 recovery rules in `docs/http.md` separately. A connection failure alone does not establish session expiry. Discard drafts, pending user-specific messages and stale results on logout or account change.

## Short, quiet notifications

Use a shared Signals service in `core/notifications/` and a DaisyUI presentation component in `shared/notifications/` as approved flows need them. Let the application root connect the two so the presentation stays independent of session state. Reuse existing dependencies.

- A feature explicitly requests a message for a meaningful outcome. Do not create a toast for every HTTP response, routine refresh or minor interaction. Avoid sending both a toast and an inline announcement for the same event.
- Use `success` for confirmed completion, `info` for neutral information, `warning` for attention and `error` for failures. Prefer inline feedback when correction, retry or a decision is required.
- Place the group at the top right on desktop and top center on mobile. Show at most three at once. Queue additional messages without losing important actions. Deduplicate by operation and outcome. Two separately confirmed expenses may legitimately have the same message.
- Keep routine success and information messages brief, discreet and self-dismissing. Provide an accessible manual close action such as “Cerrar aviso”. Pause dismissal while hovered or focused. Do not auto-dismiss essential instructions, uncertain outcomes or actions that the user needs to take.
- Use a polite status announcement for routine confirmations. Keep focus with the user's task. Reserve assertive announcements for genuinely urgent messages. Use text alongside visual cues, respect reduced motion and verify that the group does not cover focused controls in either theme. Do not include an amount or description in a routine confirmation.

## Global handler and recovery pages

The reviewed starter registers `provideBrowserGlobalErrorListeners()` in `src/app/app.config.ts`. Preserve the existing browser event forwarding. When implementing the approved handler, register one `ErrorHandler` provider at the application root. Keep the handler in `core/errors/global-error-handler.ts` with its spec alongside it. Avoid adding duplicate window listeners.

- Treat the incoming value as unknown. Report an allowlisted diagnostic through the central logger. Guard against recursive failures in logging, routing or fallback rendering. Do not assume Angular receives every rejected operation. Handle expected failures where they occur.
- Use `not-found` for the final wildcard route and for a missing resource that prevents rendering an entire page. A missing row on an otherwise useful list can be handled in place.
- Use `forbidden` for denied access to a whole screen. Handle a denied action locally when possible. A 403 must not trigger token renewal. For confirmed terminal session expiry, clear personal state and redirect to login with a brief explanation and a validated internal return destination.
- Reserve `unexpected-error` for a critical failure that prevents continued use. Keep the recovery view simple and independent of the failing feature. Offer a safe destination or a user-controlled reload. Avoid redirect loops, automatic reloads and accidental resubmission. Never display raw exceptions.

## Logging and API correlation

Use a centralized frontend logger with a small set of approved structured fields. Avoid scattered console calls. Defer third-party monitoring, telemetry SDKs and remote collection until an explicit later decision and approved implementation plan.

| Level | Development | Production |
| --- | --- | --- |
| Debug | Safe troubleshooting details | Disabled |
| Information | Routine technical events as needed | Limited to explicitly permitted events |
| Warning | Recoverable technical anomalies | Filtered |
| Error | Unexpected failures | Filtered |

- Use stable English event names and allowlisted metadata such as operation category, HTTP status, safe error code and a verified server trace reference. A routine validation failure does not need an error log.
- Never record passwords, tokens, cookies, personal identifiers, amounts, descriptions, financial data, form values, request or response bodies, raw URLs with parameters or unfiltered exceptions and stacks. Apply the same exclusions in development. Do not persist diagnostic data in browser storage.
- For unexpected API failures, show a safe message and the exact trusted `traceId` from the error response as a separate reference when present. A message with a synthetic reference might read “No se ha podido cargar el resumen. Referencia del error 8f31cba24d7e”. Omit the reference for an absent or invalid value. Never fabricate a server reference for a browser exception.
- Render references as text. Use stable business codes for decisions. A trace identifies a request for diagnosis and cannot prove that a financial operation succeeded.

## Verification

Run the affected specs first and follow the final checks in `docs/testing.md`. Use synthetic data.

1. Exercise validation, a known and unknown conflict, 403, 404, an unavailable API, malformed responses, missing bodies and an unexpected failure with and without a trace reference.
2. Verify a normal save gives one quiet confirmation. Check a rejection preserves the draft, a lost response causes no automatic repeat and a failed reload after a confirmed save retries only the read.
3. Check pending submissions, rapid navigation, logout and account switching. Old requests and queued notifications must never surface in the next session.
4. Verify manual dismissal, automatic dismissal of nonessential notices, queue limits, keyboard focus, a single announcement, reduced motion and placement on mobile and desktop in both themes.
5. Test an unhandled exception, a failing logger and a failing recovery route. Check that the fallback does not recurse and handled failures are not reported twice.
6. Capture diagnostic output in both modes. Check synthetic sensitive values are absent. When testing integration, match the displayed trace to the API response and backend log for that request.
