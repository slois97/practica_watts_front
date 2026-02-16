import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { FilterMetadata, MessageService } from 'primeng/api';
import { ToolbarModule } from 'primeng/toolbar';

import { AlmacenService } from '../../services/almacen.service';
import { InventarioService } from '../../services/inventario.service';
import { Almacen } from '../../models/almacen.model';
import { InventarioStock } from '../../models/inventario.model';

interface InventarioFilters {
    producto?: { value: string, matchMode?: string };
    sku?: { value: string, matchMode?: string };
}

@Component({
    selector: 'app-almacen-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService],
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToastModule,
        ToolbarModule
    ],
    templateUrl: './almacen-detail.component.html'
})
export class AlmacenDetailComponent implements OnInit {
    // Inyección de dependencias
    private readonly _route = inject(ActivatedRoute);
    private readonly _router = inject(Router);
    private readonly _messageService = inject(MessageService);
    private readonly _almacenService = inject(AlmacenService);
    private readonly _inventarioService = inject(InventarioService);

    private filtrosActuales: InventarioFilters = {};

    almacenId!: number;

    // Signals para gestión de estado reactivo
    stockItems = signal<InventarioStock[]>([]);
    almacen = signal<Almacen | null>(null);
    totalRecords = signal(0);
    loading = signal(true);
    pageSize = signal(10);

    ngOnInit() {
        this.almacenId = Number(this._route.snapshot.paramMap.get('id'));
        if (this.almacenId) {
            this.cargarInfoAlmacen();
        }
    }

    // Usa AlmacenService (Solo datos del almacén)
    cargarInfoAlmacen() {
        this._almacenService.obtenerPorId(this.almacenId).subscribe({
            next: (data) => this.almacen.set(data),
            error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la info del almacén' })
        });
    }

    // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
    cargarStock(event: TableLazyLoadEvent) {
        this.loading.set(true);
        // Calculamos índice de página basado en filas y desplazamiento
        const page = (event.first ?? 0) / (event.rows ?? 10);
        const size = event.rows ?? 10;

        this.pageSize.set(size);

        // Extraer filtros del evento de PrimeNG
        const filters = event.filters || {};

        // Helper para extraer valor Y modo
        // PrimeNG en modo menú envía un array de reglas. Tomamos la primera (regla principal).
        const extract = (field: string): { value: any; matchMode?: string } => {
            const meta = filters[field];
            // Si no existe el filtro, devolvemos undefined
            if (!meta) return { value: undefined, matchMode: undefined };
            // PrimeNG puede devolver array o objeto
            if (Array.isArray(meta)) {
                return { value: meta[0].value, matchMode: meta[0].matchMode };
            }
            const m = meta as FilterMetadata;
            // Fallback por si acaso no es array (modo row simple)
            return { value: m.value, matchMode: m.matchMode };
        };

        // Extraemos usando los nombres de campo definidos en el HTML
        const productoData = extract('productoNombre');
        const skuData = extract('sku');
        const tallaData = extract('talla');
        const colorData = extract('color');

        // Guardamos estado local (por si necesitamos recargar o exportar)
        this.filtrosActuales = {
            producto: productoData.value ? productoData : undefined,
            sku: skuData.value ? skuData : undefined
        };

        this._inventarioService.listarStockPorAlmacen(
            this.almacenId,
            page,
            size,
            productoData.value,
            productoData.matchMode,
            skuData.value,
            skuData.matchMode,
            tallaData.value,
            tallaData.matchMode,
            colorData.value,
            colorData.matchMode
        ).subscribe({
            next: (data) => {
                console.log('Stock recibido:', data.content);
                this.stockItems.set(data.content);  // Actualizamos signal de datos
                this.totalRecords.set(data.totalElements);  // Actualizamos total para el paginador
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar el inventario' });
            }
        });
    }

    volver() {
        this._router.navigate(['/almacenes']);
    }
}