import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, errorMessage, VehicleInput } from '../core/api';
import { ConfirmButton } from '../core/confirm-button';

@Component({
  imports: [ReactiveFormsModule, RouterLink, ConfirmButton],
  template: `
    <main class="narrow">
      <h1>{{ id() ? 'Voertuig bewerken' : 'Voertuig toevoegen' }}</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Naam
          <input formControlName="name" />
          <small>Bijvoorbeeld Volkswagen Golf</small>
        </label>
        <div class="pair">
          <label>
            Kenteken
            <input formControlName="license_plate" autocapitalize="characters" />
          </label>
          <label>
            Bouwjaar
            <input type="number" formControlName="year" inputmode="numeric" />
          </label>
        </div>
        <label>
          Kilometerstand
          <input type="number" formControlName="odometer" inputmode="numeric" />
        </label>
        <div class="pair">
          <label>
            Interval (maanden)
            <input type="number" formControlName="service_interval_months" inputmode="numeric" />
          </label>
          <label>
            Interval (km)
            <input type="number" formControlName="service_interval_km" inputmode="numeric" />
          </label>
        </div>
        <small class="muted">
          Kijk in het onderhoudsboekje voor het juiste interval. Je krijgt een e-mail zodra een van
          de twee in zicht komt.
        </small>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button [disabled]="busy()">Opslaan</button>
        <a class="button quiet" [routerLink]="id() ? ['/voertuigen', id()] : '/voertuigen'">
          Annuleren
        </a>
        @if (id()) {
          <app-confirm-button
            label="Voertuig verwijderen"
            question="Al het gelogde onderhoud verdwijnt ook."
            (confirmed)="remove()"
          />
        }
      </form>
    </main>
  `,
})
export class VehicleForm implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  readonly id = input<string>();
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(FormBuilder).group({
    name: '',
    license_plate: '',
    year: null as number | null,
    odometer: null as number | null,
    service_interval_months: 12 as number | null,
    service_interval_km: 15000 as number | null,
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.busy.set(true);
    this.api.vehicle(id).subscribe({
      next: (vehicle) => {
        this.form.patchValue(vehicle);
        this.busy.set(false);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  protected submit() {
    this.busy.set(true);
    this.api.saveVehicle(this.id(), this.form.getRawValue() as VehicleInput).subscribe({
      next: (vehicle) => this.router.navigate(['/voertuigen', vehicle.id]),
      error: (e) => this.fail(e),
    });
  }

  protected remove() {
    this.busy.set(true);
    this.api.deleteVehicle(this.id()!).subscribe({
      next: () => this.router.navigateByUrl('/voertuigen'),
      error: (e) => this.fail(e),
    });
  }

  private fail(e: unknown) {
    this.error.set(errorMessage(e));
    this.busy.set(false);
  }
}
