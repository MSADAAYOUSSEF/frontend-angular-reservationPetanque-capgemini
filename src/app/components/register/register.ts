import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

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
  nom = signal('');
  prenom = signal('');
  mail = signal('');
  username = signal('');
  password = signal('');
  message = signal<string | null>(null);

  onRegister(): void {
    console.log('Données prêtes pour CreateUserRequest :', {
      nom: this.nom(),
      prenom: this.prenom(),
      mail: this.mail(),
      username: this.username(),
      password: this.password(),
    });
    this.message.set(
      `Compte prêt à être envoyé pour ${this.prenom()} ${this.nom()} (${this.username()})`,
    );
  }
}
