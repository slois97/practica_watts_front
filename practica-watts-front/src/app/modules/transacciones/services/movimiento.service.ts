import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../../../shared/models/page.model';
import { MovimientoRequest, MovimientoResponse } from '../models/movimiento.model';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MovimientoService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/movimientos`;

  listarMovimientos(
    page: number = 0,
    size: number = 10,
    tipo?: string,
    observaciones?: string,
    observacionesMatchMode?: string,
    creadoPor?: string,
    creadoPorMatchMode?: string,
    varianteNombre?: string,
    varianteMatchMode?: string,
    almacenNombre?: string,
    almacenMatchMode?: string,
    fechaInicio?: string,
    fechaFin?: string
  ): Observable<Page<MovimientoResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', 'fechaCreacion,desc');

    if (tipo) {
      params = params.set('tipo', tipo);
    }
    if (observaciones) {
      params = params.set('observaciones', observaciones);
      if (observacionesMatchMode) {
        params = params.set('observacionesMatchMode', observacionesMatchMode);
      }
    }
    if (creadoPor) {
      params = params.set('creadoPor', creadoPor);
      if (creadoPorMatchMode) {
        params = params.set('creadoPorMatchMode', creadoPorMatchMode);
      }
    }
    if (varianteNombre) {
      params = params.set('varianteNombre', varianteNombre);
      if (varianteMatchMode) {
        params = params.set('varianteMatchMode', varianteMatchMode);
      }
    }
    if (almacenNombre) {
      params = params.set('almacenNombre', almacenNombre);
      if (almacenMatchMode) {
        params = params.set('almacenMatchMode', almacenMatchMode);
      }
    }
    if (fechaInicio) {
      params = params.set('fechaInicio', fechaInicio);
    }
    if (fechaFin) {
      params = params.set('fechaFin', fechaFin);
    }

    return this._http.get<Page<MovimientoResponse>>(this._apiUrl, { params });
  }

  crearMovimiento(request: MovimientoRequest): Observable<any> {
    return this._http.post(this._apiUrl, request);
  }

  exportar(
    formato: 'pdf' | 'csv',
    varianteNombre?: string,
    varianteMatchMode?: string,
    almacenNombre?: string,
    almacenMatchMode?: string,
    tipo?: string,
    observaciones?: string,
    observacionesMatchMode?: string,
    fechaInicio?: string,
    fechaFin?: string,
    creadoPor?: string,
    creadoPorMatchMode?: string
  ): Observable<Blob> {
    let params = new HttpParams().set('formato', formato);

    if (varianteNombre) {
      params = params.set('varianteNombre', varianteNombre);
      if (varianteMatchMode) params = params.set('varianteMatchMode', varianteMatchMode);
    }
    if (almacenNombre) {
      params = params.set('almacenNombre', almacenNombre);
      if (almacenMatchMode) params = params.set('almacenMatchMode', almacenMatchMode);
    }
    if (tipo) params = params.set('tipo', tipo);
    if (observaciones) {
      params = params.set('observaciones', observaciones);
      if (observacionesMatchMode) params = params.set('observacionesMatchMode', observacionesMatchMode);
    }
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);

    if (creadoPor) {
      params = params.set('creadoPor', creadoPor);
      if (creadoPorMatchMode) params = params.set('creadoPorMatchMode', creadoPorMatchMode);
    }

    return this._http.get(`${this._apiUrl}/exportar`, {
      params,
      responseType: 'blob' as 'json'
    }).pipe(
      map(response => response as Blob)
    );
  }
}