import { Component, OnInit, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TerrainService } from '../../services/terrain.service';
import { Terrain, UpdateTerrainRequest } from '../../models/terrain.model';

@Component({
  selector: 'app-terrains',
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
  templateUrl: './terrains.html',
  styleUrl: '../users/users.css',
})
export class Terrains implements OnInit, AfterViewInit {
  private terrainService = inject(TerrainService);

  displayedColumns: string[] = ['id', 'nom', 'description', 'quantite', 'coordonnees', 'actions'];
  dataSource = new MatTableDataSource<Terrain>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showForm = signal(false);
  editingTerrainId = signal<number | null>(null);
  message = signal<string | null>(null);
  erreur = signal<string | null>(null);

  nom = signal('');
  description = signal('');
  quantite = signal<number>(1);
  latitude = signal('');
  longitude = signal('');

  ngOnInit(): void {
    this.chargerTerrains();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  chargerTerrains(): void {
    this.terrainService.getAllTerrains().subscribe({
      next: (terrains) => {
        this.dataSource.data = terrains;
        this.erreur.set(null);
      },
      error: () => {
        this.erreur.set('Impossible de charger les terrains depuis Spring Boot.');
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

  ouvrirModification(terrain: Terrain): void {
    this.erreur.set(null);
    this.message.set(null);
    this.editingTerrainId.set(terrain.id ?? null);
    this.nom.set(terrain.nom);
    this.description.set(terrain.description ?? '');
    this.quantite.set(terrain.quantite);
    this.latitude.set(terrain.coordonneesDto?.latitude ?? '');
    this.longitude.set(terrain.coordonneesDto?.longitude ?? '');
    this.showForm.set(true);
  }

  enregistrerTerrain(): void {
    this.erreur.set(null);
    this.message.set(null);

    const hasCoords = this.latitude().trim() !== '' && this.longitude().trim() !== '';
    const descTrimmed = this.description().trim();
    const coordonnees = hasCoords
      ? { latitude: this.latitude().trim(), longitude: this.longitude().trim() }
      : null;

    const id = this.editingTerrainId();
    if (id !== null) {
      const payload: UpdateTerrainRequest = {
        nom: this.nom().trim(),
        description: descTrimmed !== '' ? descTrimmed : null,
        coordonnees,
      };

      this.terrainService.updateTerrain(id, payload).subscribe({
        next: (updated) => {
          this.dataSource.data = this.dataSource.data.map((t) => (t.id === id ? updated : t));
          this.message.set(`Terrain "${updated.nom}" modifié !`);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail || err.error?.message || 'Erreur lors de la modification du terrain.';
          this.erreur.set(msg);
        },
      });
    } else {
      const newTerrain: Terrain = {
        nom: this.nom().trim(),
        description: descTrimmed !== '' ? descTrimmed : null,
        quantite: this.quantite(),
        coordonneesDto: coordonnees,
      };

      this.terrainService.createTerrain(newTerrain).subscribe({
        next: (created) => {
          this.dataSource.data = [...this.dataSource.data, created];
          this.message.set(`Terrain "${created.nom}" ajouté !`);
          this.resetForm();
        },
        error: (err) => {
          const msg =
            err.error?.detail || err.error?.message || 'Erreur lors de la création du terrain.';
          this.erreur.set(msg);
        },
      });
    }
  }

  supprimerTerrain(id: number): void {
    this.terrainService.deleteTerrain(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((t) => t.id !== id);
        this.message.set(`Terrain #${id} supprimé.`);
      },
      error: (err) => {
        const msg =
          err.error?.detail || err.error?.message || 'Impossible de supprimer ce terrain.';
        this.erreur.set(msg);
      },
    });
  }

  private resetForm(): void {
    this.editingTerrainId.set(null);
    this.nom.set('');
    this.description.set('');
    this.quantite.set(1);
    this.latitude.set('');
    this.longitude.set('');
    this.showForm.set(false);
  }
}
