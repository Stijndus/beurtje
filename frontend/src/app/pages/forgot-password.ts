import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="narrow">
      <h1>Wachtwoord vergeten</h1>
      @if (sent()) {
        <p role="status">
          Als er een account bestaat met dit e-mailadres, krijg je een e-mail met een link.
        </p>
      } @else {
        <form (submit)="$event.preventDefault(); submit()">
          <label>
            E-mailadres
            <input type="email" [formControl]="email" autocomplete="username" />
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button [disabled]="busy()">Stuur herstellink</button>
        </form>
        <p></p>
      }
      <p><a routerLink="/inloggen">Terug naar inloggen</a></p>
    </main>
  `,
})
export class ForgotPassword {
  private readonly auth = inject(Auth);
  protected readonly email = new FormControl('', { nonNullable: true });
  protected readonly busy = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');

  protected submit() {
    this.busy.set(true);
    this.auth.forgotPassword(this.email.value).subscribe({
      next: () => this.sent.set(true),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      },
    });
  }
}
