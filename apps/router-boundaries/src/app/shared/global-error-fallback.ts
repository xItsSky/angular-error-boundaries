import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <section class="error-card">
      <h1>This page is unavailable</h1>
      <p>An unexpected error occurred.</p>
      <a routerLink="/home">Back to home</a>
    </section>
  `,
})
export class GlobalErrorFallback {
  readonly error = input<Error>();
}
