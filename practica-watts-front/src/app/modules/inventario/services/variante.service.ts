import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../../../shared/models/page.model';
import { Variante, VarianteRequest } from '../models/variante.model';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VarianteService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/variantes`;

  listar(
    page: number = 0,
    size: number = 10,
    productoId?: number,
    sku?: string,
    skuMatchMode?: string,
    talla?: string,
    tallaMatchMode?: string,
    color?: string,
    colorMatchMode?: string
  ): Observable<Page<Variante>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (productoId) {
      params = params.set('productoId', productoId.toString());
    }
    // SKU
    if (sku) {
      params = params.set('sku', sku);
      if (skuMatchMode) params = params.set('skuMatchMode', skuMatchMode);
    }

    // Talla
    if (talla) {
      params = params.set('talla', talla);
      if (tallaMatchMode) params = params.set('tallaMatchMode', tallaMatchMode);
    }

    // Color
    if (color) {
      params = params.set('color', color);
      if (colorMatchMode) params = params.set('colorMatchMode', colorMatchMode);
    }

    return this._http.get<Page<Variante>>(this._apiUrl, { params });
  }

  crear(variante: Partial<VarianteRequest>, archivo: File | null): Observable<Variante> {
    const formData = new FormData();

    // El backend espera una parte llamada "variante" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('variante', new Blob([JSON.stringify(variante)], {
      type: 'application/json'
    }));
    // El backend espera una parte llamada "imagen"
    if (archivo) {
      formData.append('imagen', archivo);
    }
    return this._http.post<Variante>(this._apiUrl, formData);
  }

  actualizar(id: number, variante: Partial<VarianteRequest>, archivo: File | null): Observable<Variante> {
    const formData = new FormData();
    // El backend espera una parte llamada "variante" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('producto', new Blob([JSON.stringify(variante)], {
      type: 'application/json'
    }));
    // El backend espera una parte llamada "imagen"
    if (archivo) {
      formData.append('imagen', archivo);
    }
    return this._http.put<Variante>(`${this._apiUrl}/${id}`, variante);
  }

  exportar(
    formato: 'pdf' | 'csv',
    productoId?: number,
    sku?: string,
    skuMatchMode?: string,
    talla?: string,
    tallaMatchMode?: string,
    color?: string,
    colorMatchMode?: string
  ): Observable<Blob> {
    let params = new HttpParams().set('formato', formato);

    if (productoId) params = params.set('productoId', productoId);
    if (sku) {
      params = params.set('sku', sku);
      if (skuMatchMode) params = params.set('skuMatchMode', skuMatchMode);
    }
    if (talla) {
      params = params.set('talla', talla);
      if (tallaMatchMode) params = params.set('tallaMatchMode', tallaMatchMode);
    }
    if (color) {
      params = params.set('color', color);
      if (colorMatchMode) params = params.set('colorMatchMode', colorMatchMode);
    }

    return this._http.get(`${this._apiUrl}/exportar`, {
      params,
      responseType: 'blob' as 'json'
    }).pipe(
      map(response => response as Blob)
    );
  }

  eliminar(id: number): Observable<void> {
    return this._http.delete<void>(`${this._apiUrl}/${id}`);
  }

  activar(id: number): Observable<void> {
    return this._http.patch<void>(`${this._apiUrl}/${id}/activar`, {});
  }
}