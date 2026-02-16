import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { RippleModule } from 'primeng/ripple';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';

import { MovimientoService } from '../../services/movimiento.service';
import { MovimientoResponse, MovimientoRequest } from '../../models/movimiento.model';
import { MovimientoFormComponent } from '../movimiento-form/movimiento-form.component';
import { AuthService } from '../../../../core/auth/auth.service';
import { FileDownloadService } from '../../../../shared/services/file-download.service';

interface MovimientoFilters {
    varianteNombre?: { value: string; matchMode?: string };
    almacenNombre?: { value: string; matchMode?: string };
    tipo?: { value: string; matchMode?: string };
    observaciones?: { value: string; matchMode?: string };
    fechaInicio?: string | undefined;
    fechaFin?: string | undefined;
    creadoPor?: { value: string; matchMode?: string };
}

@Component({
    selector: 'app-movimiento-list',
    changeDetection: ChangeDetectionStrategy.Default,
    providers: [MessageService],
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        ToolbarModule,
        ToastModule,
        DialogModule,
        TagModule,
        RippleModule,
        SelectModule,
        DatePickerModule,
        MovimientoFormComponent
    ],
    templateUrl: './movimiento-list.component.html'
})
export class MovimientoListComponent {
    // Inyección de dependencias
    private readonly _movimientoService = inject(MovimientoService);
    private readonly _messageService = inject(MessageService);
    private readonly _fileService = inject(FileDownloadService);
    public readonly authService = inject(AuthService);

    private filtrosActuales: MovimientoFilters = {};

    // Signals para los datos
    movimientos = signal<MovimientoResponse[]>([]);
    totalRecords = signal(0);
    loading = signal(true);
    pageSize = signal(10);
    mostrarModal = signal(false);
    expandedRows: { [key: string]: boolean } = {};

    tiposMovimiento = [
        { label: 'COMPRA', value: 'COMPRA' },
        { label: 'VENTA', value: 'VENTA' },
        { label: 'ENTRADA_FABRICACION', value: 'ENTRADA_FABRICACION' },
        { label: 'ENTRADA_DEVOLUCION', value: 'ENTRADA_DEVOLUCION' },
        { label: 'SALIDA_DEFECTO', value: 'SALIDA_DEFECTO' },
        { label: 'SALIDA_REGALO', value: 'SALIDA_REGALO' }
    ];

    // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
    cargarMovimientos(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first ?? 0) / (event.rows ?? 10);
        const size = event.rows ?? 10;

        this.pageSize.set(size);

        // Extraer filtros del evento de PrimeNG
        const filters = event.filters || {};

        // Helper para extraer valor y matchMode
        const extract = (field: string) => {
            const meta = filters[field];
            if (!meta) return { value: undefined, matchMode: undefined };
            if (Array.isArray(meta)) {
                return { value: meta[0].value, matchMode: meta[0].matchMode };
            }
            return { value: meta?.value, matchMode: meta?.matchMode };
        };

        const tipo = extract('tipo');
        const observaciones = extract('observaciones');
        const creadoPor = extract('creadoPor');
        const productoNombre = extract('productoNombre');
        const almacenDescripcion = extract('almacenDescripcion');
        const fechaCreacion = extract('fechaCreacion');

        // Formatear fechas si existen
        let fechaInicio: string | undefined;
        let fechaFin: string | undefined;
        if (fechaCreacion.value) {
            const fechas = fechaCreacion.value;
            if (Array.isArray(fechas)) {
                if (fechas[0]) fechaInicio = this.formatDate(fechas[0]);
                if (fechas[1]) fechaFin = this.formatDate(fechas[1]);
            } else if (fechas instanceof Date) {
                fechaInicio = this.formatDate(fechas);
                fechaFin = this.formatDate(fechas);
            }
        }

        this.filtrosActuales = {
            tipo: tipo.value ? tipo : undefined,
            observaciones: observaciones.value ? observaciones : undefined,
            creadoPor: creadoPor.value ? creadoPor : undefined,
            varianteNombre: productoNombre.value ? productoNombre : undefined,
            almacenNombre: almacenDescripcion.value ? almacenDescripcion : undefined,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin
        };

        this._movimientoService.listarMovimientos(
            page,
            size,
            tipo.value,
            observaciones.value,
            observaciones.matchMode,
            creadoPor.value,
            creadoPor.matchMode,
            productoNombre.value,
            productoNombre.matchMode,
            almacenDescripcion.value,
            almacenDescripcion.matchMode,
            fechaInicio,
            fechaFin
        ).subscribe({
            next: (data) => {
                this.movimientos.set(data.content);
                this.totalRecords.set(data.totalElements);
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar' });
            }
        });
    }

    // Helper para formatear fecha a YYYY-MM-DD
    private formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const day = ('0' + date.getDate()).slice(-2);
        return `${year}-${month}-${day}`;
    }
    // Lógica para abrir modal de creación (limpia selección)
    abrirModalCrear() {
        this.mostrarModal.set(true);
    }

    cerrarModal() {
        this.mostrarModal.set(false);
    }
    // Maneja Creación del movimiento
    guardarMovimiento(request: MovimientoRequest) {
        this._movimientoService.crearMovimiento(request).subscribe({
            next: () => {
                this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Registrado correctamente' });
                this.recargarTabla();
                this.cerrarModal();
            },
            error: () => {
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al registrar' });
            }
        });
    }

    // Metodo para exportar a PDF o CSV
    exportarArchivo(formato: 'pdf' | 'csv') {
        // this.loading.set(true);
        const timestamp = new Date().toISOString().split('T')[0];
        const nombreArchivo = `movimientos_${timestamp}.${formato}`;

        this._movimientoService.exportar(
            formato,
            this.filtrosActuales?.varianteNombre?.value,
            this.filtrosActuales?.varianteNombre?.matchMode,
            this.filtrosActuales?.almacenNombre?.value,
            this.filtrosActuales?.almacenNombre?.matchMode,
            this.filtrosActuales?.tipo?.value,
            this.filtrosActuales?.observaciones?.value,
            this.filtrosActuales?.observaciones?.matchMode,
            this.filtrosActuales?.fechaInicio,
            this.filtrosActuales?.fechaFin,
            this.filtrosActuales?.creadoPor?.value,
            this.filtrosActuales?.creadoPor?.matchMode
        ).subscribe({
            next: (blob) => {
                this._fileService.download(blob, nombreArchivo);
                // this.loading.set(false);
                this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Archivo descargado' });
            },
            error: () => {
                // this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al exportar' });
            }
        });
    }

    // Metodo auxiliar para refrescar la tabla manteniendo el tamaño de página
    private recargarTabla() {
        this.cargarMovimientos({ first: 0, rows: this.pageSize() });
    }

    // Determina el color del Tag según el tipo de movimiento
    getSeverity(tipo: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | undefined {
        switch (tipo) {
            case 'COMPRA':
            case 'ENTRADA_FABRICACION':
            case 'ENTRADA_DEVOLUCION': return 'success';
            case 'VENTA': return 'info';
            case 'SALIDA_DEFECTO': return 'danger';
            case 'SALIDA_REGALO': return 'warn';
            default: return undefined;
        }
    }
}