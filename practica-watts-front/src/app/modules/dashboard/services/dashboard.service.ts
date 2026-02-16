import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductoService } from '../../inventario/services/producto.service';
import { VarianteService } from '../../inventario/services/variante.service';
import { MovimientoService } from '../../transacciones/services/movimiento.service';
import { ProyectoService } from '../../proyectos/services/proyecto.service';
import { AlmacenService } from '../../almacenes/services/almacen.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly _http = inject(HttpClient);
  private readonly _productoService = inject(ProductoService);
  private readonly _varianteService = inject(VarianteService);
  private readonly _movimientoService = inject(MovimientoService);
  private readonly _proyectoService = inject(ProyectoService);
   private readonly _almacenService = inject(AlmacenService);

  private readonly _apiUrl = `${environment.apiUrl}/inventario`;

  // Obtenemos el total de productos leyendo el metadato de la paginación
  getTotalProductos(): Observable<number> {
    return this._productoService.listar(0, 1).pipe(map(page => page.totalElements));
  }

  getTotalVariantes(): Observable<number> {
    return this._varianteService.listar(0, 1).pipe(map(page => page.totalElements));
  }

  getTotalMovimientos(): Observable<number> {
    return this._movimientoService.listarMovimientos(0, 1).pipe(map(page => page.totalElements));
  }

  getTotalProyectos(): Observable<number> {
    return this._proyectoService.listarMisProyectos(0, 1).pipe(map(page => page.totalElements));
  }

  getTotalAlmacenes(): Observable<number> {
    return this._almacenService.listar(0, 1).pipe(map(page => page.totalElements));
  }

}