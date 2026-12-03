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
import { Terrain } from '../../models/terrain.model';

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

  showAddForm = signal(false);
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

  ajouterTerrain(): void {
    const hasCoords = this.latitude().trim() !== '' && this.longitude().trim() !== '';
    const descTrimmed = this.description().trim();

    const newTerrain: Terrain = {
      nom: this.nom(),
      description: descTrimmed !== '' ? descTrimmed : null,
      quantite: this.quantite(),
      coordonneesDto: hasCoords ? { latitude: this.latitude(), longitude: this.longitude() } : null,
    };

    this.terrainService.createTerrain(newTerrain).subscribe({
      next: (created) => {
        this.dataSource.data = [...this.dataSource.data, created];
        this.message.set(`Terrain "${created.nom}" ajouté !`);
        this.erreur.set(null);
        this.resetForm();
      },
      error: (err) => {
        this.erreur.set(err.error?.message || 'Erreur lors de la création du terrain');
      },
    });
  }

  supprimerTerrain(id: number): void {
    this.terrainService.deleteTerrain(id).subscribe({
      next: () => {
        this.dataSource.data = this.dataSource.data.filter((t) => t.id !== id);
        this.message.set(`Terrain #${id} supprimé.`);
      },
      error: () => {
        this.erreur.set('Impossible de supprimer ce terrain.');
      },
    });
  }

  private resetForm(): void {
    this.nom.set('');
    this.description.set('');
    this.quantite.set(1);
    this.latitude.set('');
    this.longitude.set('');
    this.showAddForm.set(false);
  }
}
