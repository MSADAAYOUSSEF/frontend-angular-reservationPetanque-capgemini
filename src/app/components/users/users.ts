import { Component, OnInit, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UserService } from '../../services/user.service';
import { Utilisateur, CreateUserRequest } from '../../models/utilisateur.model';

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
  ],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit, AfterViewInit {
  private userService = inject(UserService);

  displayedColumns: string[] = ['id', 'nom', 'prenom', 'mail', 'username', 'actions'];
  dataSource = new MatTableDataSource<Utilisateur>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showAddForm = signal(false);
  message = signal<string | null>(null);
  erreur = signal<string | null>(null);

  nom = signal('');
  prenom = signal('');
  mail = signal('');
  username = signal('');
  password = signal('');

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
        this.erreur.set('Backend hors ligne');
      },
    });
  }

  ajouterUtilisateur(): void {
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
        this.erreur.set(err.error?.message || 'Erreur lors de la création');
      },
    });
  }

  supprimerUtilisateur(id: number): void {
    this.userService.deleteUtilisateur(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((u) => u.id !== id);
        this.message.set(`Utilisateur #${id} supprimé.`);
      },
      error: () => {
        this.erreur.set('Impossible de supprimer cet utilisateur.');
      },
    });
  }

  private resetForm(): void {
    this.nom.set('');
    this.prenom.set('');
    this.mail.set('');
    this.username.set('');
    this.password.set('');
    this.showAddForm.set(false);
  }
}
