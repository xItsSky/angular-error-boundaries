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
