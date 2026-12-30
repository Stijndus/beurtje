import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, errorMessage, LogInput } from '../core/api';
import { ConfirmButton } from '../core/confirm-button';
import { centsToInput, parseCents, today } from '../core/format';

@Component({
  imports: [ReactiveFormsModule, RouterLink, ConfirmButton],
  template: `
    <main class="narrow">
      <h1>{{ logId() ? 'Onderhoud bewerken' : 'Onderhoud loggen' }}</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Wat is er gedaan?
          <input formControlName="title" />
          <small>Bijvoorbeeld grote beurt of nieuwe banden</small>
        </label>
        <label class="check">
          <input type="checkbox" formControlName="is_service" />
          Dit was een beurt
          <small>De volgende beurt wordt vanaf hier berekend.</small>
        </label>
        <label>
          Datum
          <input type="date" formControlName="performed_on" />
        </label>
        <div class="pair">
          <label>
            Kilometerstand
            <input type="number" formControlName="odometer" inputmode="numeric" />
          </label>
          <label>
            Kosten in euro
            <input formControlName="cost" inputmode="decimal" placeholder="0,00" />
          </label>
        </div>
        <label>
          Notities
          <textarea formControlName="notes" rows="3"></textarea>
        </label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button [disabled]="busy()">Opslaan</button>
        <a class="button quiet" [routerLink]="['/voertuigen', id()]">Annuleren</a>
        @if (logId()) {
          <app-confirm-button
            label="Onderhoud verwijderen"
            question="Weet je het zeker?"
            (confirmed)="remove()"
          />
        }
      </form>
    </main>
  `,
})
export class LogForm implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  readonly id = input.required<string>();
  readonly logId = input<string>();
  protected readonly busy = signal(true);
  protected readonly error = signal('');
  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: '',
    is_service: false,
    performed_on: today(),
    odometer: null as number | null,
    cost: '',
    notes: '',
  });

  ngOnInit() {
    if (!this.logId()) {
      this.api.vehicle(this.id()).subscribe({
        next: (vehicle) => {
          // Prefill, unless the user already started typing.
          if (this.form.controls.odometer.pristine) {
            this.form.patchValue({ odometer: vehicle.odometer });
          }
          this.busy.set(false);
        },
        error: (e) => this.error.set(errorMessage(e)),
      });
      return;
    }
    this.api.logs(this.id()).subscribe({
      next: (logs) => {
        const log = logs.find((l) => String(l.id) === this.logId());
        if (!log) return this.error.set('Dit onderhoud is niet gevonden.');
        this.form.patchValue({
          ...log,
          cost: centsToInput(log.cost_cents),
          notes: log.notes ?? '',
        });
        this.busy.set(false);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  protected submit() {
    const { cost, ...data } = this.form.getRawValue();
    const cost_cents = parseCents(cost);
    if (cost_cents === null) return this.error.set('Vul de kosten in als bedrag, zoals 349,95.');
    this.busy.set(true);
    const log: LogInput = { ...data, cost_cents };
    this.api.saveLog(this.id(), this.logId(), log).subscribe({
      next: () => this.router.navigate(['/voertuigen', this.id()]),
      error: (e) => this.fail(e),
    });
  }

  protected remove() {
    this.busy.set(true);
    this.api.deleteLog(this.id(), this.logId()!).subscribe({
      next: () => this.router.navigate(['/voertuigen', this.id()]),
      error: (e) => this.fail(e),
    });
  }

  private fail(e: unknown) {
    this.error.set(errorMessage(e));
    this.busy.set(false);
  }
}
