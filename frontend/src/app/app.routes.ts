import { Routes } from '@angular/router';
import { signedIn, signedOut } from './core/auth';

const logForm = () => import('./pages/log-form').then((m) => m.LogForm);
const vehicleForm = () => import('./pages/vehicle-form').then((m) => m.VehicleForm);

export const routes: Routes = [
  {
    path: 'inloggen',
    title: 'Inloggen · Beurtje',
    canActivate: [signedOut],
    loadComponent: () => import('./pages/login').then((m) => m.Login),
  },
  {
    path: 'registreren',
    title: 'Account maken · Beurtje',
    canActivate: [signedOut],
    loadComponent: () => import('./pages/register').then((m) => m.Register),
  },
  {
    path: 'wachtwoord-vergeten',
    title: 'Wachtwoord vergeten · Beurtje',
    loadComponent: () => import('./pages/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    path: 'wachtwoord-herstellen',
    title: 'Nieuw wachtwoord · Beurtje',
    loadComponent: () => import('./pages/reset-password').then((m) => m.ResetPassword),
  },
  {
    path: '',
    canActivate: [signedIn],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'voertuigen' },
      {
        path: 'voertuigen',
        title: 'Voertuigen · Beurtje',
        loadComponent: () => import('./pages/vehicles').then((m) => m.Vehicles),
      },
      {
        path: 'voertuigen/nieuw',
        title: 'Voertuig toevoegen · Beurtje',
        loadComponent: vehicleForm,
      },
      {
        path: 'voertuigen/:id',
        title: 'Voertuig · Beurtje',
        loadComponent: () => import('./pages/vehicle-detail').then((m) => m.VehicleDetail),
      },
      {
        path: 'voertuigen/:id/bewerken',
        title: 'Voertuig bewerken · Beurtje',
        loadComponent: vehicleForm,
      },
      {
        path: 'voertuigen/:id/onderhoud/nieuw',
        title: 'Onderhoud loggen · Beurtje',
        loadComponent: logForm,
      },
      {
        path: 'voertuigen/:id/onderhoud/:logId',
        title: 'Onderhoud bewerken · Beurtje',
        loadComponent: logForm,
      },
      {
        path: 'account',
        title: 'Account · Beurtje',
        loadComponent: () => import('./pages/account').then((m) => m.Account),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
