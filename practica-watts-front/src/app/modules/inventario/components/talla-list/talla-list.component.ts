import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { CatalogoService } from '../../../../shared/services/catalogo.service';
import { Talla } from '../../../../shared/models/catalogo.model';
import { TallaFormComponent } from '../talla-form/talla-form.component';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
    selector: 'app-talla-list',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService],
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToolbarModule,
        ToastModule,
        TallaFormComponent
    ],
    templateUrl: './talla-list.component.html',
})
export class TallaListComponent implements OnInit {
    private readonly _catalogoService = inject(CatalogoService);
    private readonly _messageService = inject(MessageService);
    public readonly authService = inject(AuthService);

    // Signals
    tallas = signal<Talla[]>([]);
    loading = signal(true);
    mostrarModal = signal(false);

    ngOnInit() {
        this.cargarTallas();
    }

    cargarTallas() {
        this.loading.set(true);
        this._catalogoService.obtenerTallas().subscribe({
            next: (data) => {
                this.tallas.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar tallas' });
            }
        });
    }

    abrirModalCrear() {
        this.mostrarModal.set(true);
    }

    cerrarModal() {
        this.mostrarModal.set(false);
    }

    guardarTalla(talla: { nombre: string }) {
        this._catalogoService.crearTalla(talla).subscribe({
            next: () => {
                this._messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Talla creada' });
                this.cargarTallas();
                this.cerrarModal();
            },
            error: () => this._messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear la talla' })
        });
    }
}