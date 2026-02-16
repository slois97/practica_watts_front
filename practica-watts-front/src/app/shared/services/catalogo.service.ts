import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Talla, Color } from '../models/catalogo.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = environment.apiUrl;

  obtenerTallas(): Observable<Talla[]> {
    return this._http.get<Talla[]>(`${this._apiUrl}/tallas`);
  }

  crearTalla(talla: { nombre: string }): Observable<Talla> {
    return this._http.post<Talla>(`${this._apiUrl}/tallas`, talla);
  }

  obtenerColores(): Observable<Color[]> {
    return this._http.get<Color[]>(`${this._apiUrl}/colores`);
  }

  crearColor(color: { nombre: string }): Observable<Color> {
    return this._http.post<Color>(`${this._apiUrl}/colores`, color);
  }
}