import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export type ServiceStatus = 'none' | 'unknown' | 'ok' | 'soon' | 'overdue';

export interface VehicleInput {
  name: string;
  license_plate: string | null;
  year: number | null;
  odometer: number | null;
  service_interval_months: number | null;
  service_interval_km: number | null;
}

export interface Vehicle extends VehicleInput {
  id: number;
  odometer: number;
  next_service: { status: ServiceStatus; date: string | null; odometer: number | null };
}

export interface LogInput {
  performed_on: string;
  odometer: number | null;
  cost_cents: number;
  title: string;
  notes: string | null;
  is_service: boolean;
}

export interface MaintenanceLog extends LogInput {
  id: number;
  odometer: number;
}

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/vehicles`;

  vehicles() {
    return this.http.get<Vehicle[]>(this.url);
  }

  vehicle(id: string) {
    return this.http.get<Vehicle>(`${this.url}/${id}`);
  }

  saveVehicle(id: string | undefined, data: VehicleInput) {
    return id
      ? this.http.put<Vehicle>(`${this.url}/${id}`, data)
      : this.http.post<Vehicle>(this.url, data);
  }

  deleteVehicle(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  logs(vehicleId: string) {
    return this.http.get<MaintenanceLog[]>(`${this.url}/${vehicleId}/logs`);
  }

  saveLog(vehicleId: string, id: string | undefined, data: LogInput) {
    const url = `${this.url}/${vehicleId}/logs`;
    return id
      ? this.http.put<MaintenanceLog>(`${url}/${id}`, data)
      : this.http.post<MaintenanceLog>(url, data);
  }

  deleteLog(vehicleId: string, id: string) {
    return this.http.delete<void>(`${this.url}/${vehicleId}/logs/${id}`);
  }
}

/** Turns a failed request into one sentence for the user. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0)
      return 'Geen verbinding. Controleer je internet en probeer het opnieuw.';
    if (error.status === 404) return 'Dit is niet gevonden. Misschien is het al verwijderd.';
    if (error.status === 429) return 'Te veel pogingen. Probeer het over een minuut opnieuw.';
    if (error.status === 422 && error.error?.errors) {
      return (Object.values(error.error.errors) as string[][]).map((e) => e[0]).join(' ');
    }
  }
  return 'Er ging iets mis. Probeer het opnieuw.';
}
