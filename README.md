# Angular Router Error Boundaries

Code examples for [Angular 22.3: Keeping Your App Usable with Router Error Boundaries](article.md).

A small office noticeboard shows the difference between an unhandled rendering error, a template `@boundary`, and a route's `errorComponent`. The same header and navigation surround each example. There is no backend or UI component library.

> The applications and tests are written, but dependency installation and runtime verification are still pending. Lockfiles have not been generated. See [validation status](docs/validation.md) for the checks completed so far.

## Projects

Nx runs three independent Angular CLI applications. Each has its own `package.json` and installation directory so Angular versions do not need to be shared across projects.

| Project | Angular | CLI / build tools | Purpose | Port |
| --- | --- | --- | --- | --- |
| `without-boundaries` | 22.1.3 | 22.1.5 | A rendering error without a fallback | 4201 |
| `template-boundaries` | 22.2.6 | 22.2.7 | A template `@boundary` around the notice | 4202 |
| `router-boundaries` | 22.3.0 | 22.3.0 | A local route fallback, a global fallback and reporting | 4203 |
| `router-boundaries` control configuration | 22.3.0 | 22.3.0 | The same routes with `withErrorBoundaries()` disabled | 4204 |

These are the versions selected in the manifests, not a successfully tested compatibility matrix. The router example uses 22.3.0, whose published package archive is available in the local cache; the original editorial brief proposed 22.3.4. Registry availability and dependency audits must be checked before finalizing the versions.

The applications duplicate a small amount of code deliberately. Each example is self-contained, and framework code compiled against one Angular version is not shared with another.

## Requirements

Use Node.js 22.22.3, as specified in `.nvmrc`, and npm. Angular 22 also supports compatible Node 24 and 26 releases; check [Angular's version requirements](https://angular.dev/reference/versions).

With nvm:

```bash
nvm install
nvm use
```

## Install

```bash
npm install
npm run setup
```

The first command installs Nx and Playwright at the root. The second installs the three Angular applications independently. There are no npm workspace dependencies between them.

Each install creates a lockfile. Until those lockfiles have been generated and reviewed, transitive dependency resolution is not fixed. Once lockfiles are included, clean installations should use `npm ci` in the root and each application.

## Start an application

Run one command per terminal:

```bash
npm run start:before
npm run start:template
npm run start:router
npm run start:control
```

Open the corresponding address, for example [the router example](http://127.0.0.1:4203). The control configuration on port 4204 changes only the boundary feature switch, keeping the Angular version and routes the same.

To work without Nx, the applications also expose their local CLI scripts:

```bash
npm --prefix apps/router-boundaries start
npm --prefix apps/router-boundaries run build
```

Hot module replacement is disabled in development servers so a source edit does not affect the error comparison.

## Routes

| Route | Behavior under examination |
| --- | --- |
| `/home` | A healthy page and a destination after a failure |
| `/notice` | A computed signal throws while rendering; the template and router examples provide their own fallback |
| `/preferences` | A second rendering failure; the router example uses the global fallback |
| `/archive` | A resolver throws before activation; `withNavigationErrorHandler()` reports the navigation error |

The **Pin workspace** button lives outside the outlet. Pin it, open a failing page, then use it again to check that the shell remains interactive and retains its state.

Errors are intentional and logged to the browser console. The fallback UI does not expose their messages or stack traces. There is no automatic retry: the failing computations always throw.

## Build and test

```bash
npm run build
npm run test:unit
npm run browsers
npm test
```

- `build` compiles the three applications and the same-version control.
- `test:unit` uses Angular's Vitest runner to exercise the router fallback and its error input.
- `browsers` downloads Playwright's Chromium browser.
- `test` starts all four servers and checks the rendered pages, navigation, shell state and error reporting.

The browser suite accepts only the expected error messages for each failing scenario and rejects other console errors and uncaught exceptions. It also checks keyboard navigation from the fallback and layout at a narrow viewport. These are intended assertions; consult the validation report for execution results.

Playwright requires ports 4201 through 4204 to be free. It does not reuse an existing server, which prevents a test from silently connecting to the wrong application.

## Source map

```text
article.md                         English article draft
apps/
  without-boundaries/              Angular 22.1 example
  template-boundaries/             Angular 22.2 template boundary
  router-boundaries/               Angular 22.3 route boundaries
    src/app/
      app.config.ts               Router providers and reporting hooks
      app.routes.ts               Route definitions
      boundary-mode*.ts           Same-version control switch
      features/notice/            Failing view and specific fallback
      features/preferences/       Failure handled by the global fallback
      features/archive/           Failing resolver
      shared/                     Global fallback
      core/                       Console reporting adapter
e2e/                              Playwright scenarios
playwright.config.ts              Four local server configurations
docs/validation.md                Actual verification results and open work
docs/editorial-brief.md            Original author notes, preserved in French
```

## Scope

Both template and Router Error Boundaries are preview APIs in the versions used here. The examples focus on rendering failures and their distinction from navigation errors. Nested outlets, fallback failures, guards, resources, SSR and advanced recovery need separate verification before drawing conclusions about them.

The console reporter is a local example. A production adapter should redact sensitive data and integrate with the application's monitoring system.

## References

- [Article](article.md)
- [Repository on GitHub](https://github.com/xItsSky/angular-route-error-boundaries)
- [Template error boundaries](https://angular.dev/guide/templates/error-boundaries)
- [Router error boundaries](https://next.angular.dev/guide/routing/error-boundaries)
- [Navigation error handler](https://angular.dev/api/router/withNavigationErrorHandler)
