import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, errorMessage, Vehicle } from '../core/api';
import { formatKm, serviceText } from '../core/format';

@Component({
  imports: [RouterLink],
  template: `
    <main>
      <div class="row">
        <h1>Voertuigen</h1>
        @if (vehicles()?.length) {
          <a routerLink="/voertuigen/nieuw" class="button">Voertuig toevoegen</a>
        }
      </div>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
      @for (vehicle of vehicles(); track vehicle.id) {
        <a class="panel" [routerLink]="['/voertuigen', vehicle.id]">
          <div class="row">
            <span class="name">{{ vehicle.name }}</span>
            @if (vehicle.license_plate) {
              <span class="plate">{{ vehicle.license_plate }}</span>
            }
          </div>
          <div class="muted num">{{ formatKm(vehicle.odometer) }}</div>
          <div class="status {{ vehicle.next_service.status }}">{{ serviceText(vehicle) }}</div>
        </a>
      } @empty {
        @if (vehicles()) {
          <div class="panel">
            <p>Je hebt nog geen voertuigen. Voeg je auto, motor of bus toe om te beginnen.</p>
            <a routerLink="/voertuigen/nieuw" class="button">Voertuig toevoegen</a>
          </div>
        } @else if (!error()) {
          <p class="muted">Laden…</p>
        }
      }
    </main>
  `,
})
export class Vehicles {
  protected readonly vehicles = signal<Vehicle[] | undefined>(undefined);
  protected readonly error = signal('');
  protected readonly formatKm = formatKm;
  protected readonly serviceText = serviceText;

  constructor() {
    inject(Api)
      .vehicles()
      .subscribe({
        next: (vehicles) => this.vehicles.set(vehicles),
        error: (e) => this.error.set(errorMessage(e)),
      });
  }
}
