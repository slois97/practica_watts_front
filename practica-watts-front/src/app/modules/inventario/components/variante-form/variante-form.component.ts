import { ChangeDetectionStrategy, Component, inject, input, output, signal, OnInit, effect } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { Variante, VarianteRequest } from '../../models/variante.model';
import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto.model';
import { Talla, Color } from '../../../../shared/models/catalogo.model';
import { CatalogoService } from '../../../../shared/services/catalogo.service';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { ViewChild } from '@angular/core';
import { FileUpload } from 'primeng/fileupload';
import { AsyncPipe } from '@angular/common';
import { SecureImagePipe } from '../../../../shared/pipes/secure-image.pipe';

@Component({
  selector: 'app-variante-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    FileUploadModule,
    ToastModule,
    SecureImagePipe
  ],
  templateUrl: './variante-form.component.html'
})
export class VarianteFormComponent implements OnInit {
  @ViewChild(FileUpload) fileUpload!: FileUpload;
  // Inyección de dependencias
  private readonly _fb = inject(FormBuilder);
  private readonly _productoService = inject(ProductoService);
  private readonly _catalogoService = inject(CatalogoService);

  // Inputs
  visible = input.required<boolean>();
  productoPreseleccionado = input<number | undefined>(undefined);
  varianteEditar = input<Variante | null>(null);
  
  // Outputs
  save = output<{ request: VarianteRequest, archivo: File | null }>();
  cancel = output<void>();

  // Signals para el archivo seleccionado y la preview
  archivoSeleccionado = signal<File | null>(null);
  imagenPreview = signal<string | null>(null);

  // Signals para rellenar los selects
  productos = signal<Producto[]>([]);
  tallas = signal<Talla[]>([]);
  colores = signal<Color[]>([]);

  loadingProductos = signal(false);

  form = this._fb.group({
    productoId: [null as number | null, [Validators.required, Validators.min(1)]],
    tallaId: [null as number | null, [Validators.required, Validators.min(1)]],
    colorId: [null as number | null, [Validators.required, Validators.min(1)]],
    precioVenta: [0, [Validators.required, Validators.min(0)]],
    precioCompra: [0, [Validators.required, Validators.min(0)]]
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
    // Effect: Maneja la lógica de llenado del formulario reactivamente
    effect(() => {
      const variante = this.varianteEditar();
      const preId = this.productoPreseleccionado();

      if (variante) {
        // MODO EDICIÓN

        // Necesitamos mapear los nombres de Talla/Color que vienen en la variante a sus IDs
        const listaTallas = this.tallas();
        const listaColores = this.colores();
        // Buscamos el ID basándonos en el nombre que trae la variante
        const foundTalla = listaTallas.find(t => t.nombre === variante.talla);
        const foundColor = listaColores.find(c => c.nombre === variante.color);
        
        // Rellenamos datos
        this.form.patchValue({
          productoId: variante.producto.id,
          tallaId: foundTalla ? foundTalla.id : null,
          colorId: foundColor ? foundColor.id : null,
          precioVenta: variante.precioVenta,
          precioCompra: variante.precioCompra
        });
        // Deshabilitamos campos que no se pueden editar
        this.form.controls.productoId.disable();
        this.form.controls.tallaId.disable();
        this.form.controls.colorId.disable();
        if (variante.imagenUrl) {
          this.imagenPreview.set(variante.imagenUrl || null);
        } else {
          this.imagenPreview.set(null);
        }
      } else {
        // MODO CREACIÓN: Limpiamos y habilitamos todo
        this.form.reset();
        this.archivoSeleccionado.set(null);
        this.imagenPreview.set(null);
        // Habilitamos campos para creación
        this.form.controls.tallaId.enable();
        this.form.controls.colorId.enable();
      }

      // Lógica específica si NO estamos editando pero sí hay un producto preseleccionado
      // (Ej: Creando variante desde la tabla de detalles de un producto específico)
      if (!variante) {
        if (preId) {
          this.form.patchValue({ productoId: preId });
          // Bloqueamos selector de producto
          this.form.controls.productoId.disable();
        } else {
          // Si no hay preselección, habilitamos el selector
          this.form.controls.productoId.enable();
        }
      }
    });
  }

  // Carga inicial de datos
  ngOnInit() {
    this.cargarDatos();
  }
  cargarDatos() {
    this.loadingProductos.set(true);
    
    // Cargar productos para el select
    this._productoService.listar(0, 100).subscribe({
      next: (page) => {
        this.productos.set(page.content);
        this.loadingProductos.set(false);
      },
      error: () => this.loadingProductos.set(false)
    });

    // Cargar Tallas para el select
    this._catalogoService.obtenerTallas().subscribe({
      next: (data) => this.tallas.set(data)
    });

    // Cargar Colores para el select
    this._catalogoService.obtenerColores().subscribe({
      next: (data) => this.colores.set(data)
    });
  }

  onSubmit() {
    if (this.form.valid) {
      const rawValue = this.form.getRawValue();
      console.log('Enviando Variante:', rawValue);
      
      // Contruimos el objeto Request
      const request: VarianteRequest = {
        productoId: rawValue.productoId!,
        tallaId: rawValue.tallaId!,
        colorId: rawValue.colorId!,
        precioVenta: rawValue.precioVenta ?? 0,
        precioCompra: rawValue.precioCompra ?? 0
      };
      const archivo = this.archivoSeleccionado();
      this.save.emit({ request, archivo });
    } else {
      // Marcar todos como touched para mostrar errores si el usuario fuerza el submit
      this.form.markAllAsTouched();
    }
  }

  // Reset con valores por defecto
  onCancel() {
    this.form.reset();
    this.imagenPreview.set(null);
    this.archivoSeleccionado.set(null);
    this.imagenPreview.set(null);
    this.cancel.emit();
  }
}