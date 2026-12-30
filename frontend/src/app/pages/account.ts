import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [ReactiveFormsModule],
  template: `
    <main class="narrow">
      <h1>Account</h1>
      @if (auth.user(); as user) {
        <p>
          {{ user.name }}<br /><span class="muted">{{ user.email }}</span>
        </p>
      }
      <button type="button" class="quiet" (click)="logout()">Uitloggen</button>
      <section class="panel">
        <h2>Account verwijderen</h2>
        <p>Je account, voertuigen en al het onderhoud worden definitief verwijderd.</p>
        <form (submit)="$event.preventDefault(); remove()">
          <label>
            Wachtwoord ter bevestiging
            <input type="password" [formControl]="password" autocomplete="current-password" />
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button class="danger" [disabled]="busy()">Account definitief verwijderen</button>
        </form>
      </section>
    </main>
  `,
})
export class Account {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly password = new FormControl('', { nonNullable: true });
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected logout() {
    // Sign out here even when the server cannot be reached.
    this.auth.logout().subscribe({ next: () => this.leave(), error: () => this.leave() });
  }

  protected remove() {
    this.busy.set(true);
    this.auth.deleteAccount(this.password.value).subscribe({
      next: () => this.leave(),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.busy.set(false);
      },
    });
  }

  private leave() {
    this.auth.clear();
    this.router.navigateByUrl('/inloggen');
  }
}
