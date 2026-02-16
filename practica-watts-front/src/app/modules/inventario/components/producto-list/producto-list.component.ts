import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService, ConfirmationService, FilterMetadata } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';

import { ProductoService } from '../../services/producto.service';
import { Producto, ProductoRequest } from '../../models/producto.model';
import { ProductoFormComponent } from '../producto-form/producto-form.component';
import { CustomDatePipe } from '../../../../shared/pipes/custom-date.pipe';
import { AuthService } from '../../../../core/auth/auth.service';
import { SecureImagePipe } from '../../../../shared/pipes/secure-image.pipe';
import { FileDownloadService } from '../../../../shared/services/file-download.service';

interface ProductoFilters {
  codigoBase?: { value: string, matchMode?: string };
  nombre?: { value: string, matchMode?: string };
  activo?: boolean;
}

@Component({
  selector: 'app-producto-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService], // Proveedores para toast y confirmación
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    ToolbarModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    TooltipModule,
    ProductoFormComponent,
    CustomDatePipe,
    SecureImagePipe,
    SelectModule,
    FormsModule,
    TagModule
  ],
  templateUrl: './producto-list.component.html'
})
export class ProductoListComponent {
  // Inyección de dependencias
  private readonly _productoService = inject(ProductoService);
  private readonly _messageService = inject(MessageService);
  private readonly _confirmationService = inject(ConfirmationService);
  private readonly _router = inject(Router);
  private readonly _fileService = inject(FileDownloadService);
  public readonly authService = inject(AuthService);

  private filtrosActuales: ProductoFilters = {};

  // Signals para gestión de estado reactivo
  productos = signal<Producto[]>([]);
  totalRecords = signal(0);
  loading = signal(true);
  pageSize = signal(10);
  mostrarModal = signal(false);
  mostrarDialogoVariantes = signal(false);
  productoSeleccionado = signal<Producto | null>(null);
  expandedRows: { [key: string]: boolean } = {}; // Para la expansión de filas en la tabla

  statuses = [
    { label: 'ACTIVO', value: true },
    { label: 'INACTIVO', value: false }
  ];

  // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
  cargarProductos(event: TableLazyLoadEvent) {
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
    const codigoBase = extract('codigoBase');
    const nombre = extract('nombre');
    const activo = extract('activo');

    // Guardamos estado local (por si necesitamos recargar o exportar)
    this.filtrosActuales = {
      codigoBase: codigoBase.value ? codigoBase : undefined,
      nombre: nombre.value ? nombre : undefined,
      activo: activo.value
    };

    this._productoService.listar(
      page,
      size,
      codigoBase.value,
      codigoBase.matchMode,
      nombre.value,
      nombre.matchMode,
      activo.value
    ).subscribe({
      next: (data) => {
        console.log('Productos recibidos:', data.content);
        this.productos.set(data.content); // Actualizamos signal de datos
        this.totalRecords.set(data.totalElements); // Actualizamos total para el paginador
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar productos' });
      }
    });
  }

  // Navegación a la vista general de variantes (Provisional despúes se hará en un header global)
  navegarAVariantes() {
    this._router.navigate(['/inventario/variantes']);
  }

  // Navegación filtrada por producto
  navegarAVariantesProducto(productoId: number) {
    this._router.navigate(['/inventario/variantes'], { queryParams: { productoId } });
  }

  // Lógica para abrir modal de creación (limpia selección)
  abrirModalCrear() {
    this.productoSeleccionado.set(null);
    this.mostrarModal.set(true);
  }

  // Lógica para abrir modal de edición (establece selección)
  abrirModalEditar(producto: Producto) {
    this.productoSeleccionado.set(producto);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.productoSeleccionado.set(null);
  }

  // Maneja tanto Creación como Actualización dependiendo de si hay producto seleccionado
  guardarProducto(event: { request: ProductoRequest, archivo: File | null }) {
    const productoActual = this.productoSeleccionado();
    const { request, archivo } = event;

    if (productoActual) {
      // Actualizar
      this._productoService.actualizar(productoActual.id, request, archivo).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto actualizado' });
          this.recargarTabla();
          this.cerrarModal();
        }
      });
    } else {
      // Crear
      this._productoService.crear(request, archivo).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto creado' });
          this.recargarTabla();
          this.cerrarModal();
        }
      });
    }
  }

  // Para confirmar la eliminación de un producto
  confirmarEliminacion(producto: Producto) {
    this._confirmationService.confirm({
      message: `¿Eliminar ${producto.nombre}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._productoService.eliminar(producto.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto eliminado' });
            this.recargarTabla();
          }
        });
      }
    });
  }

  confirmarActivacion(producto: Producto) {
    this._confirmationService.confirm({
      message: `¿Reactivar el producto ${producto.nombre}?`,
      header: 'Confirmar Activación',
      icon: 'pi pi-check-circle',
      accept: () => {
        this._productoService.activar(producto.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto reactivado' });
            this.recargarTabla();
          }
        });
      }
    });
  }

  // Metodo para exportar a PDF o CSV
  exportarArchivo(formato: 'pdf' | 'csv') {
    this.loading.set(true);
    const timestamp = new Date().toISOString().split('T')[0];
    const nombreArchivo = `productos_${timestamp}.${formato}`;

    // Usamos las variables guardadas en filtrosActuales
    this._productoService.exportar(
      formato,
      this.filtrosActuales.codigoBase?.value,
      this.filtrosActuales.codigoBase?.matchMode,
      this.filtrosActuales.nombre?.value,
      this.filtrosActuales.nombre?.matchMode,
      this.filtrosActuales.activo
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
    this.cargarProductos({ first: 0, rows: this.pageSize() });
  }

  // Eventos de expansión de filas (si se usa row expansion)
  onRowExpand(event: any) {
    console.log('Producto expandido:', event.data);
  }

  onRowCollapse(event: any) {
    console.log('Producto colapsado:', event.data);
  }

  // Metodo auxiliar visual para etiquetas de estado
  getSeverity(activo: boolean): 'success' | 'danger' {
    return activo ? 'success' : 'danger';
  }
}