import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Users } from './components/users/users';
import { Terrains } from './components/terrains/terrains';
import { Reservations } from './components/reservations/reservations';
import { authGuard } from './guards/auth.guard';
import { Carte } from './components/carte/carte';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'reservations', pathMatch: 'full' },
  { path: 'users', component: Users, canActivate: [authGuard, adminGuard] },
  { path: 'terrains', component: Terrains, canActivate: [authGuard, adminGuard] },
  { path: 'reservations', component: Reservations, canActivate: [authGuard] },
  { path: 'carte', component: Carte, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
];
