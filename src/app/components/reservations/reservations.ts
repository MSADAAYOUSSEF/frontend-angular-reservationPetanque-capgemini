import { Component, OnInit, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ReservationService } from '../../services/reservation.service';
import { UserService } from '../../services/user.service';
import { TerrainService } from '../../services/terrain.service';
import { Reservation, CreateReservationRequest } from '../../models/reservation.model';
import { Utilisateur } from '../../models/utilisateur.model';
import { Terrain } from '../../models/terrain.model';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [
    DatePipe,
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
  templateUrl: './reservations.html',
  styleUrl: '../users/users.css',
})
export class Reservations implements OnInit, AfterViewInit {
  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  private terrainService = inject(TerrainService);

  displayedColumns: string[] = [
    'id',
    'utilisateur',
    'terrain',
    'pistes',
    'dateDebut',
    'dateFin',
    'actions',
  ];
  dataSource = new MatTableDataSource<Reservation>([]);

  utilisateurs = signal<Utilisateur[]>([]);
  terrains = signal<Terrain[]>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showAddForm = signal(false);
  message = signal<string | null>(null);
  erreur = signal<string | null>(null);

  selectedUserId = signal<number | null>(null);
  selectedTerrainId = signal<number | null>(null);
  nbPistes = signal<number>(1);
  dateDebut = signal('');
  dateFin = signal('');

  ngOnInit(): void {
    this.chargerDonnees();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  chargerDonnees(): void {
    this.reservationService.getAllReservations().subscribe({
      next: (list) => {
        this.dataSource.data = list;
        this.erreur.set(null);
      },
      error: () => this.erreur.set('Impossible de charger les réservations depuis Spring Boot.'),
    });

    this.userService.getAllUtilisateurs().subscribe({
      next: (users) => this.utilisateurs.set(users),
    });

    this.terrainService.getAllTerrains().subscribe({
      next: (terrains) => this.terrains.set(terrains),
    });
  }

  ajouterReservation(): void {
    if (
      !this.selectedUserId() ||
      !this.selectedTerrainId() ||
      !this.dateDebut() ||
      !this.dateFin()
    ) {
      return;
    }

    const req: CreateReservationRequest = {
      utilisateurId: this.selectedUserId()!,
      terrainId: this.selectedTerrainId()!,
      reservation: this.nbPistes(),

      dateDebut: this.dateDebut().length === 16 ? `${this.dateDebut()}:00` : this.dateDebut(),
      dateFin: this.dateFin().length === 16 ? `${this.dateFin()}:00` : this.dateFin(),
    };

    this.reservationService.createReservation(req).subscribe({
      next: (created) => {
        this.dataSource.data = [...this.dataSource.data, created];
        this.message.set(`Réservation #${created.id} enregistrée !`);
        this.erreur.set(null);
        this.resetForm();
      },
      error: (err) => {
        this.erreur.set(err.error?.message || 'Erreur lors de la création de la réservation');
      },
    });
  }

  supprimerReservation(id: number): void {
    this.reservationService.deleteReservation(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((r) => r.id !== id);
        this.message.set(`Réservation #${id} annulée.`);
      },
      error: () => this.erreur.set('Impossible de supprimer cette réservation.'),
    });
  }

  private resetForm(): void {
    this.selectedUserId.set(null);
    this.selectedTerrainId.set(null);
    this.nbPistes.set(1);
    this.dateDebut.set('');
    this.dateFin.set('');
    this.showAddForm.set(false);
  }
}
