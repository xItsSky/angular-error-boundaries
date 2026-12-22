import { Component } from '@angular/core';

@Component({
  template: `
    <p class="eyebrow">Office Board</p>
    <h1>Home</h1>
    <section class="card">
      <h2>A small place for office notices</h2>
      <p>Read the current notice, adjust your preferences, or browse the archive.</p>
      <p class="note">These examples deliberately fail on Notice, Preferences and Archive. Home stays available.</p>
    </section>
  `,
})
export class Home {}
