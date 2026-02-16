import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { AlmacenService } from '../../services/almacen.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { Almacen, AlmacenRequest } from '../../models/almacen.model';
import { AlmacenFormComponent } from '../almacen-form/almacen-form.component';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';



@Component({
  selector: 'app-almacen-list',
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
    AlmacenFormComponent,
    SelectModule,
    FormsModule,
    TagModule
  ],
  templateUrl: './almacen-list.component.html'
})
export class AlmacenListComponent {
  // Inyección de dependencias
  private readonly _almacenService = inject(AlmacenService);
  private readonly _messageService = inject(MessageService);
  private readonly _confirmationService = inject(ConfirmationService);
  private readonly _router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  public readonly authService = inject(AuthService);

  // Signals para gestión de estado reactivo
  almacenes = signal<Almacen[]>([]);
  totalRecords = signal(0);
  loading = signal(true);
  pageSize = signal(10);
  mostrarModal = signal(false);
  mostrarDialogoVariantes = signal(false);
  almacenSeleccionado = signal<Almacen | null>(null);
  expandedRows: { [key: string]: boolean } = {}; // Para la expansión de filas en la tabla
  statuses = [
    { label: 'ACTIVO', value: true },
    { label: 'INACTIVO', value: false }
  ];


  // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
  cargarAlmacenes(event: TableLazyLoadEvent) {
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
      // Fallback por si acaso no es array (modo row simple)
      return { value: meta?.value, matchMode: meta?.matchMode };
    };

    const codigo = extract('codigo');
    const descripcion = extract('descripcion');
    const activo = extract('activo');


    this._almacenService.listar(
      page,
      size,
      codigo.value,
      codigo.matchMode,
      descripcion.value,
      descripcion.matchMode,
      activo.value
    ).subscribe({
      next: (data) => {
        this.almacenes.set(data.content); // Actualizamos signal de datos
        this.totalRecords.set(data.totalElements); // Actualizamos total para el paginador
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar almacenes' });
      }
    });


  }


  // Lógica para abrir modal de creación (limpia selección)
  abrirModalCrear() {
    this.almacenSeleccionado.set(null);
    this.mostrarModal.set(true);
  }

  // Lógica para abrir modal de edición (establece selección)
  abrirModalEditar(almacen: Almacen) {
    this.almacenSeleccionado.set(almacen);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.almacenSeleccionado.set(null);
  }

  // Maneja tanto Creación como Actualización dependiendo de si hay almacen seleccionado
  guardarAlmacen(event: { request: AlmacenRequest }) {
    const almacenActual = this.almacenSeleccionado();
    const { request } = event;

    if (almacenActual) {
      // Actualizar
      this._almacenService.actualizar(almacenActual.id, request).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Almacen actualizado' });
          this.recargarTabla();
          this.cerrarModal();
        }
      });
    } else {
      // Crear
      this._almacenService.crear(request).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Almacen creado' });
          this.recargarTabla();
          this.cerrarModal();
        }
      });
    }
  }

  // Para confirmar la eliminación de un almacen
  confirmarEliminacion(almacen: Almacen) {
    this._confirmationService.confirm({
      message: `¿Eliminar ${almacen.codigo}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._almacenService.eliminar(almacen.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Almacen eliminado' });
            this.recargarTabla();
          }
        });
      }
    });
  }

  getGoogleMapsUrl(direccion: string): SafeResourceUrl {
    const encoded = encodeURIComponent(direccion);
    const url = `https://www.google.com/maps?q=${encoded}&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  // Metodo auxiliar para refrescar la tabla manteniendo el tamaño de página
  private recargarTabla() {
    this.cargarAlmacenes({ first: 0, rows: this.pageSize() });
  }

  // Eventos de expansión de filas (si se usa row expansion)
  onRowExpand(event: any) {
    console.log('Almacen expandido:', event.data);
  }

  onRowCollapse(event: any) {
    console.log('Almacen colapsado:', event.data);
  }

  // Metodo auxiliar visual para etiquetas de estado
  getSeverity(activo: boolean): 'success' | 'danger' {
    return activo ? 'success' : 'danger';
  }

  // Metodo auxiliar para ir a almacen-detail
  verStock(id: number) {
    this._router.navigate(['/almacenes', id]);
  }
}