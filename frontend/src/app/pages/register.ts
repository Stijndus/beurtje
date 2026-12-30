import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="narrow">
      <h1>Account maken</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Naam
          <input formControlName="name" autocomplete="name" />
        </label>
        <label>
          E-mailadres
          <input type="email" formControlName="email" autocomplete="username" />
        </label>
        <label>
          Wachtwoord
          <input type="password" formControlName="password" autocomplete="new-password" />
          <small>Minimaal 8 tekens</small>
        </label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button [disabled]="busy()">Account maken</button>
      </form>
      <p></p>
      <p>Heb je al een account? <a routerLink="/inloggen">Inloggen</a></p>
    </main>
  `,
})
export class Register {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: '',
    email: '',
    password: '',
  });

  protected submit() {
    this.busy.set(true);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl('/voertuigen'),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      },
    });
  }
}
