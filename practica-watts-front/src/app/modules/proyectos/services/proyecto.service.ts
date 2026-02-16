import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../../../shared/models/page.model';
import { Archivo, InvitarUsuarioRequest, Proyecto, ProyectoRequest } from '../models/proyecto.model';

@Injectable({
    providedIn: 'root'
})
export class ProyectoService {
    private _http = inject(HttpClient);
    private _baseUrl = `${environment.apiUrl}/proyectos`;

    // --- PROYECTOS ---

    // Método listar con soporte de paginación
    listarMisProyectos(
        page: number = 0,
        size: number = 10,
        nombre?: string,
        nombreMatchMode?: string,
        descripcion?: string,
        descripcionMatchMode?: string
    ): Observable<Page<Proyecto>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
        if (nombre) {
            params = params.set('nombre', nombre);
            if (nombreMatchMode) {
                params = params.set('nombreMatchMode', nombreMatchMode);
            }
        }
        if (descripcion) {
            params = params.set('descripcion', descripcion);
            if (descripcionMatchMode) {
                params = params.set('nombreMatchMode', descripcionMatchMode);
            }
        }
        return this._http.get<Page<Proyecto>>(this._baseUrl, { params });
    }

    crearProyecto(request: ProyectoRequest): Observable<Proyecto> {
        return this._http.post<Proyecto>(this._baseUrl, request);
    }

    actualizarProyecto(id: number, request: ProyectoRequest): Observable<Proyecto> {
        return this._http.put<Proyecto>(`${this._baseUrl}/${id}`, request);
    }

    eliminarProyecto(id: number): Observable<void> {
        return this._http.delete<void>(`${this._baseUrl}/${id}`);
    }

    invitarUsuario(id: number, request: InvitarUsuarioRequest): Observable<void> {
        return this._http.post<void>(`${this._baseUrl}/${id}/invitar`, request);
    }

    // --- ARCHIVOS ---

    // Método listar con soporte de paginación
    listarArchivos(proyectoId: number, page: number, size: number): Observable<Page<Archivo>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())

        return this._http.get<Page<Archivo>>(`${this._baseUrl}/${proyectoId}/archivos`, { params });
    }

    subirArchivo(proyectoId: number, file: File, reemplazar: boolean = false): Observable<Archivo> {
        const formData = new FormData();
        formData.append('archivo', file);
        const params = new HttpParams().set('reemplazar', reemplazar);
        return this._http.post<Archivo>(`${this._baseUrl}/${proyectoId}/archivos`, formData, { params });
    }

    eliminarArchivo(id: number): Observable<void> {
        return this._http.delete<void>(`${this._baseUrl}/archivos/${id}`);
    }

    descargarArchivo(id: number): Observable<Blob> {
        return this._http.get(`${this._baseUrl}/archivos/${id}/descargar`, {
            responseType: 'blob'
        });
    }
}