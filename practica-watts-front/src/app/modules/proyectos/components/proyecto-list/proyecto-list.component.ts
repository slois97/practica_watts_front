import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select'; 
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';

import { ProyectoService } from '../../services/proyecto.service';
import { Proyecto, ProyectoRequest } from '../../models/proyecto.model';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
    selector: 'app-proyecto-list',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule, 
        ReactiveFormsModule,
        TableModule, 
        ButtonModule, 
        DialogModule, 
        InputTextModule, 
        TextareaModule, 
        ToastModule, 
        ConfirmDialogModule,
        ToolbarModule,
        SelectModule,
        FormsModule
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './proyecto-list.component.html'
})
export class ProyectoListComponent {
    // Inyección de dependencias
    private readonly _proyectoService = inject(ProyectoService);
    private readonly _messageService = inject(MessageService);
    private readonly _confirmationService = inject(ConfirmationService);
    private readonly _router = inject(Router);
    private readonly _fb = inject(FormBuilder);
    public readonly authService = inject(AuthService);

    // Signals
    proyectos = signal<Proyecto[]>([]);
    totalRecords = signal(0);
    loading = signal(true); // Inicia cargando para que la tabla espere el evento Lazy
    pageSize = signal(10);
    dialogVisible = signal(false);
    isEditMode = signal(false);
    currentId = signal<number | null>(null);

    // Formulario reactivo
    proyectoForm = this._fb.group({
        nombre: ['', [Validators.required]],
        descripcion: ['', [Validators.maxLength(500)]]
    });

    // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
    cargarProyectos(event: TableLazyLoadEvent) {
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

        const nombre = extract('nombre');
        const descripcion = extract('descripcion');

        this._proyectoService.listarMisProyectos(
            page, 
            size,
            nombre.value,
            nombre.matchMode,
            descripcion.value,
            descripcion.matchMode
        ).subscribe({
            next: (data) => {
                this.proyectos.set(data.content); // Actualizamos signal de datos
                this.totalRecords.set(data.totalElements); // Actualizamos total para el paginador
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los proyectos' });
            }
        });
    }

    // Gestión de Diálogos
    abrirDialogoCrear() {
        this.isEditMode.set(false);
        this.currentId.set(null);
        this.proyectoForm.reset();
        this.dialogVisible.set(true);
    }

    abrirDialogoEditar(proyecto: Proyecto) {
        this.isEditMode.set(true);
        this.currentId.set(proyecto.id);
        this.proyectoForm.patchValue({
            nombre: proyecto.nombre,
            descripcion: proyecto.descripcion
        });
        this.dialogVisible.set(true);
    }

    // Operaciones CRUD
    guardarProyecto() {
        if (this.proyectoForm.invalid) return;

        // Casteo seguro de los valores del formulario al modelo request
        const formValue = this.proyectoForm.value;
        const request: ProyectoRequest = {
            nombre: formValue.nombre!,
            descripcion: formValue.descripcion || ''
        };

        if (this.isEditMode() && this.currentId()) {
            this._proyectoService.actualizarProyecto(this.currentId()!, request).subscribe({
                next: () => {
                    this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Proyecto actualizado' });
                    this.dialogVisible.set(false);
                    this.recargarTabla();
                },
                error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al actualizar' })
            });
        } else {
            this._proyectoService.crearProyecto(request).subscribe({
                next: () => {
                    this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Proyecto creado' });
                    this.dialogVisible.set(false);
                    this.recargarTabla();
                },
                error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al crear' })
            });
        }
    }

    eliminarProyecto(proyecto: Proyecto) {
        this._confirmationService.confirm({
            message: `¿Seguro que deseas eliminar "${proyecto.nombre}"? Se borrarán todos los archivos.`,
            header: 'Confirmar Eliminación',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this._proyectoService.eliminarProyecto(proyecto.id).subscribe({
                    next: () => {
                        this._messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Proyecto eliminado' });
                        this.recargarTabla();
                    },
                    error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
                });
            }
        });
    }

    verDetalle(id: number) {
        this._router.navigate(['/proyectos', id]);
    }

    // Método auxiliar para recargar la tabla
    private recargarTabla() {
        // Se llama a cargarArchivos reiniciando a la primera página o manteniendo el estado actual según necesidad
        this.cargarProyectos({ first: 0, rows: this.pageSize() });
    }
}