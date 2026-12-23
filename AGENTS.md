# Spendora web · 1.2

## Autonomy and approval

Communicate with the user in Spanish, including plans and verification reports. Use English for code, API names and technical identifiers. Use Spanish (es-ES) for user-facing messages.

Before starting or resuming, read the applicable repository work method and decision register. Inspect branch, HEAD, status, user edits, relevant code and tests. Search relevant local plan directories explicitly, including ignored files. Keep one active implementation per working directory. Preserve checkpoints and verify permission on resumption. Never infer authorization from a backup or a status.

Only the official plan template is public. Never stage, force-add, commit, publish, remove or disclose real plans or private metadata in public artifacts. Report tracked plans privately. Keep directly affected guides current within scope. Change instructions, policies and templates only on explicit request. Assess ADR impact in every plan. Author planned ADRs only during the approved implementation phase.

### Git operations

Read the applicable Git workflow before branch work or preparing a change for review. Keep reviews read-only. While implementation approval is pending, write only the plan and its directories. In authorized maintenance or implementation, ordinary fetch without pruning from the expected origin is allowed. Branch creation, switching, pull and conflict resolution need explicit permission. Permission to create a branch alone does not authorize switching to it. Commit permission alone does not authorize staging. Never commit or push directly to master or develop. Leave history rewrites to the user. Leave staging, commits, pushes, PR publication, merges and branch deletion to the user unless specifically delegated. Use task branches and PRs for integration. Propose English Conventional Commit messages and English PR titles and descriptions for completed changes. Keep plans and user reports in Spanish.

### Classify the actual change

- A review or analysis alone is read-only. Report evidence, impact and recommendations. Write a plan when a feature or its plan is requested.
- Handle requested maintenance autonomously within scope. This includes restoring behavior established by an accepted rule, contract or test, behavior-preserving refactoring, tests of existing behavior, documentation and tooling fixes.
- Always plan a new capability or extension, however small, even if listed in the MVP or called a bug. Also plan significant functional or architectural fixes and material changes to agreed behavior, financial rules, ownership, permissions, data exposure, security, public contracts or layer boundaries. If classification is uncertain, plan first.
- Every new direct dependency, including a development or test tool, must be named and justified in an approved plan. If one becomes necessary during maintenance, plan it before adding it. Restoring already declared packages during authorized work is routine.
- Commit, push, publish a PR, deploy or perform a destructive action only with explicit user permission for that action. Approval to implement grants none of these permissions.

### Plan and stop for work requiring approval

1. Inspect code, tests, contracts and constraints read-only. Before implementation approval, the only permitted project writes for planned work are the plan and its containing directories. Do not write code, tests, prototypes, patches or configuration, install packages, generate clients or migrations, change data or write to Git.
2. Locate the task by ID and scope in the available repositories. Keep one plan at its original path for the entire task, even if it later spans both repositories. If a known plan is inaccessible, request its location or access. Never create a competing copy.
3. For a new plan, copy `docs/plans/_template/plan.md` to `docs/plans/<slug>/plan.md` in the host repository. Start in the affected repository. For a new joint task use `spendora-api` when both are available. With a single checkout, use it and record missing evidence. Never create plans in the parent directory that coordinates the two repositories.
4. Record revision, evidence, scope, feasibility, alternatives, risks, affected files, steps, rollback, acceptance checks and unresolved decisions. For each new package give name, version or range, target, reason and alternative. Choose Simple, Standard or Complex by risk and explain why. Use an English kebab-case slug.
5. Set `PendingApproval`. Present the path, revision, recommendation and blockers or decisions. Request explicit implementation permission when ready. End the planning turn here.

### Implement and resume planned work

- Verify an explicit user message authorizing implementation of the presented revision and phase. The initial request, design agreement, silence or plan status alone cannot authorize implementation. Never self-approve. On resumption verify the current revision, authorization, scope and relevant changes. Ask only if evidence is missing or ambiguous.
- Record permission and scope. Resolve blockers before coding. Proceed autonomously within the approved phase. Implement only what it needs. Never scaffold speculative abstractions, services or future features from examples.
- If scope expands or a material decision changes, pause the affected work. This includes a change from one repository to two. Increment the revision in the same file, retain history, mark the new revision PendingApproval, clear its permission and present it for fresh authorization. Never transfer approval to a new revision. Editorial clarifications and progress updates keep the revision.
- During planned work, update `plan.md` as each step starts, finishes or becomes blocked. Record actual checks, results and omissions. Leave unauthorized phases pending. Finish with verified outcomes, limitations and remaining work.

### Working across repositories

Read the AGENTS.md of each affected repository you can access. Review nearby code and tests. Choose the simplest solution within scope and explain necessary departures. A standalone checkout must work without the parent or sibling. For joint work, plan both phases and rollback together. One explicit approval can cover both. Deliver the API first and verify its contract and tests before updating Angular. Respect phase boundaries. If a checkout is missing, verify what is available and identify unverified integration. Report results separately. Preserve unrelated edits.

## Start here

Read the [work method](docs/work-method.md) and [decision register](docs/decisions/README.md) before work.

Use the [plan template](docs/plans/_template/plan.md). Inspect the source, tests and actual API behavior first. Account for user flows, state, session, API readiness, accessibility, responsive layouts, errors and verification. A planned route or placeholder still requires approval.

Read the relevant guides before planning, changing or reviewing each area. Requirements apply within scope. Defaults may be adjusted with a documented reason. Examples and open decisions grant no permission to implement.

| Area | Guide |
| --- | --- |
| Branches, permissions and review | [Git workflow](docs/git-workflow.md) and [PR template](.github/pull_request_template.md) |
| Feature boundaries, names, components, routes and guards | [Application structure and routing](docs/architecture.md) |
| State ownership, signals, async work and month changes | [State](docs/state.md) |
| Models, API clients, credentials, renewal, interceptors and retries | [HTTP and sessions](docs/http.md) |
| Editing, monetary input and validation | [Forms](docs/forms.md) |
| Layout, editor choices, accessibility, themes and charts | [Design system](docs/design-system.md) |
| Recovery, confirmations and diagnostics | [Errors and notifications](docs/errors.md) |
| Loading, cache, assets, pagination and measurement | [Performance](docs/performance.md) |
| Focused tests, complete checks, coverage and browser verification | [Testing](docs/testing.md) |

## Implementation boundaries

- Organize standalone Angular code by feature. Keep zoneless change detection, strict TypeScript and strict templates. Use modern kebab-case names, separate TypeScript, HTML and component CSS, and colocated specs. Keep pages responsible for orchestration and reusable UI independent of business features.
- Use typed inputs, outputs, signals and computed values. Default to `inject()` for dependencies. Start with local state. Use RxJS for HTTP, cancel superseded reads and reject stale results after month or account changes. Default to typed Signal Forms and reuse editors where the rules coincide.
- Lazy-load routes. Preserve explicit `?period=yyyy-MM` in monthly navigation. Obtain the default month from the backend's Europe/Madrid calendar. Never derive financial totals in the browser. Confirm contracts against OpenAPI and real HTTP behavior before writing manual models.
- Use relative `/api/v1` URLs and the local proxy. Keep the access JWT in memory and leave the HttpOnly refresh cookie to the browser. Never persist credentials or personal data in application storage. Use the agreed CSRF header and trusted origins. Coordinate refresh across tabs. Clear personal state on logout and account changes.
- Require explicit server confirmation for financial writes. For an uncertain save, offer “Comprobar movimientos” and prevent accidental resubmission. Never automatically repeat an uncertain write. After confirmed success and a failed reload, retry only the read. Keep actionable errors local and successful confirmations brief and discreet.
- Use es-ES, EUR and accessible Spanish labels. Prefer decimal commas, validate the entire amount before conversion and reject excess precision. Target WCAG 2.2 AA, mobile-first layouts, light, dark and system themes from the first UI work. Store only the non-sensitive theme preference in localStorage. Prioritize a few monthly indicator cards and useful, accessible charts.
- Keep existing dependencies and production limits unless a change is explicitly approved. Measure the effect of significant performance changes. Introduce numbered expense pages only when justified by volume and an agreed API contract. Keep authorization, ownership and historical rules in the API. Do not edit the sibling repository outside scope.

## Verification

- Use Node 24 compatible with the locked CLI and npm as specified by `package.json`. Use the committed lockfile. For authorized work on a clean checkout run `npm ci`. Never reuse dependencies from another OS. Keep the lockfile aligned with authorized dependency changes. Apply the approval rule to new npm packages, including devDependencies.
- For authorized code or configuration changes, run the directly affected specs first and repeat them while iterating. Include relevant consumers of shared code. If the impact is unclear, expand the selection. Before finishing, run all three checks below from the repository root on the final state, with no test filters. For documentation-only changes, use the documentation checks below.

```sh
npm run lint
npm test -- --watch=false
npm run build
```

- Use `npm start` for local checks on port 4200. For UI changes verify narrow and wide layouts, keyboard navigation, loading, empty, error and populated states as relevant. For documentation-only changes verify commands, links and configuration references.
- Report checks that passed, failed or were skipped. Identify pre-existing failures separately. Do not suppress ESLint, loosen strictness, raise bundle budgets or remove meaningful tests to pass a check.

- Use Vitest, jsdom and Angular TestBed where needed. Test behavior and add a regression case for each reproducible defect. Replace the welcome test when replacing the placeholder. Report skipped checks. The 85% overall line target is advisory. Plan Playwright separately when complete workflows exist.
