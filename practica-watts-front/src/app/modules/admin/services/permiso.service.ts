import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Permiso } from '../models/permiso.model';

@Injectable({
  providedIn: 'root'
})
export class PermisoService {
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/admin/permisos`;

  listarTodos(): Observable<Permiso[]> {
    return this._http.get<Permiso[]>(this._apiUrl);
  }
}