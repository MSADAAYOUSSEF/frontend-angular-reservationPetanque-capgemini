import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  mail = signal('');
  password = signal('');
  erreur = signal<string | null>(null);

  onLogin(): void {
    this.erreur.set(null);

    this.authService
      .login({
        mail: this.mail(),
        password: this.password(),
      })
      .subscribe({
        next: () => {
          this.router.navigate(['/terrains']);
        },
        error: () => {
          this.erreur.set('Email ou mot de passe incorrect.');
        },
      });
  }
}
