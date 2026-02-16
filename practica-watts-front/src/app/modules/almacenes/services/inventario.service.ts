import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../../../shared/models/page.model';
import { InventarioStock } from '../models/inventario.model';

@Injectable({
    providedIn: 'root'
})
export class InventarioService {
    private readonly _http = inject(HttpClient);
    private readonly _apiUrl = `${environment.apiUrl}/inventario`;

    // Obtiene el stock paginado de un almacén específico.
    listarStockPorAlmacen(
        almacenId: number,
        page: number = 0,
        size: number = 10,
        producto?: string,
        productoMatchMode?: string,
        sku?: string,
        skuMatchMode?: string,
        talla?: string,
        tallaMatchMode?: string,
        color?: string,
        colorMatchMode?: string
    ): Observable<Page<InventarioStock>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (producto) {
            params = params.set('producto', producto);
            if (productoMatchMode) params = params.set('productoMatchMode', productoMatchMode);
        }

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

        return this._http.get<Page<InventarioStock>>(`${this._apiUrl}/stock/${almacenId}`, { params });
    }

    // Aquí se agregarán futuros métodos como:
    // - stockTotal(varianteId)
}