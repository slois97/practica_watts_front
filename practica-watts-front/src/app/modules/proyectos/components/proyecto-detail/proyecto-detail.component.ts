import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule, FileUploadHandlerEvent } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';

import { ProyectoDetailListComponent } from '../proyecto-detail-list/proyecto-detail-list.component';
import { ProyectoDetailGridComponent } from '../proyecto-detail-grid/proyecto-detail-grid.component';

import { ProyectoService } from '../../services/proyecto.service';
import { Archivo, RolProyecto } from '../../models/proyecto.model';
import { AuthService } from '../../../../core/auth/auth.service';

// Interfaz para evitar el uso de 'any' en el evento de subida de PrimeNG
interface CustomUploadEvent {
    files: File[];
    originalEvent: Event;
}

@Component({
    selector: 'app-proyecto-detail',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService, ConfirmationService], // Proveedores para toast y confirmación
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ProyectoDetailListComponent, // Widget Lista
        ProyectoDetailGridComponent, // Widget Grid
        TableModule,
        ButtonModule,
        FileUploadModule,
        DialogModule,
        InputTextModule,
        SelectModule,
        ToastModule,
        ConfirmDialogModule,
        ToolbarModule
    ],
    templateUrl: './proyecto-detail.component.html'
})
export class ProyectoDetailComponent implements OnInit {
    // Inyección de dependencias
    private readonly _route = inject(ActivatedRoute);
    private readonly _router = inject(Router);
    private readonly _proyectoService = inject(ProyectoService);
    private readonly _messageService = inject(MessageService);
    private readonly _confirmationService = inject(ConfirmationService);
    private readonly _fb = inject(FormBuilder);
    public readonly authService = inject(AuthService);

    // Propiedades
    proyectoId!: number;

    // Signals
    archivos = signal<Archivo[]>([]);
    totalRecords = signal(0);
    loading = signal(true);
    pageSize = signal(10);
    layout = signal<'list' | 'grid'>('list'); // Switch de vista
    dialogInvitarVisible = signal(false);

    readonly rolesOptions = [
        { label: 'Editor (Subir/Borrar)', value: RolProyecto.EDITOR },
        { label: 'Lector (Solo Ver)', value: RolProyecto.LECTOR }
    ];

    // Formulario reactivo para invitaciones
    invitarForm = this._fb.group({
        username: ['', [Validators.required]],
        rol: [RolProyecto.LECTOR, [Validators.required]]
    });

    ngOnInit() {
        this.proyectoId = Number(this._route.snapshot.paramMap.get('id'));
    }

    // Método llamado por PrimeNG Table cuando cambia página, orden o filtro (Lazy Load)
    cargarArchivos(event: TableLazyLoadEvent) {
        this.loading.set(true);
        // Calculamos índice de página basado en filas y desplazamiento
        const page = (event.first ?? 0) / (event.rows ?? 12);
        const size = event.rows ?? 12;

        this.pageSize.set(size);

        this._proyectoService.listarArchivos(this.proyectoId, page, size).subscribe({
            next: (data) => {
                this.archivos.set(data.content); // Actualizamos signal de datos
                this.totalRecords.set(data.totalElements); // Actualizamos total para el paginador
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar archivos' });
            }
        });
    }

    // Subida de Archivos
    onUpload(event: FileUploadHandlerEvent) {
        const file = event.files[0];
        if (!file) return;

        // Comprobamos si el archivo ya existe en la lista actual
        const existe = this.archivos().some(a => a.nombreOriginal === file.name);

        if (existe) {
            // Si existe, pedimos confirmación
            this._confirmationService.confirm({
                message: `El archivo "${file.name}" ya existe. ¿Deseas reemplazarlo?`,
                header: 'Archivo Duplicado',
                icon: 'pi pi-exclamation-triangle',
                acceptLabel: 'Reemplazar',
                rejectLabel: 'Cancelar',
                acceptButtonStyleClass: 'p-button-danger p-button-text',
                rejectButtonStyleClass: 'p-button-text',
                accept: () => {
                    this.ejecutarSubida(file, true); // True = Reemplazar
                },
                reject: () => {
                    this._messageService.add({ severity: 'info', summary: 'Cancelado', detail: 'No se subió el archivo' });
                }
            });
        } else {
            // Si no existe, subida normal
            this.ejecutarSubida(file, false);
        }
    }

    private ejecutarSubida(file: File, reemplazar: boolean) {
        this.loading.set(true); // Opcional: mostrar loading
        this._proyectoService.subirArchivo(this.proyectoId, file, reemplazar).subscribe({
            next: () => {
                const detalle = reemplazar ? 'Archivo actualizado' : 'Archivo subido correctamente';
                this._messageService.add({ severity: 'success', summary: 'Éxito', detail: detalle });
                this.recargarTabla();
                // Importante: Limpiar el input del fileUpload si es necesario, 
                // aunque en modo 'basic' y 'auto' suele limpiarse solo.
            },
            error: (err) => {
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al subir archivo' });
                this.loading.set(false);
            }
        });
    }

    // Descarga de Archivos
    descargarArchivo(archivo: Archivo) {
        this._proyectoService.descargarArchivo(archivo.id).subscribe({
            next: (blob: Blob) => {
                // Creamos una URL para el blob
                const url = window.URL.createObjectURL(blob);

                // Creamos un elemento <a> invisible para trigger el download
                const a = document.createElement('a');
                a.href = url;
                a.download = archivo.nombreOriginal;
                a.click();

                // Limpiamos
                window.URL.revokeObjectURL(url);
            },
            error: () => {
                this._messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudo descargar el archivo'
                });
            }
        });
    }

    eliminarArchivo(archivo: Archivo) {
        this._confirmationService.confirm({
            message: `¿Eliminar "${archivo.nombreOriginal}"?`,
            header: 'Confirmar borrado',
            icon: 'pi pi-trash',
            accept: () => {
                this._proyectoService.eliminarArchivo(archivo.id).subscribe({
                    next: () => {
                        this._messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Archivo borrado' });
                        this.recargarTabla();
                    },
                    error: () => {
                        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No tienes permisos o falló el borrado' });
                    }
                });
            }
        });
    }

    // Lógica de Invitación
    abrirDialogoInvitar() {
        this.invitarForm.reset({ rol: RolProyecto.LECTOR });
        this.dialogInvitarVisible.set(true);
    }

    enviarInvitacion() {
        if (this.invitarForm.invalid) return;

        const { username, rol } = this.invitarForm.value;

        // Comprobación null
        if (!username || !rol) return;

        const request = { username, rol };

        this._proyectoService.invitarUsuario(this.proyectoId, request).subscribe({
            next: () => {
                this._messageService.add({ severity: 'success', summary: 'Enviado', detail: 'Usuario invitado al proyecto' });
                this.dialogInvitarVisible.set(false);
            },
            error: (err) => {
                const msg = err.error?.message || 'Error al invitar usuario';
                this._messageService.add({ severity: 'error', summary: 'Error', detail: msg });
            }
        });
    }

    // Metodo para abrir el archivo en una nueva pestaña
    previsualizarArchivo(archivo: Archivo) {
        this.loading.set(true);
        this._proyectoService.descargarArchivo(archivo.id).subscribe({
            next: (blob: Blob) => {
                this.loading.set(false);
                
                // 1. Forzamos el tipo MIME correcto
                const mimeType = this.getMimeType(archivo.nombreOriginal);
                
                // 2. Re-empaquetamos el Blob con el tipo correcto para evitar descarga automática
                const fileBlob = new Blob([blob], { type: mimeType });
                
                // 3. Abrimos la URL
                const url = window.URL.createObjectURL(fileBlob);
                window.open(url, '_blank');
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo previsualizar' });
            }
        });
    }

    // Metodo para determinar MIME type
    private getMimeType(fileName: string): string {
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'pdf': return 'application/pdf';
            case 'jpg': case 'jpeg': return 'image/jpeg';
            case 'png': return 'image/png';
            case 'gif': return 'image/gif';
            case 'webp': return 'image/webp';
            default: return 'application/octet-stream';
        }
    }

    volver() {
        this._router.navigate(['/proyectos']);
    }

    // Método auxiliar para recargar la tabla
    private recargarTabla() {
        // Se llama a cargarArchivos reiniciando a la primera página o manteniendo el estado actual según necesidad
        this.cargarArchivos({ first: 0, rows: this.pageSize() });
    }
}