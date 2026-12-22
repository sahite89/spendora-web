# Spendora web · Performance

Use this guide for the affected parts of an approved implementation or routine maintenance. The examples describe future behavior. They do not authorize a new screen, endpoint, dependency or cache. Apply the planning rules in AGENTS.md before changing functionality or contracts.

## Load what the user needs

Lazy-load standalone pages with `loadComponent` and related route groups with `loadChildren`. Keep large dependencies such as chart rendering inside the feature that needs them. Avoid preloading all features at startup. Check actual production output for eager imports through shared providers or re-exports.

On a dashboard, display the period and primary balance cards promptly. Keep main forms available immediately. Consider `@defer` when a secondary chart is expensive, appears below the fold and can load independently. A small component already in the initial view rarely warrants this complexity.

### Example · a secondary chart

The following example assumes a standalone chart and a page that already owns the breakdown. The names are illustrative. Keep the equivalent list of category amounts available outside the deferred block.

```html
@defer (on viewport) {
  <app-expenses-chart [items]="breakdown()" />
} @placeholder {
  <div class="chart-space" aria-hidden="true"></div>
} @loading {
  <p role="status">Cargando gráfico…</p>
} @error {
  <p>No se pudo cargar el gráfico. Puedes consultar los importes en la lista.</p>
}
```

- Give the placeholder one root element with space reserved for the chart. Reserve comparable space for loading to avoid layout jumps. The default viewport trigger watches the placeholder.
- Keep the chart standalone and avoid other eager references to it in this file, including view queries. Keep placeholder dependencies lightweight. Check the production build and network requests to verify actual deferral.
- The trigger schedules loading the view's code. The page still owns the monthly request. Reuse its data and handle request loading, empty and failed states independently of the block's code-loading state. Scrolling must never issue a second summary request.

## Rendering and subscription lifetime

- Preserve zoneless change detection. Check new libraries for compatibility. Avoid adding Zone.js or routinely forcing change detection to hide missing state updates.
- Prefer signals and `computed()` for derived UI state, including repeated filtering. Keep expensive work out of templates. Use stable IDs for dynamic rows, such as `@for (expense of expenses(); track expense.id)`. Reserve `$index` for static collections.
- Use `AsyncPipe` for an observable consumed in a template, or convert once with `toSignal()` when signal consumers need it. Reuse the result. For manual subscriptions tied to a component or service, use `takeUntilDestroyed()` where appropriate. Avoid nested subscriptions.
- Keep reads in the page or scoped state owner. Share identical in-flight reads. Avoid requests in getters, template expressions and per-row loops. Cancel superseded reads with `switchMap` where appropriate and reject stale responses. Protect writes against duplicate submission. Cancellation cannot confirm that a write was rolled back.

## Reuse data in memory

Follow the ownership rules in `docs/state.md`. Start with existing state. Use a scoped memory cache only where reusing data avoids repeated work. Keep API services stateless. A new cache library or global cache interceptor requires a separate justification.

| Data | Lifetime and refresh |
| --- | --- |
| Categories | Reuse within the current session when shared across features. Invalidate affected lists and selectors after create, edit, archive or restore. |
| User settings | Reuse for the active account. Refresh on confirmed changes. Only the non-sensitive theme preference may persist in localStorage. |
| Monthly summary | Keep a bounded set of results by account and actual accounting month. Start with the active month. Revalidate on explicit refresh and after relevant changes. |
| Income and expenses | Keep data for the active feature, month and selection. Avoid accumulating pages indefinitely. |
| Budgets | Keep the relevant month and invalidate the affected period after a save or copy. |

- Define the owner, freshness rule and eviction point in the feature plan. If freshness cannot be established, revalidate before presenting a cached balance as current. Resolve an omitted period using the backend's accounting month. Do not retain an indefinite entry labelled “current”.
- Scope keys to the active session and the data requested. Include the period, page, size, filters and order when applicable. Distinguish shared in-flight work from reusable successful results. Clear failed or cancelled reads so retry works.
- Never store personal or financial data in browser storage. Clear the in-memory data on logout, session expiry or account change. Prevent late results from an old session or an invalidated read from repopulating it.
- After a confirmed write, update or invalidate all affected views. Reload visible data from the server and mark inactive entries stale. When a record changes months, cover both months. Keep server-calculated totals authoritative. If the refresh fails, offer a read retry without repeating the write.

### Example · a saved expense

The December cards and chart share one summary read. After the API confirms a new expense, invalidate the relevant December expense pages, summary and affected budget views. New rows can shift page boundaries. Refresh visible data once per affected query. A delayed response started before the save cannot overwrite the refreshed December values.

## Numbered pagination for expenses

This is a conditional UI decision. The initial collection contract still returns complete lists. Coordinate any transition with the API before consuming pagination metadata.

Use traditional numbered pages when expense lists need paging. Provide “Anterior”, numbered pages, “Siguiente” and a page-size selector. Default to **25** rows and offer **25, 50 and 100**. Keep the current page clear with `aria-current="page"`. Label the navigation “Páginas de gastos”. Preserve keyboard access and use a compact range of numbers on narrow screens.

### When to introduce it

- Start with ordinary lists for categories, monthly income, recurring expenses and budgets. For monthly variable expenses, justify paging with representative volumes and measured load or rendering cost. Use server paging for a future large movement history if that feature is approved.
- The MVP has no general paging contract. For a list that warrants paging, agree on the endpoint-specific change in a joint plan before implementation. Confirm page numbering, accepted sizes, invalid values, total counts, stable ordering with a unique tie-breaker, filter semantics and compatibility with current consumers. Document the contract in OpenAPI and test it on both sides.
- Apply filters and ordering on the server before paging. Fetch only the requested page. Keep totals for the whole period independent of the visible rows. Never infer the month’s balance by adding up a page or estimate the number of pages from a partial response.
- Avoid infinite scroll, “Cargar más” and speculative virtual scrolling for this workflow.

### Example · 63 expenses in December

At 25 rows per page, show pages 1, 2 and 3. Page 2 contains rows 26–50 and page 3 contains rows 51–63. Disable “Anterior” on the first page and “Siguiente” on the last. For a successful empty result, hide unnecessary controls and show an empty state.

A possible browser URL is `/variable-expenses?period=2026-12&page=2&pageSize=25`. Preserve the selection on back navigation. Reset to the first page after changing the month, filters, order or size. If deletion removes the last row of the last page, return to the last valid page. Never issue a request for page zero in a one-based scheme. Confirm URL details in the plan. Browser parameters do not define the API contract.

## Production build and assets

Preserve the production limits in `angular.json`. Check the current configuration when reporting results.

| Budget | Warning | Error |
| --- | ---: | ---: |
| `initial` | 500 kB | 1 MB |
| `anyComponentStyle` | 4 kB | 8 kB |

Investigate unexpected growth in dependencies, duplicate imports, eager code, icons and repeated styles. Never raise limits to pass a build. Register only the icons used. Prefer SVG for suitable graphics, size raster images for their actual use, choose efficient formats and reserve display dimensions.

## Measure and verify

For a material change to navigation, the dashboard, large lists, chart loading, dependencies or data reuse, record a baseline and repeat the same scenario after the change. Use comparable builds, devices, network settings, dataset sizes and cache conditions. Separate cold loads from repeat visits. Use synthetic data.

| Question | Evidence to collect |
| --- | --- |
| Does the chart load only when needed? | Production build output and a browser network trace before and after scrolling. Check for duplicate summary requests. |
| Does the cache save work and stay correct? | Request counts for a repeated visit, a confirmed save, a failed refresh, a month switch and a session change. |
| Does pagination remain usable? | Check empty, single and multiple pages, size changes, rapid navigation, keyboard focus, last-row deletion and full-period totals. |
| Did the change improve performance? | Compare transferred bytes, timings, rendering work or request counts relevant to the specific change. |

Use browser DevTools, Angular DevTools or Lighthouse as appropriate and available. Follow `docs/testing.md` for focused and final checks. Report the scenario, measurements, trade-offs and limitations. If no comparable baseline exists, report the observed result without claiming an improvement.
