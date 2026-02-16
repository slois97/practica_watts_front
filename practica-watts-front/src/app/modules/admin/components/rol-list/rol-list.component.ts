import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

import { RolService } from '../../services/rol.service';
import { Rol } from '../../models/rol.model';
import { RolFormComponent } from '../rol-form/rol-form.component';

@Component({
    selector: 'app-rol-list',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService, ConfirmationService],
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToolbarModule,
        ToastModule,
        ConfirmDialogModule,
        TooltipModule,
        RolFormComponent
    ],
    templateUrl: './rol-list.component.html',
})
export class RolListComponent {
    private readonly _rolService = inject(RolService);
    private readonly _messageService = inject(MessageService);
    private readonly _confirmationService = inject(ConfirmationService);

    // Signals
    roles = signal<Rol[]>([]);
    totalRecords = signal(0);
    loading = signal(true);
    pageSize = signal(10);
    mostrarModal = signal(false);
    rolSeleccionado = signal<Rol | null>(null);
    expandedRows: { [key: string]: boolean } = {}; // Para la expansión de filas en la tabla

    // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
    cargarRoles(event: TableLazyLoadEvent) {
        this.loading.set(true);
        // Calculamos índice de página basado en filas y desplazamiento
        const page = (event.first ?? 0) / (event.rows ?? 10);
        const size = event.rows ?? 10;
        this.pageSize.set(size);

        this._rolService.listar(page, size).subscribe({
            next: (data) => {
                this.roles.set(data.content);
                this.totalRecords.set(data.totalElements);
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar roles' });
            }
        });
    }

    // Lógica para abrir modal de creación (limpia selección)
    abrirModalCrear() {
        this.rolSeleccionado.set(null);
        this.mostrarModal.set(true);
    }

    // Lógica para abrir modal de edición (establece selección)
    abrirModalEditar(rol: Rol) {
        this.rolSeleccionado.set(rol);
        this.mostrarModal.set(true);
    }

    cerrarModal() {
        this.mostrarModal.set(false);
        this.rolSeleccionado.set(null);
    }

    // Maneja tanto Creación como Actualización
    guardarRol(rol: Partial<Rol>) {
        const rolEditar = this.rolSeleccionado();

        if (rolEditar) {
            // ACTUALIZAR
            this._rolService.actualizar(rolEditar.id, rol).subscribe({
                next: () => {
                    this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Rol actualizado' });
                    this.recargarTabla();
                    this.cerrarModal();
                },
                error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' })
            });
        } else {
            // CREAR
            this._rolService.crear(rol as Rol).subscribe({
                next: () => {
                    this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Rol creado' });
                    this.recargarTabla();
                    this.cerrarModal();
                },
                error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear' })
            });
        }
    }

    // Para confirmar la eliminación de un rol
    confirmarEliminacion(rol: Rol) {
        this._confirmationService.confirm({
            message: `¿Estás seguro de eliminar el rol ${rol.nombre}?`,
            header: 'Confirmar Eliminación',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this._rolService.eliminar(rol.id).subscribe({
                    next: () => {
                        this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Rol eliminado' });
                        this.recargarTabla();
                    },
                    error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
                });
            }
        });
    }

    // Metodo auxiliar para refrescar la tabla manteniendo el tamaño de página
    private recargarTabla() {
        this.cargarRoles({ first: 0, rows: this.pageSize() });
    }
}