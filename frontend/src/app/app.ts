import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from './core/auth';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  template: `
    <header class="bar">
      <div>
        <a routerLink="/" class="logo">Beurtje</a>
        @if (auth.user()) {
          <a routerLink="/account">Account</a>
        }
      </div>
    </header>
    <router-outlet />
  `,
})
export class App {
  protected readonly auth = inject(Auth);
}
