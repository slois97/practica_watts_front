import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto, ProductoRequest } from '../models/producto.model';
import { Page } from '../../../shared/models/page.model'
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/productos`;

  // Método listar con soporte de paginación
  listar(
    page: number = 0,
    size: number = 10,
    codigoBase?: string,
    codigoMatchMode?: string,
    nombre?: string,
    nombreMatchMode?: string,
    activo?: boolean
  ): Observable<Page<Producto>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (codigoBase) {
      params = params.set('codigoBase', codigoBase);
      // Solo enviamos el modo si hay un valor
      if (codigoMatchMode) {
        params = params.set('codigoMatchMode', codigoMatchMode);
      }
    }
    if (nombre) {
      params = params.set('nombre', nombre);
      // Solo enviamos el modo si hay un valor
      if (nombreMatchMode) {
        params = params.set('nombreMatchMode', nombreMatchMode);
      }
    }
    if (activo !== undefined && activo !== null) {
      params = params.set('activo', activo);
    }

    return this._http.get<Page<Producto>>(this._apiUrl, { params });
  }

  crear(producto: Partial<ProductoRequest>, archivo: File | null): Observable<Producto> {
    const formData = new FormData();

    // El backend espera una parte llamada "producto" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('producto', new Blob([JSON.stringify(producto)], {
      type: 'application/json'
    }));
    // El backend espera una parte llamada "imagen"
    if (archivo) {
      formData.append('imagen', archivo);
    }
    return this._http.post<Producto>(this._apiUrl, formData);
  }

  actualizar(id: number, producto: Partial<ProductoRequest>, archivo: File | null): Observable<Producto> {
    const formData = new FormData();
    // El backend espera una parte llamada "producto" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('producto', new Blob([JSON.stringify(producto)], {
      type: 'application/json'
    }));
    // El backend espera una parte llamada "imagen"
    if (archivo) {
      formData.append('imagen', archivo);
    }
    return this._http.put<Producto>(`${this._apiUrl}/${id}`, formData);
  }

  exportar(
    formato: 'pdf' | 'csv',
    codigoBase?: string,
    codigoMatchMode?: string,
    nombre?: string,
    nombreMatchMode?: string,
    activo?: boolean
  ): Observable<Blob> {
    let params = new HttpParams().set('formato', formato);

    // Reutilizamos la lógica de parámetros (DRY)
    if (codigoBase) {
      params = params.set('codigoBase', codigoBase);
      if (codigoMatchMode) params = params.set('codigoMatchMode', codigoMatchMode);
    }
    if (nombre) {
      params = params.set('nombre', nombre);
      if (nombreMatchMode) params = params.set('nombreMatchMode', nombreMatchMode);
    }
    if (activo !== undefined && activo !== null) {
      params = params.set('activo', activo);
    }

    // IMPORTANTE: responseType: 'blob' as 'json' es un cast necesario en Angular
    // para evitar errores de tipado con HttpClient, aunque realmente devuelve un Blob.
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