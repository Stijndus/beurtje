import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, errorMessage, MaintenanceLog, Vehicle } from '../core/api';
import { formatCents, formatDate, formatKm, serviceText } from '../core/format';

@Component({
  imports: [RouterLink],
  template: `
    <main>
      <p><a routerLink="/voertuigen">Alle voertuigen</a></p>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      } @else if (vehicle(); as v) {
        <div class="row">
          <h1>{{ v.name }}</h1>
          @if (v.license_plate) {
            <span class="plate">{{ v.license_plate }}</span>
          }
        </div>
        <section class="panel">
          <div class="status {{ v.next_service.status }}">{{ serviceText(v) }}</div>
          <div class="row">
            <span class="muted num">
              {{ formatKm(v.odometer) }}
              @if (v.year) {
                · bouwjaar {{ v.year }}
              }
            </span>
            <a [routerLink]="['/voertuigen', v.id, 'bewerken']">Bewerken</a>
          </div>
        </section>
        <section class="panel">
          <div class="row">
            <h2>Onderhoud</h2>
            <a class="button" [routerLink]="['/voertuigen', v.id, 'onderhoud', 'nieuw']">
              Onderhoud loggen
            </a>
          </div>
          @if (logs().length) {
            <ul class="logs">
              @for (log of logs(); track log.id) {
                <li>
                  <a [routerLink]="['/voertuigen', v.id, 'onderhoud', log.id]">
                    <div class="row">
                      <span class="name">{{ log.title }}</span>
                      <span class="num">{{ formatCents(log.cost_cents) }}</span>
                    </div>
                    <div class="muted num">
                      {{ formatDate(log.performed_on) }} · {{ formatKm(log.odometer) }}
                      @if (log.is_service) {
                        · beurt
                      }
                    </div>
                    @if (log.notes) {
                      <p class="notes">{{ log.notes }}</p>
                    }
                  </a>
                </li>
              }
            </ul>
            <div class="row num">
              <strong>Totaal</strong><strong>{{ formatCents(total()) }}</strong>
            </div>
          } @else {
            <p class="muted">Nog niets gelogd.</p>
          }
        </section>
      } @else {
        <p class="muted">Laden…</p>
      }
    </main>
  `,
})
export class VehicleDetail implements OnInit {
  private readonly api = inject(Api);
  readonly id = input.required<string>();
  protected readonly vehicle = signal<Vehicle | null>(null);
  protected readonly logs = signal<MaintenanceLog[]>([]);
  protected readonly total = computed(() => this.logs().reduce((sum, l) => sum + l.cost_cents, 0));
  protected readonly error = signal('');
  protected readonly formatKm = formatKm;
  protected readonly formatDate = formatDate;
  protected readonly formatCents = formatCents;
  protected readonly serviceText = serviceText;

  ngOnInit() {
    forkJoin([this.api.vehicle(this.id()), this.api.logs(this.id())]).subscribe({
      next: ([vehicle, logs]) => {
        this.vehicle.set(vehicle);
        this.logs.set(logs);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
