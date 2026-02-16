import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../../../shared/models/page.model';
import { Almacen, AlmacenRequest } from '../models/almacen.model';


@Injectable({
  providedIn: 'root'
})
export class AlmacenService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/almacenes`;

  listar(
    page: number = 0,
    size: number = 10,
    codigo?: string,
    codigoMatchMode?: string,
    descripcion?: string,
    descripcionMatchMode?: string,
    activo?: boolean
  ): Observable<Page<Almacen>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (codigo) {
      params = params.set('codigo', codigo);
      // Solo enviamos el modo si hay un valor
      if (codigoMatchMode) {
        params = params.set('codigoMatchMode', codigoMatchMode);
      }
    }
    if (descripcion) {
      params = params.set('descripcion', descripcion);
      // Solo enviamos el modo si hay un valor
      if (descripcionMatchMode) {
        params = params.set('descripcionMatcMode', descripcionMatchMode);
      }
    }

    return this._http.get<Page<Almacen>>(this._apiUrl, { params });
  }

  obtenerPorId(id: number): Observable<Almacen> {
    return this._http.get<Almacen>(`${this._apiUrl}/${id}`);
  }

  crear(almacen: Partial<AlmacenRequest>): Observable<Almacen> {
    const formData = new FormData();
    // El backend espera una parte llamada "almacen" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('almacen', new Blob([JSON.stringify(almacen)], {
      type: 'application/json'
    }));
    return this._http.post<Almacen>(this._apiUrl, almacen);
  }

  actualizar(id: number, almacen: Partial<AlmacenRequest>): Observable<Almacen> {
    const formData = new FormData();
    // El backend espera una parte llamada "almacen" que sea JSON
    // Blob permite especificar el tipo de contenido JSON explícitamente dentro del FormData
    formData.append('almacen', new Blob([JSON.stringify(almacen)], {
      type: 'application/json'
    }));

    return this._http.put<Almacen>(`${this._apiUrl}/${id}`, formData);
  }

  eliminar(id: number): Observable<void> {
    return this._http.delete<void>(`${this._apiUrl}/${id}`);
  }

  activar(id: number): Observable<void> {
    return this._http.patch<void>(`${this._apiUrl}/${id}/activar`, {});
  }
}