import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="narrow">
      <h1>Inloggen</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          E-mailadres
          <input type="email" formControlName="email" autocomplete="username" />
        </label>
        <label>
          Wachtwoord
          <input type="password" formControlName="password" autocomplete="current-password" />
        </label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button [disabled]="busy()">Inloggen</button>
      </form>
      <p></p>
      <p><a routerLink="/registreren">Account maken</a></p>
      <p><a routerLink="/wachtwoord-vergeten">Wachtwoord vergeten?</a></p>
    </main>
  `,
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  /** Page the user was sent here from. */
  readonly terug = input<string>();
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected submit() {
    if (this.form.invalid) return this.error.set('Vul je e-mailadres en wachtwoord in.');
    this.busy.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.terug() ?? '/voertuigen'),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      },
    });
  }
}
