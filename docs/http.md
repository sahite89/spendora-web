# Spendora web HTTP services and interceptors

Apply these rules alongside the [Angular instructions](../AGENTS.md) and [state guide](state.md). These are conventions for approved changes. They do not authorize implementing a service or altering the backend.

## Configuration and services

- Configure Angular `HttpClient` with `provideHttpClient(withInterceptors([...]))` in `src/app/app.config.ts` when adding the first HTTP feature. Check existing providers first. Use functional interceptors and verify their order.
- Centralize the API prefix in one `InjectionToken<string>` named `API_BASE_URL`, with a factory returning `/api/v1`. Inject it in services. Avoid creating environment files solely for this prefix. If deployment requirements change, supply the approved public configuration through the token. Never expose secrets in frontend configuration.
- Preserve the local `/api` proxy. Verify `angular.json` uses `proxy.conf.json` and coordinate changes with the API profile. Check actual methods, paths, response status and content type through the proxy. The reviewed target is `http://localhost:5192`. Keep that origin out of feature services.
- Use independent, stateless services per responsibility, such as `CategoriesApi` and `BudgetsApi`. Avoid a generic CRUD base class. Define methods for verified operations only. Use typed request and response models, `Observable<T>` or `Observable<void>` for bodyless results. Return observables to the caller. Keep presentation and subscription decisions outside the API service.
- Pass query parameters with `params` or `HttpParams`. Respect the endpoint's distinction between path and query parameters. For example, the browser route `/dashboard?period=2026-12` targets a period in the API path for the planned summary. Keep HTTP models aligned with verified OpenAPI. Avoid `any`. Narrow unknown error bodies before use.

## Functional interceptors

Register the following in request order. Responses pass back through the chain in reverse. Keep final error normalization outside authentication recovery.

1. `errorInterceptor` normalizes final HTTP and transport errors. Preserve status, stable business code, safe field messages, request-wide errors and `traceId` when available. Handle `ProblemDetails`, `ValidationProblemDetails`, missing bodies and unexpected response formats. Propagate a typed error. Avoid global notifications, business dialogs and exposing raw responses.
2. `authInterceptor` attaches a bearer token only to protected Spendora API requests. Coordinate eligible 401 recovery with the authentication service. Exclude authentication actions from recursive renewal. After successful refresh, retry an eligible request at most once in the same session and only when safe. Never renew on 403. Follow the session and cross-tab rules in the main instructions.
3. `csrfInterceptor` adds the agreed custom header to trusted authentication POSTs, including login, refresh and logout. Confirm the header and trusted origins with the backend during planning. Do not invent a header contract.

Before adding credentials or sensitive headers, verify the resolved destination against the trusted API origin and path boundaries. Reject lookalike origins and unrelated paths for credential attachment. Never attach Spendora credentials to external services. Keep the refresh cookie under browser control.

## Recovery and presentation

- Keep retries for transient failures separate from authentication recovery. Avoid blanket retry operators. Consider bounded retries for safe reads only when justified. Do not automatically replay a POST after a network failure. Require verified idempotence and a reason before retrying PUT or DELETE. Never blindly retry login, refresh or logout.
- A lost response may follow a committed write. Reconcile uncertain outcomes before repeating financial changes. If saving succeeded but reloading totals failed, retry the read only.
- Each feature decides how to present errors. Show 400 field errors on the form, distinguish denied access and missing resources, and choose a 409 recovery action by verified code. For an archived category, let the feature offer restoration. Handle outages separately from invalid sessions. Use safe Spanish messages and an available server trace reference for unexpected failures.
- Scope pending state to each affected area. Disable the relevant save or login button during submission and show progress there. Use list or dashboard skeletons for initial reads. Keep unrelated controls usable. Keep routine token renewal unobtrusive. Session restoration may have its own startup loading view. Avoid a global spinner interceptor.

## HTTP verification

- Use `HttpTestingController` with `provideHttpClientTesting()`. When configuring interceptors, register `provideHttpClient(...)` before the testing provider. Match method, URL, parameters, body and headers. Flush both success and failure cases. Verify no unexpected requests remain.
- Check external destinations receive no credentials, the expected CSRF scope, parallel 401s, refresh failure, a single eligible replay, 403 without refresh and no blind retries after ambiguous writes. Verify error normalization happens after recovery and an invalid response body does not break the UI.
- Check that parallel requests update only their own indicators. Cover error, cancellation and repeated submission. Use synthetic data and fake credentials throughout tests.

## Contract and session boundaries

- Keep error presentation and loading indicators local to the affected action or screen. Avoid global spinners, automatic global notifications and blanket retries. Never send Spendora credentials to third-party destinations.
- Write TypeScript request and response models manually from the verified OpenAPI contract and HTTP examples. Confirm field names, status, content type, required properties, nulls and empty responses. A required nullable field uses `field: string | null` for a string. Use `field?: string` only when omission is allowed and explicit null is not. Never infer a financial DTO from placeholder text.
- Preserve wire formats for IDs, string enums, date-only values, periods and instants. Keep numeric amounts numeric. Report missing schemas and mismatches before wiring a screen. Incompatible changes require a plan and explicit implementation approval. Defer automatic type and client generation. If introduced later under an approved plan, use the verified schema and never hand-edit generated files.
- Keep the access JWT in memory only. Let the server manage the HttpOnly refresh cookie. Never persist either token in Web Storage, IndexedDB or caches. Attach credentials only to trusted first-party endpoints. Use the agreed custom CSRF header on authentication POSTs. Verify the header and trusted origin contract with the API, including the development proxy.
- Restore on reload with a bodyless POST to `/api/v1/auth/refresh` before deciding protected navigation. Use the server's `expiresAt`. The defaults are 10 minutes per JWT, 7 days idle and 30 days absolute. Never extend idle sessions with background keep-alives. Terminal authentication failure clears personal state and leads to login. Show a retryable connection state for outages.
- Share one pending renewal within the app and serialize renewals across tabs using the same cookie. Reuse of a consumed refresh credential revokes that session. Do not retry a refresh blindly. After a successful refresh, retry an eligible protected 401 request at most once and only within the same session. Never renew on 403 or recursively on auth actions. Guards help navigation. The API enforces access.
- Logout must request immediate server revocation, clear local state and notify tabs for that session. Discard stale responses after logout or an account change. Never report server revocation as confirmed after a network failure. Other devices stay signed in. Test reload, outages, parallel 401s, concurrent tabs, logout during renewal and isolation across users.
- Handle validation errors from `ValidationProblemDetails`, other API errors from `ProblemDetails` and missing bodies safely. Use stable codes where available. For unexpected failures, show a safe Spanish message and the server’s `traceId` as a reference when present. Omit the reference if absent. Never invent one, display internal exceptions or log sensitive data.

Before implementing registration, verify the approved public response for duplicate accounts. Resolve CSRF header and origin details with the API. Test conflicting credentials, lost refresh responses, concurrent tabs and reload after unconfirmed logout. Keep unrelated device sessions active.
