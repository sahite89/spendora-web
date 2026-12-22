# Spendora web state, signals and RxJS

Apply these conventions alongside the [Angular instructions](../AGENTS.md). Use them within the approved scope. The examples describe future behavior and do not authorize implementing a screen, store or endpoint.

## Choose a single owner

| State or operation | Owner |
| --- | --- |
| Open editor, current selection or local search text | Component signal |
| Form fields and validation | Typed form |
| Display-only filter or derived UI state | `computed()` over existing data |
| Explicitly selected accounting month | Router query parameter `period` |
| Coordinated reads, edits and shared feature data | Page or feature store when useful |
| Current identity and session lifecycle | Application-wide authentication state |
| HTTP request and response contract | Stateless API service |
| Accounting rules, balances, projections and authoritative totals | Backend |

- Use Angular signals and services. Defer NgRx and avoid BehaviorSubject-based stores. Reserve global state for cross-cutting needs. Avoid mirroring form values, router state or server calculations in a second writable source.
- Start a simple page with local state and an API service. Introduce a feature store only for concrete coordination needs such as several components consuming the same data or a list with multiple mutations. Explain why in the relevant plan.
- Scope the store to the page or smallest feature boundary that needs it. Make its lifetime explicit. A stateless API service may be shared application-wide. Keep HTTP details out of the store and presentation state out of API services.

## Signals and updates

- Keep writable store signals private. Expose read-only views with `asReadonly()` and derived values with `computed()`. Declare signal fields `readonly`. A read-only signal does not freeze its contents. Replace objects and collections rather than mutating them in place. Update state through focused operations.
- Reserve `effect()` for justified external side effects such as synchronizing a chart API. Do not copy one signal into another or compute financial amounts in the UI.
- Where helpful, model each asynchronous operation with a discriminated union such as `idle`, `loading`, `success` with data, or `error` with a safe message. An empty list is a successful result. Separate initial load, background refresh and mutation state when they can overlap. Preserve recoverable form input.

## Reads and request lifetime

- Use typed RxJS observables for HTTP. Compose streams instead of nesting subscriptions. Use `toSignal()` to consume an observable as a signal and `toObservable()` when a signal needs stream operators. Convert once at the relevant boundary and reuse the result. Use `takeUntilDestroyed()` for manual subscriptions tied to a component or service lifetime when appropriate.
- For monthly reads, observe the validated URL period and follow the server-default rule for omitted months. Use `switchMap` for requests superseded by newer selections. Handle request failures within the current read so a subsequent period change still loads data. Keep retry and explicit reload possible for the same month.
- Associate loading, errors and results with the relevant session and month. While March loads, never label January data as March. Ignore stale successes and failures, including late completions after logout. Clear personal stores and cached data on logout or account changes.

## Writes and reconciliation

- Wait for server confirmation before applying financial mutations. Keep pending feedback visible. Do not use `switchMap` indiscriminately for writes. Unsubscribing cannot guarantee that the server rolled back a change.
- Use the confirmed DTO if it contains all information required by the view. Otherwise reload affected data. Refresh server-calculated balances and summaries when a mutation affects them. Never recompute financial projections in Angular.
- Keep the original account and month associated with a write. If the user navigates during a save, avoid applying its result to a different month or account. A successful save followed by a failed refresh needs a retry of the read, not a duplicate write.

## Worked example and checks

For a variable expense, the page opens the editor and delegates submission. A scoped store, if needed, coordinates saving and refreshing affected views. The API service sends the typed request. After confirmation, display the saved expense and obtain any affected monthly totals from the backend. On a rejected save, keep the form available for correction.

Test rapid month changes with out-of-order results, an empty successful list, recovery after a failed read, a rejected save, a confirmed save followed by a failed reload, navigation during a write and account changes with pending requests. Use synthetic data and verify observable outcomes.

## State conventions at a glance

- Use signals and services for state, RxJS for HTTP and cancellation. Keep simple state local. Introduce a scoped store only when justified. Expose read-only signals and use immutable updates. Defer NgRx and avoid BehaviorSubject-based stores.
- Use `switchMap` for superseded monthly reads. Never display stale data for another month or user. Confirm financial changes with the API before updating displayed records. Clear personal state on logout and account changes.
