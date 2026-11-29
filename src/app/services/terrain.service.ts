import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Terrain } from "../models/terrain.model";

@Injectable({
  providedIn: "root",
})
export class TerrainService {
  private http = inject(HttpClient);

  private apiUrl = "/api/v1/terrains";

  getTerrainById(id: number): Observable<Terrain> {
    return this.http.get<Terrain>(`/api/v1/terrains/${id}`);
  }
}
