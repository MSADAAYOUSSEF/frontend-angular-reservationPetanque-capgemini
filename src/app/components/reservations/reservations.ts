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
import { TerrainService } from '../../services/terrain.service';
import { Reservation, CreateReservationRequest } from '../../models/reservation.model';
import { Terrain } from '../../models/terrain.model';
import { AuthService } from '../../services/auth.service';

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
  private terrainService = inject(TerrainService);
  private authService = inject(AuthService);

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

  terrains = signal<Terrain[]>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showForm = signal(false);
  editingReservationId = signal<number | null>(null);
  message = signal<string | null>(null);
  erreur = signal<string | null>(null);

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
    const reservations$ = this.authService.isAdmin()
      ? this.reservationService.getAllReservations()
      : this.reservationService.getMyReservations();

    reservations$.subscribe({
      next: (list) => {
        this.dataSource.data = list;
        this.erreur.set(null);
      },
      error: () => this.erreur.set('Impossible de charger les réservations depuis Spring Boot.'),
    });

    this.terrainService.getAllTerrains().subscribe({
      next: (terrains) => this.terrains.set(terrains),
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

  ouvrirModification(reservation: Reservation): void {
    this.erreur.set(null);
    this.message.set(null);
    this.editingReservationId.set(reservation.id);
    this.selectedTerrainId.set(reservation.terrainDto?.id ?? null);
    this.nbPistes.set(reservation.reservation);
    // datetime-local attend "YYYY-MM-DDTHH:mm" (16 caractères)
    this.dateDebut.set(reservation.date_debut ? reservation.date_debut.slice(0, 16) : '');
    this.dateFin.set(reservation.date_fin ? reservation.date_fin.slice(0, 16) : '');
    this.showForm.set(true);
  }

  enregistrerReservation(): void {
    this.erreur.set(null);
    this.message.set(null);

    if (!this.selectedTerrainId() || !this.dateDebut() || !this.dateFin()) {
      return;
    }

    const debut = this.dateDebut().length === 16 ? `${this.dateDebut()}:00` : this.dateDebut();
    const fin = this.dateFin().length === 16 ? `${this.dateFin()}:00` : this.dateFin();

    if (new Date(debut) >= new Date(fin)) {
      this.erreur.set('La date de début doit être antérieure à la date de fin.');
      return;
    }

    const req: CreateReservationRequest = {
      terrainId: this.selectedTerrainId()!,
      reservation: this.nbPistes(),
      dateDebut: debut,
      dateFin: fin,
    };

    const id = this.editingReservationId();
    if (id !== null) {
      this.reservationService.updateReservation(id, req).subscribe({
        next: (updated) => {
          this.dataSource.data = this.dataSource.data.map((r) => (r.id === id ? updated : r));
          this.message.set(`Réservation #${updated.id} modifiée !`);
          this.erreur.set(null);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail ||
            err.error?.message ||
            (typeof err.error === 'string' ? err.error : null) ||
            'Erreur lors de la modification de la réservation.';
          this.erreur.set(msg);
        },
      });
    } else {
      this.reservationService.createReservation(req).subscribe({
        next: (created) => {
          this.dataSource.data = [...this.dataSource.data, created];
          this.message.set(`Réservation #${created.id} enregistrée !`);
          this.erreur.set(null);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail ||
            err.error?.message ||
            (typeof err.error === 'string' ? err.error : null) ||
            'Erreur lors de la création de la réservation.';
          this.erreur.set(msg);
        },
      });
    }
  }

  supprimerReservation(id: number): void {
    this.reservationService.deleteReservation(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((r) => r.id !== id);
        this.message.set(`Réservation #${id} annulée.`);
      },
      error: (err) => {
        const msg =
          err.error?.detail || err.error?.message || 'Impossible de supprimer cette réservation.';
        this.erreur.set(msg);
      },
    });
  }

  private resetForm(): void {
    this.editingReservationId.set(null);
    this.selectedTerrainId.set(null);
    this.nbPistes.set(1);
    this.dateDebut.set('');
    this.dateFin.set('');
    this.showForm.set(false);
  }
}
