# SpendoraWeb

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code quality

Use Node.js 24 (24.15.0 or a compatible later 24.x release) and npm 11.12.1.
Run these commands from the project root with the local development dependencies installed.

| Command | Effect |
| --- | --- |
| `npm run lint` | Check application TypeScript, specs and Angular templates. Errors fail the command. Warnings remain visible. |
| `npm run format:check` | Check formatting without editing files. Differences fail the command. |
| `npm run lint:fix` | Apply available ESLint fixes. Review the diff and resolve remaining diagnostics. |
| `npm run format` | Rewrite the selected source and configuration files with Prettier. |

ESLint uses typescript-eslint with type information and angular-eslint for components,
inline and external templates, and accessibility. Handle promise rejections explicitly.
Only the startup rejection handler may report an error directly to the console.

Prettier, EditorConfig and Git use LF for the selected project files on Windows and Linux.
Keep the two formatting scripts in sync. Markdown, generated output, vendor files, lockfiles
and personal launch and task configurations are outside the formatting scope.
Review changes before staging and repeat both checks after applying fixes.

### VS Code

Open the repository root as the workspace and manually install the recommended Angular
Language Service, ESLint and Prettier extensions. In a trusted workspace, verify the local
tool versions in the ESLint and Prettier output channels. Prettier formats TypeScript,
HTML, CSS, JSON and JSONC on save. Explicit saves also apply selected ESLint fixes to
TypeScript and templates. Use normal save to respect the ignore rules. A second save
should produce no further changes.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
