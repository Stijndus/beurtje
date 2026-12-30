import { Component, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="narrow">
      <h1>Nieuw wachtwoord</h1>
      @if (done()) {
        <p role="status">Je wachtwoord is gewijzigd.</p>
        <p><a routerLink="/inloggen">Inloggen</a></p>
      } @else {
        <form (submit)="$event.preventDefault(); submit()">
          <label>
            Nieuw wachtwoord
            <input type="password" [formControl]="password" autocomplete="new-password" />
            <small>Minimaal 8 tekens</small>
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button [disabled]="busy()">Wachtwoord opslaan</button>
        </form>
      }
    </main>
  `,
})
export class ResetPassword {
  private readonly auth = inject(Auth);
  readonly token = input('');
  readonly email = input('');
  protected readonly password = new FormControl('', { nonNullable: true });
  protected readonly busy = signal(false);
  protected readonly done = signal(false);
  protected readonly error = signal('');

  protected submit() {
    this.busy.set(true);
    const data = { token: this.token(), email: this.email(), password: this.password.value };
    this.auth.resetPassword(data).subscribe({
      next: () => {
        // The server has signed out every device, this one included.
        this.auth.clear();
        this.done.set(true);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      },
    });
  }
}
