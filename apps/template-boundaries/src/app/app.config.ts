import { ApplicationConfig, inject } from '@angular/core';
import { provideRouter, withNavigationErrorHandler } from '@angular/router';
import { routes } from './app.routes';
import { ErrorReportingService } from './core/error-reporting.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withNavigationErrorHandler(event => {
        inject(ErrorReportingService).report('navigation', event.error);
      }),
    ),
  ],
};
