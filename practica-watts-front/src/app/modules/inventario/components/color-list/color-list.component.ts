import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { CatalogoService } from '../../../../shared/services/catalogo.service';
import { Color } from '../../../../shared/models/catalogo.model';
import { ColorFormComponent } from '../color-form/color-form.component';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
    selector: 'app-color-list',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService],
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToolbarModule,
        ToastModule,
        ColorFormComponent
    ],
    templateUrl: './color-list.component.html',
})
export class ColorListComponent implements OnInit {
    private readonly _catalogoService = inject(CatalogoService);
    private readonly _messageService = inject(MessageService);
    public readonly authService = inject(AuthService);

    // Signals
    colores = signal<Color[]>([]);
    loading = signal(true);
    mostrarModal = signal(false);

    ngOnInit() {
        this.cargarColores();
    }

    cargarColores() {
        this.loading.set(true);
        this._catalogoService.obtenerColores().subscribe({
            next: (data) => {
                this.colores.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar colores' });
            }
        });
    }

    abrirModalCrear() {
        this.mostrarModal.set(true);
    }

    cerrarModal() {
        this.mostrarModal.set(false);
    }

    guardarColor(color: { nombre: string }) {
        this._catalogoService.crearColor(color).subscribe({
            next: () => {
                this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Color creado' });
                this.cargarColores();
                this.cerrarModal();
            },
            error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el color' })
        });
    }
}