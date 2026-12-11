import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './register.html',
  styleUrl: '../login/login.css',
})
export class Register {
  private authService = inject(AuthService);
  private router = inject(Router);

  nom = signal('');
  prenom = signal('');
  mail = signal('');
  password = signal('');
  erreur = signal<string | null>(null);

  onRegister(): void {
    this.erreur.set(null);

    this.authService
      .register({
        nom: this.nom(),
        prenom: this.prenom(),
        mail: this.mail(),
        password: this.password(),
      })
      .subscribe({
        next: () => {
          this.router.navigate(['/terrains']);
        },
        error: (err) => {
          this.erreur.set(err.error?.message || "Erreur lors de l'inscription.");
        },
      });
  }
}
