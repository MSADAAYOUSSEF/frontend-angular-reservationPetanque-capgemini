import { Component, OnInit, inject, signal } from '@angular/core';
import { TerrainService } from './services/terrain.service';
import { Terrain } from './models/terrain.model';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private terrainService = inject(TerrainService);

  terrain = signal<Terrain | null>(null);
  erreur = signal<string | null>(null);

  ngOnInit(): void {
    this.terrainService.getTerrainById(1).subscribe({
      next: (data) => {
        this.terrain.set(data);
      },
      error: (err) => {
        console.error('Erreur API :', err);
        this.erreur.set('Impossible de récupérer le terrain n° 1 depuis Spring Boot');
      },
    });
  }
}
