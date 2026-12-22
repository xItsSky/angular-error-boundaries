import { Component, signal, VERSION } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { routerBoundariesEnabled } from './boundary-mode';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  readonly angularVersion = VERSION.full;
  readonly example = routerBoundariesEnabled ? 'Router boundary' : 'Router boundary disabled';
  readonly pinned = signal(false);
}
