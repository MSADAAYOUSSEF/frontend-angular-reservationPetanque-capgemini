import { Component, AfterViewInit, OnDestroy, inject, signal } from '@angular/core';
import * as L from 'leaflet';
import { TerrainService } from '../../services/terrain.service';
import { Terrain } from '../../models/terrain.model';

@Component({
  selector: 'app-carte',
  standalone: true,
  imports: [],
  templateUrl: './carte.html',
  styleUrl: './carte.css',
})
export class Carte implements AfterViewInit, OnDestroy {
  private terrainService = inject(TerrainService);
  private map: L.Map | null = null;

  erreur = signal<string | null>(null);
  totalMarqueurs = signal<number>(0);

  ngAfterViewInit(): void {
    this.initMap();
    this.chargerMarqueurs();
  }

  private initMap(): void {
    const iconDefault = L.icon({
      iconRetinaUrl: 'assets/marker-icon-2x.png',
      iconUrl: 'assets/marker-icon.png',
      shadowUrl: 'assets/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });
    L.Marker.prototype.options.icon = iconDefault;

    this.map = L.map('map').setView([47.3941, 0.6848], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);
  }

  private chargerMarqueurs(): void {
    this.terrainService.getAllTerrains().subscribe({
      next: (terrains: Terrain[]) => {
        if (!this.map) return;

        let count = 0;
        terrains.forEach((terrain) => {
          const latStr = terrain.coordonneesDto?.latitude;
          const lngStr = terrain.coordonneesDto?.longitude;

          if (latStr && lngStr) {
            const lat = Number(latStr);
            const lng = Number(lngStr);

            if (!isNaN(lat) && !isNaN(lng)) {
              const marker = L.marker([lat, lng]).addTo(this.map!);
              marker.bindPopup(`
                <strong>${terrain.nom}</strong><br>
                ${terrain.description ? terrain.description + '<br>' : ''}
                Pistes disponibles : <b>${terrain.quantite}</b>
              `);
              count++;
            }
          }
        });
        this.totalMarqueurs.set(count);
      },
      error: () => {
        this.erreur.set('Impossible de charger les coordonnées des terrains.');
      },
    });
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}
