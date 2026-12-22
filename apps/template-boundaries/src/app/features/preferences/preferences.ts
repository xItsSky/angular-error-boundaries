import { Component, computed } from '@angular/core';

@Component({
  template: `
    <h1>Preferences</h1>
    <p>{{ summary() }}</p>
  `,
})
export class Preferences {
  readonly summary = computed<string>(() => {
    throw new Error('Unexpected preferences data');
  });
}
