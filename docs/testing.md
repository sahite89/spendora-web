# Spendora web · Testing

Use this guide with the Angular repository's AGENTS.md. During feature planning, describe the acceptance scenarios in the plan. Wait for explicit implementation approval before writing feature tests, fixtures, mocks or configuration. Ordinary corrections that restore agreed behavior follow the maintenance rules.

## Run affected tests first

Run commands from the root of spendora-web.

1. Identify the behavior at risk. Select the spec beside the changed file and any direct consumers that exercise the change. A shared currency parser can affect both an income form and an expense editor. Include both.
2. For a reproducible defect, add a regression case. When possible, observe it fail for the expected reason before applying the fix. For new behavior, add or update tests as part of the authorized implementation.
3. Run the affected specs first and repeat them while iterating. Confirm the intended tests ran. If the selection is empty, correct the filter or add the missing cases. If the impact cannot be isolated, expand to the full suite.
4. Before closing a code or configuration task, run lint, the entire Angular suite without filters and the production build on the final state. Record separate results. If a command fails, continue independent checks and distinguish verified pre-existing issues from regressions.
5. For documentation-only edits, check the relevant commands, configuration references, links and consistency. An application build is unnecessary unless the change affects execution.

### Focused run

The starter project contains `src/app/app.spec.ts`. With `sourceRoot` set to `src`, the following is an example of a single-spec run. Substitute a real path relative to the source root. Repeat for other affected specs or use a quoted glob.

```sh
npm test -- --watch=false --include="app/app.spec.ts"
```

For example, once a categories feature exists under `src/app/features/categories`, the following selects the specs in that feature.

```sh
npm test -- --watch=false --include="app/features/categories/**/*.spec.ts"
```

### Final checks for implementation tasks

```sh
npm run lint
npm test -- --watch=false
npm run build
```

If code changes after these checks, repeat the affected tests first and verify the final revision. Run relevant browser and API integration checks in addition to the commands above when the scope requires them.

## Test conventions

- Use Vitest through Angular's `@angular/build:unit-test` builder with jsdom. Use Angular TestBed for components, injected services, routing and HTTP integration. Test pure functions directly.
- Keep `*.spec.ts` beside each unit. Use English descriptions such as `should keep November visible when December finishes late`. Use Arrange, Act, Assert (AAA). Comments are optional when each phase is clear.
- Control time, pending responses and outcomes with local fixtures. Use synthetic data. Reset shared state, mocks, timers and subscriptions between cases. Avoid arbitrary delays, live servers in unit tests and dependencies on execution order.
- Exercise public behavior through inputs, actions, rendered output, emitted events or outgoing requests. Prefer labels, roles and visible names over styling selectors. Avoid private fields, incidental markup and assertions about framework internals.
- Replace the generated welcome assertion when the starter page is replaced. Check a meaningful user-visible outcome. Keep useful existing coverage. Never weaken assertions, change exclusions or remove a failing test merely to make a run pass.
- Do not leave focused tests such as `.only`. A temporary skip needs a specific reason, a way to restore the case and an explicit mention in the verification report.

### Worked example · stale responses

| Phase | Scenario |
| --- | --- |
| Arrange | Start a December read and hold its response. Prepare a November response with a distinct amount. |
| Act | Select November and resolve its read. Let the old read finish if still active. If the implementation cancelled it, verify cancellation instead of trying to flush a cancelled HTTP request. |
| Assert | The period, cards and accessible breakdown still show November. The prior request cannot replace the data or change the current loading or error state. |

Repeat with a previous account's request pending during sign-out. Verify that the next session never sees data from the old session.

## Select cases by risk

| Area | Observable outcomes |
| --- | --- |
| Components and navigation | Loading, successful empty result, data, failure and retry. Check accessible names, keyboard actions, period preservation and guard redirects. |
| Stores and signals | Derived values follow inputs. Rapid period changes, concurrent operations, failed saves, failed reloads after successful saves and logout leave consistent state. |
| Signal Forms | Creation, editing, reset, invalid submission, field errors and correction. A second click or Enter during a pending save must cause no extra write. Keep the draft after failure. Verify the approved cancellation policy. |
| Money and validators | Accept `12,50` as numeric `12.5` in the request. Reject excess precision such as `12,345`. Distinguish blank from zero. Test signs, bounds and required values against each field's contract. |
| HTTP clients | Confirm method, API path, parameters, headers, body, successful response, expected errors and absence of duplicate or unexpected requests. |
| Guards and interceptors | Session restoration, concurrent 401 responses, failed refresh, 403, replay limits, untrusted destinations and transport failure. Use fake credentials only. |
| Charts, pipes and mappings | Preserve server amounts and percentages. Check localized output, stable category colors, theme changes and accessible equivalents. Avoid assertions on canvas pixels. |

Consult the relevant conventions in `docs/state.md`, `docs/forms.md`, `docs/http.md` and `docs/design-system.md`. Cover the affected rows in proportion to the change.

### Angular HTTP tests

Use `provideHttpClientTesting()` and inject `HttpTestingController`. When configuring interceptors with `provideHttpClient(...)`, register it before the testing provider. Trigger the request, use `expectOne` to match the expected request, inspect its contents and use `flush` to deliver the response. Exercise network failures separately. Verify there are no outstanding unexpected requests in `afterEach`. A simulated response only validates the consumer's assumptions. Check the real API contract separately for integration work.

### Regression cases for an uncertain save

Simulate a committed expense with a lost response. Check that the draft stays in the active session, “Comprobar movimientos” is available and no second POST occurs on Enter, double-click or read retry. Test explicit rejection independently. A confirmed save followed by a failed reload allows only a new read. See the [recovery guide](errors.md).

## Line coverage goals

| Production code | Target |
| --- | ---: |
| Utilities and transformations | 95% |
| HTTP services | 90% |
| Stores | 90% |
| Guards and interceptors | 90% |
| Custom validators | 90% |
| Forms | 85% |
| Components | 80% |
| Overall Angular application | 85% |

These targets guide review. They do not block CI. Calculate the overall result from total covered lines divided by total eligible lines across the application. Count each production file once. For area reports use the most specific applicable group, such as forms for an editor component. State the actual scope and any exclusions. Include eligible files with no tests when measuring the application. A filtered run cannot establish global coverage.

The reviewed starter project has Vitest but lacks the coverage provider. Before enabling coverage, include a compatible `@vitest/coverage-v8` development dependency and reporting scope in an approved plan. Once configured, collect coverage from an unfiltered run.

```sh
npm test -- --watch=false --coverage
```

A complete, successful unfiltered coverage run can serve as the full test run. Report unmeasured coverage as unmeasured. Use uncovered lines to find missing behavior and prioritize high-risk paths. Review enforcement separately when a representative suite exists.

## Browser verification and future E2E tests

Use a real browser to verify responsive layouts, focus, overlays, touch interactions and chart readability. Record manual checks while browser automation is unavailable.

Playwright is the selected tool for future end-to-end (E2E) tests. Its dependencies and setup require an approved implementation plan. Start when a complete flow exists. Use isolated synthetic accounts and a controlled test environment. Keep tests independent. Verify stable user-visible outcomes across navigation and reloads.

Prioritize registration, login and logout, then category creation, editing and restoration, income and expense entry, period switching, budgets, mobile navigation and theme changes. A useful first financial flow is to enter a variable expense of “12,50”, save once, reload the selected month and verify the entry appears exactly once. Check that the entry is absent in another month.

## Verification report

Record focused specs and outcomes, full-suite counts, lint, build, coverage and browser checks when applicable. Distinguish passed, failed, skipped and unavailable checks. For each gap give the reason and the behavior still at risk. Record results in the existing plan when one applies. Do not claim a full pass on the basis of a filtered run.
