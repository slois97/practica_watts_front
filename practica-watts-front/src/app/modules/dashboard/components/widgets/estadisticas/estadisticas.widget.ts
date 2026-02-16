import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard.service';
import { forkJoin } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-stats-widget',
    imports: [CommonModule],
    templateUrl: './estadisticas.widget.html'
})
export class StatsWidgetComponent implements OnInit {
    private _dashboardService = inject(DashboardService);

    totalProductos = signal(0);
    totalVariantes = signal(0);
    totalMovimientos = signal(0);
    totalProyectos = signal(0);
    totalAlmacenes = signal(0);

    ngOnInit() {
        // Carga paralela de los 3 datos
        forkJoin({
            productos: this._dashboardService.getTotalProductos(),
            variantes: this._dashboardService.getTotalVariantes(),
            movimientos: this._dashboardService.getTotalMovimientos(),
            proyectos: this._dashboardService.getTotalProyectos(),
            almacenes: this._dashboardService.getTotalAlmacenes()
        }).subscribe(resultados => {
            this.totalProductos.set(resultados.productos);
            this.totalVariantes.set(resultados.variantes);
            this.totalMovimientos.set(resultados.movimientos);
            this.totalProyectos.set(resultados.proyectos);
            this.totalAlmacenes.set(resultados.almacenes);
        });
    }
}