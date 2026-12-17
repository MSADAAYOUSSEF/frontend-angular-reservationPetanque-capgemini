import { Component, OnInit, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserService } from '../../services/user.service';
import {
  Utilisateur,
  CreateUserRequest,
  UpdateUserRequest,
  Role,
} from '../../models/utilisateur.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit, AfterViewInit {
  private userService = inject(UserService);

  displayedColumns: string[] = ['id', 'nom', 'prenom', 'mail', 'username', 'role', 'actions'];
  dataSource = new MatTableDataSource<Utilisateur>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showForm = signal(false);
  editingUserId = signal<number | null>(null);
  message = signal<string | null>(null);
  erreur = signal<string | null>(null);

  nom = signal('');
  prenom = signal('');
  mail = signal('');
  username = signal('');
  password = signal('');
  role = signal<Role>('ROLE_USER');

  ngOnInit(): void {
    this.chargerUtilisateurs();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  chargerUtilisateurs(): void {
    this.userService.getAllUtilisateurs().subscribe({
      next: (users) => {
        this.dataSource.data = users;
        this.erreur.set(null);
      },
      error: () => {
        this.erreur.set('Impossible de charger les utilisateurs depuis Spring Boot.');
      },
    });
  }

  toggleForm(): void {
    if (this.showForm()) {
      this.resetForm();
    } else {
      this.resetForm();
      this.showForm.set(true);
    }
  }

  ouvrirModification(user: Utilisateur): void {
    this.erreur.set(null);
    this.message.set(null);
    this.editingUserId.set(user.id);
    this.nom.set(user.nom);
    this.prenom.set(user.prenom);
    this.mail.set(user.mail);
    this.username.set(user.username);
    this.password.set('');
    this.role.set(user.role ?? 'ROLE_USER');
    this.showForm.set(true);
  }

  enregistrerUtilisateur(): void {
    this.erreur.set(null);
    this.message.set(null);

    const id = this.editingUserId();
    if (id !== null) {
      const payload: UpdateUserRequest = {
        nom: this.nom(),
        prenom: this.prenom(),
        username: this.username(),
        mail: this.mail(),
        role: this.role(),
      };

      this.userService.updateUtilisateur(id, payload).subscribe({
        next: (updated) => {
          this.dataSource.data = this.dataSource.data.map((u) => (u.id === id ? updated : u));
          this.message.set(`Utilisateur ${updated.username} modifié !`);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail ||
            err.error?.message ||
            'Erreur lors de la modification de l’utilisateur.';
          this.erreur.set(msg);
        },
      });
    } else {
      const newUser: CreateUserRequest = {
        nom: this.nom(),
        prenom: this.prenom(),
        mail: this.mail(),
        username: this.username(),
        password: this.password(),
      };

      this.userService.createUtilisateur(newUser).subscribe({
        next: (created) => {
          this.dataSource.data = [...this.dataSource.data, created];
          this.message.set(`Utilisateur ${created.username} ajouté !`);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail ||
            err.error?.message ||
            'Erreur lors de la création de l’utilisateur.';
          this.erreur.set(msg);
        },
      });
    }
  }

  supprimerUtilisateur(id: number): void {
    this.userService.deleteUtilisateur(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((u) => u.id !== id);
        this.message.set(`Utilisateur #${id} supprimé.`);
      },
      error: (err) => {
        const msg =
          err.error?.detail || err.error?.message || 'Impossible de supprimer cet utilisateur.';
        this.erreur.set(msg);
      },
    });
  }

  private resetForm(): void {
    this.editingUserId.set(null);
    this.nom.set('');
    this.prenom.set('');
    this.mail.set('');
    this.username.set('');
    this.password.set('');
    this.role.set('ROLE_USER');
    this.showForm.set(false);
  }
}
