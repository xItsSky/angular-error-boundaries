# Angular 22.3: Keeping Your App Usable with Router Error Boundaries

Take a small office noticeboard. It has a home page, a notice page, and a few links. The user opens a notice, but an error stops Angular from displaying it.

We can log the error to understand what happened. But the user still needs something on screen.

I'd like to show a short message and a link back home. The header and navigation should keep working too.

Angular 22.3 adds Router Error Boundaries in Developer Preview. When a routed view fails, the router outlet can show another component in its place. That's our fallback. [Angular API: withErrorBoundaries](https://next.angular.dev/api/router/withErrorBoundaries)

We'll use this noticeboard for the code examples. You can find the full code in [angular-route-error-boundaries on GitHub](https://github.com/xItsSky/angular-route-error-boundaries).

## When a page fails to render

The header and navigation are outside `<router-outlet>`. When we open a page, only the content inside the outlet changes.

Our `Notice` component displays a message from a computed signal. This one throws an error when the template reads it:

```typescript
import { Component, computed } from '@angular/core';

@Component({
  selector: 'app-notice',
  template: `
    <h1>Notice</h1>
    <p>{{ message() }}</p>
  `,
})
export class Notice {
  readonly message = computed<string>(() => {
    throw new Error('Unable to format the notice');
  });
}
```

I throw the error on purpose here to keep the example simple. In an app, this could happen while preparing data for the template.

Without a boundary, we haven't told Angular what to show instead. Logging the error won't add an error message to the page. That doesn't mean every rendering error leaves the whole app blank, either.

## Start with a template boundary

Angular already has `@boundary` for part of a template. If that part fails to render, Angular shows the `@error` block instead. This feature is also in Developer Preview. [Angular template error boundaries](https://angular.dev/guide/templates/error-boundaries)

A parent page can import `Notice` and `RouterLink`, then wrap the notice like this:

```html
<p class="eyebrow">Notice preview</p>

@boundary {
  <app-notice />
} @error {
  <section class="error-card">
    <h1>The notice is unavailable</h1>
    <p>An unexpected error occurred.</p>
    <a routerLink="/home">Back to home</a>
  </section>
}
```

The "Notice preview" label is outside the block. It stays on screen when the notice fails. Only the content inside the boundary is replaced.

That's useful if the page also shows the office opening hours. We can still show those even if the notice is broken.

If the whole routed page needs a fallback, we can put it in the route configuration.

## Add a fallback to the route

First, we enable Router Error Boundaries in `provideRouter`:

```typescript
provideRouter(routes, withErrorBoundaries())
```

Then we add `errorComponent` to the notice route:

```typescript
{
  path: 'notice',
  loadComponent: () =>
    import('./features/notice/notice').then(m => m.Notice),
  errorComponent: NoticeErrorFallback,
}
```

Both parts are needed. Adding `errorComponent` alone won't enable the feature. [Angular Route API](https://angular.dev/api/router/Route)

We can lazy-load `Notice` with `loadComponent`. The fallback needs to be loaded with the route configuration, so I'd keep it small. [Router error boundary guide](https://next.angular.dev/guide/routing/error-boundaries)

```typescript
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <section class="error-card">
      <h1>Unable to display this notice</h1>
      <p>An unexpected error occurred.</p>
      <a routerLink="/home">Back to home</a>
    </section>
  `,
})
export class NoticeErrorFallback {
  readonly error = input<Error>();
}
```

Angular passes the error to the `error` input. We keep its message and stack trace out of the page. Those details belong in our logs. [Angular API: withErrorBoundaries](https://next.angular.dev/api/router/withErrorBoundaries)

```text
Office Board shell
├── Header
├── Navigation
└── Routed content
    └── Notice fails → NoticeErrorFallback
```

The fallback replaces the failed view. The rest of the layout stays in place. If we need route parameters or static route data in the fallback, `withComponentInputBinding()` can pass them to its inputs too. [Router error boundary guide](https://next.angular.dev/guide/routing/error-boundaries)

The layout matters here. If we put the navigation inside the failed component, it gets replaced too. Keeping it outside the outlet gives the user a way to leave the page. I'd sort that out before spending time on the error message.

Also, don't assume a boundary will save unsaved changes. If the page contains a draft, we still need to decide where to store it and how to restore it.

## Share a fallback and log the errors

We gave the notice its own fallback. For other pages, we can set a default in the same `provideRouter` call:

```typescript
withErrorBoundaries({
  defaultErrorComponent: GlobalErrorFallback,
  onError: (error, details) => {
    inject(ErrorReportingService).report('view', error, details);
  },
})
```

The route's `errorComponent` is used first. If it has none, Angular uses `defaultErrorComponent`. That's what happens on our Preferences page. The `onError` callback runs in the root injection context, so we can use `inject()` to get a service provided at the root. [Angular ErrorBoundaryOptions API](https://next.angular.dev/api/router/ErrorBoundaryOptions)

Here, `ErrorReportingService` handles the logs. It can remove sensitive data and send the error to our tracking tool. The fallback component doesn't need to know which tool we use. If the global error handler uses the same service, check that it doesn't report the same error twice.

Showing a fallback helps the user, but we still need to know that something broke.

I'd also avoid making the fallback depend on the same data as the broken page. If the fallback throws too, the error goes outside the outlet. Angular won't keep trying to render it in a loop. [Router error boundary guide](https://next.angular.dev/guide/routing/error-boundaries)

## A resolver error is different

Our Archive route has a resolver that throws:

```typescript
import { ResolveFn } from '@angular/router';

export const archiveResolver: ResolveFn<unknown> = () => {
  throw new Error('Unable to resolve archive');
};
```

The route uses `resolve: { archive: archiveResolver }`. The error happens during navigation, before Angular activates the Archive page. There is no Archive view to replace yet. Errors thrown by resolvers or guards need navigation error handling. [Router error boundary guide](https://next.angular.dev/guide/routing/error-boundaries)

We can handle these with `withNavigationErrorHandler` in `provideRouter`:

```typescript
withNavigationErrorHandler(event => {
  inject(ErrorReportingService).report('navigation', event.error);
})
```

This code only logs the error. If we want to send the user to another page, the handler can return a `RedirectCommand`. We still need to choose a destination that makes sense for the user. [Angular navigation error handler API](https://angular.dev/api/router/withNavigationErrorHandler)

## What remains usable

For our noticeboard, a broken notice is no reason to remove the navigation. The user still needs it. That's where I'd start when choosing a boundary: look at what can stay useful after the error.

If the notice shares a page with the office opening hours, a template boundary lets us keep those hours on screen. If the notice is the whole routed view, a route fallback gives that page something to show instead.

An empty noticeboard is different. Nothing has failed, so it only needs an empty state. A validation error also belongs in the normal page flow, where the user can correct it.

The fallback itself can stay small. Here, it explains the problem and links back home. A retry button would only repeat the same error, since our computed signal always throws.

Both APIs are still in Developer Preview. I'd pin the Angular version and test these cases before relying on them, since the usual compatibility guarantees don't apply yet. [Angular release policy](https://next.angular.dev/reference/releases)

The [full code is on GitHub](https://github.com/xItsSky/angular-route-error-boundaries). The notice is still broken, but the user has somewhere to go while we fix it.
