import { ApplicationConfig, inject } from '@angular/core';
import {
  provideRouter,
  withErrorBoundaries,
  withNavigationErrorHandler,
} from '@angular/router';
import { routes } from './app.routes';
import { routerBoundariesEnabled } from './boundary-mode';
import { ErrorReportingService } from './core/error-reporting.service';
import { GlobalErrorFallback } from './shared/global-error-fallback';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      ...(routerBoundariesEnabled ? [
        withErrorBoundaries({
          defaultErrorComponent: GlobalErrorFallback,
          onError: (error, details) => {
            inject(ErrorReportingService).report('view', error, details);
          },
        }),
      ] : []),
      withNavigationErrorHandler(event => {
        inject(ErrorReportingService).report('navigation', event.error);
      }),
    ),
  ],
};
