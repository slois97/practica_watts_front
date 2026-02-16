import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common'; // Necesario para pipes comunes
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';

import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../models/usuario.model';
import { UsuarioFormComponent } from '../usuario-form/usuario-form.component';

@Component({
  selector: 'app-usuario-list',
  imports: [
    CommonModule, 
    TableModule, 
    ButtonModule, 
    ToolbarModule, 
    ToastModule, 
    ConfirmDialogModule, 
    TooltipModule,
    UsuarioFormComponent // Importamos el componente para usarlo en el HTML
  ],
  templateUrl: './usuario-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService]
})
export class UsuarioListComponent {
  private readonly _usuarioService = inject(UsuarioService);
  private readonly _messageService = inject(MessageService);
  private readonly _confirmationService = inject(ConfirmationService);

  // Estados
  usuarios = signal<Usuario[]>([]);
  totalRecords = signal(0);
  loading = signal(true);
  pageSize = signal(10);
  
  // Estados para el Modal
  mostrarModal = signal(false);
  usuarioSeleccionado = signal<Usuario | null>(null);

  cargarUsuarios(event: TableLazyLoadEvent) {
    this.loading.set(true);
    const page = (event.first ?? 0) / (event.rows ?? 10);
    const size = event.rows ?? 10;
    this.pageSize.set(size);

    this._usuarioService.listar(page, size).subscribe({
      next: (data) => {
        this.usuarios.set(data.content);
        this.totalRecords.set(data.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar usuarios' });
      }
    });
  }

  abrirModalCrear() {
    this.usuarioSeleccionado.set(null);
    this.mostrarModal.set(true);
  }

  abrirModalEditar(usuario: Usuario) {
    this.usuarioSeleccionado.set(usuario);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.usuarioSeleccionado.set(null);
  }

  guardarUsuario(usuario: Partial<Usuario>) {
    const usuarioEditar = this.usuarioSeleccionado();

    if (usuarioEditar) {
      // Editar usando PATCH
      this._usuarioService.actualizar(usuarioEditar.id, usuario).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario actualizado' });
          this.recargarTabla();
          this.cerrarModal();
        },
        error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' })
      });
    } else {
      // Crear (aquí hacemos un cast seguro porque sabemos que al crear vienen todos los datos obligatorios)
      this._usuarioService.crear(usuario as Usuario).subscribe({
        next: () => {
          this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario creado' });
          this.recargarTabla();
          this.cerrarModal();
        },
        error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear' })
      });
    }
  }

  confirmarEliminacion(usuario: Usuario) {
    this._confirmationService.confirm({
      message: `¿Estás seguro de eliminar a ${usuario.username}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._usuarioService.eliminar(usuario.id).subscribe({
          next: () => {
            this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario eliminado' });
            this.recargarTabla();
          },
          error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
        });
      }
    });
  }

  private recargarTabla() {
    // Forzamos la recarga llamando a cargarUsuarios con el estado actual
    this.cargarUsuarios({ first: 0, rows: this.pageSize() });
  }
}