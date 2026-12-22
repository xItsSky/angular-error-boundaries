# Article and executable demos

**Goal:** Publish an English article draft alongside three runnable Angular examples in this repository. Do not commit or push.

**Approach:** Nx runs independent Angular CLI projects. Each application owns its dependencies so the comparison can use different Angular versions. Keep the existing editorial brief and the user's IDE files.

## Work

- [x] Create `article.md` with repository links and code examples. Keep installation instructions in the README.
- [ ] Verify available Angular, CLI, TypeScript, Nx and Playwright versions before installing packages.
- [x] Add independent applications in `apps/without-boundaries`, `apps/template-boundaries` and `apps/router-boundaries`.
- [x] Add browser tests for route fallbacks, navigation, reporting and the template fallback.
- [x] Add a same-version control build with Router Error Boundaries disabled.
- [ ] Build all applications and run tests; record actual results in `docs/validation.md`.
- [x] Review the implementation and apply `humanizer` to the final prose.

## Checks that matter

The notice fallback must take precedence over the global fallback. The header and navigation must remain usable after a caught view error. A failing resolver must report a navigation failure without displaying a route-rendering fallback. Browser tests must reject unexpected exceptions instead of suppressing all errors. The same-version control must use the same routes and components as the router demo.

## Current constraints

The repository is on the user-created `version-1` branch. npm registry access currently fails inside the sandbox. An elevated registry query is pending. Offline dependency resolution also fails because package metadata is missing. Until dependencies can be resolved and installed, runtime checks remain outstanding.

## Author's revisions

Use a small office noticeboard instead of a product dashboard. The article explains concepts through code and links to the repository; it contains no setup walkthrough. Preserve the original README in `docs/editorial-brief.md`, then replace it with English repository documentation. Do not commit or push.
