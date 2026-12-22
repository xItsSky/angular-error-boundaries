import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ErrorReportingService {
  /** Writes local diagnostics. Replace with sanitized telemetry in production. */
  report(scope: 'view' | 'navigation', error: unknown, details?: unknown): void {
    console.error(`[${scope}]`, error, details);
  }
}
