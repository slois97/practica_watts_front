import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { Almacen, AlmacenRequest } from '../../models/almacen.model';

@Component({
  selector: 'app-almacen-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    ToastModule,
  ],
  templateUrl: './almacen-form.component.html'
})
export class AlmacenFormComponent {
  // Inyección de dependencias
  private readonly _fb = inject(FormBuilder);

  // Inputs: Recibimos visibilidad y el producto si es modo edición
  visible = input.required<boolean>();
  almacenEditar = input<Almacen | null>(null);

  // Outputs: Eventos para comunicar al padre (guardar o cancelar)
  save = output<{ request: AlmacenRequest }>();
  cancel = output<void>();

  // Definición del formulario reactivo con validaciones
  form = this._fb.nonNullable.group({
    codigo: ['', Validators.required],
    descripcion: ['', Validators.required],
    ubicacionMaps: [''],
  });


  constructor() {
    // Effect: Reacciona reactivamente cuando cambia el input 'productoEditar'.
    // Se ejecuta cada vez que el padre envía un producto diferente o null.
    effect(() => {
      const almacen = this.almacenEditar();
      if (almacen) {
        // MODO EDICIÓN: Rellenamos el formulario y bloqueamos el código base
        this.form.patchValue({
          codigo: almacen.codigo,
          descripcion: almacen.descripcion,
        });
        this.form.controls.codigo.disable();
        
      } else {
        // MODO CREACIÓN: Limpiamos y habilitamos todo
        this.form.reset();
        this.form.controls.codigo.enable();
      }
    });
  }

  onSubmit() {
    if (this.form.valid) {
      const request = this.form.getRawValue();

      // Emitimos ambos datos (incluyendo campos deshabilitados)
      this.save.emit({ request});
    }
  }

  // Reset con valores por defecto
  onCancel() {
    this.form.reset();
    this.form.controls.codigo.enable();
    this.cancel.emit();
  }
}