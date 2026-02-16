import { ChangeDetectionStrategy, Component, inject, input, effect, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';

import { VarianteService } from '../../services/variante.service';
import { Variante, VarianteRequest } from '../../models/variante.model';
import { VarianteFormComponent } from '../variante-form/variante-form.component';
import { CustomDatePipe } from '../../../../shared/pipes/custom-date.pipe';
import { AuthService } from '../../../../core/auth/auth.service';
import { SecureImagePipe } from '../../../../shared/pipes/secure-image.pipe';
import { FileDownloadService } from '../../../../shared/services/file-download.service';

interface VarianteFilters {
  productoId?: number;
  sku?: { value: string; matchMode?: string };
  talla?: { value: string; matchMode?: string };
  color?: { value: string; matchMode?: string };
}

@Component({
  selector: 'app-variante-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService],
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    ToolbarModule,
    ToastModule,
    ConfirmDialogModule,
    VarianteFormComponent,
    CurrencyPipe, // Pipe nativo de Angular para formatear dinero
    CustomDatePipe,
    SecureImagePipe,
    SelectModule,
    FormsModule,
    TagModule
  ],
  templateUrl: './variante-list.component.html'
})
export class VarianteListComponent {
  // Inyección de dependencias
  private readonly _varianteService = inject(VarianteService);
  private readonly _messageService = inject(MessageService);
  private readonly _confirmationService = inject(ConfirmationService);
  private readonly _route = inject(ActivatedRoute);
  private readonly _fileService = inject(FileDownloadService);
  public readonly authService = inject(AuthService);

  private filtrosActuales: VarianteFilters = {};

  // Inputs
  productoId = input<number | undefined>(undefined);

  // Signals para gestión de estado reactivo
  variantes = signal<Variante[]>([]);
  totalRecords = signal(0);
  loading = signal(true);
  pageSize = signal(10);
  mostrarModal = signal(false);
  varianteSeleccionada = signal<Variante | null>(null);
  productoIdFromRoute = signal<number | undefined>(undefined);
  expandedRows = <{ [key: string]: boolean }>({}); // Para la expansión de filas en la tabla

  constructor() {
    this._route.queryParams.subscribe(params => {
      if (params['productoId']) {
        this.productoIdFromRoute.set(Number(params['productoId']));
      }
    });
  }

  // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
  cargarVariantes(event: TableLazyLoadEvent) {
    this.loading.set(true);
    // Calculamos índice de página basado en filas y desplazamiento
    const page = (event.first ?? 0) / (event.rows ?? 10);
    const size = event.rows ?? 10;

    this.pageSize.set(size);

    // Extraer filtros del evento de PrimeNG
    const filters = event.filters || {};

    // Helper para extraer valor Y modo
    // PrimeNG en modo menú envía un array de reglas. Tomamos la primera (regla principal).
    const extract = (field: string) => {
      const meta = filters[field];
      // Si no existe el filtro, devolvemos undefined
      if (!meta) return { value: undefined, matchMode: undefined };
      // PrimeNG puede devolver array o objeto
      if (Array.isArray(meta)) {
        return { value: meta[0].value, matchMode: meta[0].matchMode };
      }
      return { value: meta.value, matchMode: meta.matchMode };
    };

    const sku = extract('sku');
    const talla = extract('talla');
    const color = extract('color');

    // Determinamos si filtramos por producto o mostramos todas
    const productoIdActual = this.productoId() ?? this.productoIdFromRoute();

    this.filtrosActuales = {
      productoId: productoIdActual,
      sku: { value: sku.value, matchMode: sku.matchMode },
      talla: { value: talla.value, matchMode: talla.matchMode },
      color: { value: color.value, matchMode: color.matchMode }
    };

    this._varianteService.listar(
      page,
      size,
      productoIdActual,
      sku.value,
      sku.matchMode,
      talla.value,
      talla.matchMode,
      color.value,
      color.matchMode
    ).subscribe({
      next: (data) => {
        this.variantes.set(data.content);
        this.totalRecords.set(data.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar variantes' });
      }
    });
  }

  // Lógica para abrir modal de creación (limpia selección)
  abrirModalCrear() {
    this.varianteSeleccionada.set(null);
    this.mostrarModal.set(true);
  }

  // Lógica para abrir modal de edición (establece selección)
  abrirModalEditar(variante: Variante) {
    this.varianteSeleccionada.set(variante);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.varianteSeleccionada.set(null);
  }

  // Maneja tanto Creación como Actualización dependiendo de si hay variante seleccionada
  guardarVariante(event: { request: VarianteRequest, archivo: File | null }) {
    const varianteActual = this.varianteSeleccionada();
    const { request, archivo } = event;

    if (varianteActual) {
      // ACTUALIZAR
      this._varianteService.actualizar(varianteActual.id, request, archivo).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Variante actualizada' });
          this.recargarTabla();
          this.cerrarModal();
        },
        error: (error) => {
          console.error('Error al actualizar variante:', error);
          let detalle = error.error?.message || error.message || 'Error al actualizar';

          // Manejo de error específico de clave única (Producto + Talla + Color duplicado)
          if (detalle.includes('Duplicate entry') || detalle.includes('constraint')) {
            detalle = 'Ya existe una variante con esta combinación de producto, talla y color';
          }

          this._messageService.add({ severity: 'error', summary: 'Error', detail: detalle });
        }
      });
    } else {
      // CREAR
      this._varianteService.crear(request, archivo).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Variante creada' });
          this.recargarTabla();
          this.cerrarModal();
        },
        error: (error) => {
          console.error('Error al crear variante:', error);
          let detalle = error.error?.message || error.message || 'Error al crear';

          // Manejo de error de duplicados
          if (detalle.includes('Duplicate entry') || detalle.includes('constraint')) {
            detalle = 'Ya existe una variante con esta combinación de producto, talla y color';
          }

          this._messageService.add({ severity: 'error', summary: 'Error', detail: detalle });
        }
      });
    }
  }

  // Para confirmar la eliminación de un producto
  confirmarEliminacion(variante: Variante) {
    this._confirmationService.confirm({
      message: `¿Eliminar la variante ${variante.sku}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._varianteService.eliminar(variante.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Variante eliminada' });
            this.recargarTabla();
          },
          error: () => {
            this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar' });
          }
        });
      }
    });
  }

  confirmarActivacion(variante: Variante) {
    this._confirmationService.confirm({
      message: `¿Reactivar la variante ${variante.sku}?`,
      header: 'Confirmar Activación',
      icon: 'pi pi-check-circle',
      accept: () => {
        this._varianteService.activar(variante.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Variante reactivada' });
            this.recargarTabla();
          },
          error: () => {
            this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al reactivar' });
          }
        });
      }
    });
  }

  // Metodo para exportar a PDF o CSV
  exportarArchivo(formato: 'pdf' | 'csv') {
    this.loading.set(true);
    const timestamp = new Date().toISOString().split('T')[0];
    const nombreArchivo = `variantes_${timestamp}.${formato}`;

    this._varianteService.exportar(
      formato,
      this.filtrosActuales?.productoId,
      this.filtrosActuales?.sku?.value,
      this.filtrosActuales?.sku?.matchMode,
      this.filtrosActuales?.talla?.value,
      this.filtrosActuales?.talla?.matchMode,
      this.filtrosActuales?.color?.value,
      this.filtrosActuales?.color?.matchMode
    ).subscribe({
      next: (blob) => {
        this._fileService.download(blob, nombreArchivo);
        this.loading.set(false);
        this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Archivo descargado' });
      },
      error: () => {
        this.loading.set(false);
        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al exportar' });
      }
    });
  }

  // Metodo auxiliar para refrescar la tabla manteniendo el tamaño de página
  private recargarTabla() {
    this.cargarVariantes({ first: 0, rows: this.pageSize() });
  }
}