import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Rol } from '../models/rol.model';
import { Page } from '../../../shared/models/page.model';

@Injectable({
    providedIn: 'root'
})
export class RolService {
    private readonly _http = inject(HttpClient);
    private readonly _apiUrl = `${environment.apiUrl}/admin/roles`;

    listar(page = 0, size = 10): Observable<Page<Rol>> {
        return this._http.get<Page<Rol>>(this._apiUrl, { params: { page, size } });
    }

    crear(rol: Rol): Observable<Rol> {
        return this._http.post<Rol>(this._apiUrl, rol);
    }

    actualizar(id: number, rol: Partial<Rol>): Observable<Rol> {
        return this._http.put<Rol>(`${this._apiUrl}/${id}`, rol);
    }

    eliminar(id: number): Observable<void> {
        return this._http.delete<void>(`${this._apiUrl}/${id}`);
    }
}