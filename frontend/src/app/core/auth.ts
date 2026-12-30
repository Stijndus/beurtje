import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
}

interface Session {
  token: string;
  user: User;
}

const KEY = 'beurtje.session';

function restore(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly session = signal<Session | null>(restore());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  login(data: { email: string; password: string }) {
    return this.http
      .post<Session>(`${environment.apiUrl}/login`, data)
      .pipe(tap((session) => this.store(session)));
  }

  register(data: { name: string; email: string; password: string }) {
    return this.http
      .post<Session>(`${environment.apiUrl}/register`, data)
      .pipe(tap((session) => this.store(session)));
  }

  forgotPassword(email: string) {
    return this.http.post<void>(`${environment.apiUrl}/forgot-password`, { email });
  }

  resetPassword(data: { token: string; email: string; password: string }) {
    return this.http.post<void>(`${environment.apiUrl}/reset-password`, data);
  }

  logout() {
    return this.http.post<void>(`${environment.apiUrl}/logout`, {});
  }

  deleteAccount(password: string) {
    return this.http.delete<void>(`${environment.apiUrl}/user`, { body: { password } });
  }

  clear() {
    localStorage.removeItem(KEY);
    this.session.set(null);
  }

  private store(session: Session) {
    localStorage.setItem(KEY, JSON.stringify(session));
    this.session.set(session);
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.token();
  if (!token || !req.url.startsWith(environment.apiUrl)) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.clear();
        router.navigateByUrl('/inloggen');
      }
      return throwError(() => error);
    }),
  );
};

export const signedIn: CanActivateFn = (_route, state) =>
  inject(Auth).token()
    ? true
    : inject(Router).createUrlTree(['/inloggen'], { queryParams: { terug: state.url } });

export const signedOut: CanActivateFn = () =>
  inject(Auth).token() ? inject(Router).createUrlTree(['/voertuigen']) : true;
