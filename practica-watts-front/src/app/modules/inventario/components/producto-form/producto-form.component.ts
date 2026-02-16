import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { Producto, ProductoRequest } from '../../models/producto.model';
import { AsyncPipe } from '@angular/common';
import { SecureImagePipe } from '../../../../shared/pipes/secure-image.pipe';

@Component({
  selector: 'app-producto-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    FileUploadModule,
    ToastModule,
    SecureImagePipe
  ],
  templateUrl: './producto-form.component.html'
})
export class ProductoFormComponent {
  // Inyección de dependencias
  private readonly _fb = inject(FormBuilder);

  // Inputs: Recibimos visibilidad y el producto si es modo edición
  visible = input.required<boolean>();
  productoEditar = input<Producto | null>(null);

  // Outputs: Eventos para comunicar al padre (guardar o cancelar)
  save = output<{ request: ProductoRequest, archivo: File | null }>();
  cancel = output<void>();

  // Signals para el archivo seleccionado y la preview
  archivoSeleccionado = signal<File | null>(null);
  imagenPreview = signal<string | null>(null);

  // Definición del formulario reactivo con validaciones
  form = this._fb.nonNullable.group({
    codigoBase: ['', Validators.required],
    nombre: ['', Validators.required],
    caracteristicasTecnicas: ['', Validators.required]
  });

  // Método para manejar la selección (PrimeNG FileUpload basic mode o Input nativo)
  onFileSelect(event: any) {
    const file = event.files[0];
    if (file) {
      this.archivoSeleccionado.set(file);

      // Crear preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagenPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  constructor() {
    // Effect: Reacciona reactivamente cuando cambia el input 'productoEditar'.
    // Se ejecuta cada vez que el padre envía un producto diferente o null.
    effect(() => {
      const producto = this.productoEditar();
      if (producto) {
        // MODO EDICIÓN: Rellenamos el formulario y bloqueamos el código base
        this.form.patchValue({
          codigoBase: producto.codigoBase,
          nombre: producto.nombre,
          caracteristicasTecnicas: producto.caracteristicasTecnicas
        });
        if (producto.imagenUrl) {
          this.imagenPreview.set(producto.imagenUrl || null);
        } else {
          this.imagenPreview.set(null);
        }
      } else {
        // MODO CREACIÓN: Limpiamos y habilitamos todo
        this.form.reset();
        this.archivoSeleccionado.set(null);
        this.imagenPreview.set(null);
      }
    });
  }

  onSubmit() {
    if (this.form.valid) {
      const request = this.form.getRawValue();
      const archivo = this.archivoSeleccionado();

      // Emitimos ambos datos (incluyendo campos deshabilitados)
      this.save.emit({ request, archivo });
    }
  }

  // Reset con valores por defecto
  onCancel() {
    this.form.reset();
    this.form.controls.codigoBase.enable();
    this.archivoSeleccionado.set(null);
    this.imagenPreview.set(null);
    this.cancel.emit();
  }
}