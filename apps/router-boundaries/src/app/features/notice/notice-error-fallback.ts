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
