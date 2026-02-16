import { Component, ChangeDetectionStrategy, inject, signal, input, output, effect } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect'; // Importar MultiSelect
import { Rol } from '../../models/rol.model';
import { Permiso } from '../../models/permiso.model';
import { PermisoService } from '../../services/permiso.service';

@Component({
    selector: 'app-rol-form',
    imports: [
        ReactiveFormsModule,
        ButtonModule,
        InputTextModule,
        DialogModule,
        MultiSelectModule // Añadir a imports
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './rol-form.component.html'
})
export class RolFormComponent {
    private readonly _fb = inject(FormBuilder);
    private readonly _permisoService = inject(PermisoService);

    visible = input.required<boolean>();
    rolEditar = input<Rol | null>(null);
    save = output<Partial<Rol>>();
    cancel = output<void>();

    saving = signal(false);
    
    // Signal para la lista de permisos disponibles en el select
    permisosDisponibles = signal<Permiso[]>([]);

    form = this._fb.nonNullable.group({
        id: [0],
        nombre: ['', [Validators.required, Validators.minLength(3)]],
        permisos: [[] as Permiso[]] // Campo para los permisos
    });

    constructor() {
        // Cargamos los permisos del sistema
        this._permisoService.listarTodos().subscribe({
            next: (data) => this.permisosDisponibles.set(data),
            error: (err) => console.error('Error cargando permisos', err)
        });

        effect(() => {
            const rol = this.rolEditar();
            if (rol) {
                this.form.patchValue({
                    id: rol.id,
                    nombre: rol.nombre,
                    permisos: rol.permisos || [] // Cargar permisos existentes
                });
            } else {
                this.form.reset({ id: 0, nombre: '', permisos: [] });
            }
        });
    }

    onSubmit() {
        if (this.form.invalid) return;
        this.saving.set(true);

        const formValue = this.form.getRawValue();
        this.save.emit(formValue as Rol);
        this.saving.set(false);
    }

    onCancel() {
        this.form.reset();
        this.cancel.emit();
    }
}