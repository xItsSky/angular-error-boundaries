# Validation status

The article and demo code are under development. No Angular build or browser test has passed yet.

## Environment

- Default Node.js: 22.22.2, below Angular 22's minimum.
- Compatible Node.js available locally: 22.22.3. The repository pins it in `.nvmrc`.
- npm: 10.9.7.
- Branch: `version-1`, created by the author.
- Registry access from the sandbox: `ENOTFOUND registry.npmjs.org`.

## Checks performed

- Confirmed that the cached `@angular/router@22.3.0` archive declares `withErrorBoundaries`, `ErrorBoundaryOptions`, `defaultErrorComponent`, and `onError(error, details?)`.
- Confirmed Angular 22.3.0's Node and TypeScript requirements in cached package metadata.
- Confirmed the Angular build package's `unit-test` builder supports the configured `runner` and `tsConfig` options.
- Attempted offline dependency resolution with Node 22.22.3: failed with `ENOTCACHED` for Playwright package metadata.
- Attempted `npm test -- --list`: failed because Playwright is not installed. No browser tests ran.
- Attempted `npm run build`: Nx could not find its workspace modules because dependencies are not installed. No Angular compilation ran.
- Attempted `npm run test:unit`: the same missing Nx workspace modules prevented execution.
- Parsed all 18 JSON configuration files and checked local TypeScript import targets and external template paths.
- Checked four complete article snippets against the corresponding source files. They match.
- Checked the article for setup commands and the word "demo"; neither is present.
- Verified that Git HEAD still equals `3085b6dfc11eb70a5aa13dd0ab48a1b4d608958a`; no commits were created.
- An independent static review found no concrete correctness blockers. It checked the route fallback behavior and test assumptions against the cached router implementation, and the test configuration against the cached build package. This does not replace a successful build or test run.

## Remaining checks

- Resolve and audit exact package versions, then generate lockfiles.
- Compile all three applications and the same-version control.
- Run the browser tests and record the actual unhandled-error behavior.
- Verify fallback input binding and reporting.
- Capture screenshots from the running applications.

The README distinguishes intended behavior from observed results. The article remains an editorial draft until the applications have been built and tested. No deployment, push or commit has been performed.
