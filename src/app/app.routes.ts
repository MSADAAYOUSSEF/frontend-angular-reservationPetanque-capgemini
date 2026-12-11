import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Users } from './components/users/users';
import { Terrains } from './components/terrains/terrains';
import { Reservations } from './components/reservations/reservations';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'terrains', pathMatch: 'full' },
  { path: 'terrains', component: Terrains, canActivate: [authGuard] },
  { path: 'reservations', component: Reservations, canActivate: [authGuard] },
  { path: 'users', component: Users, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
];
