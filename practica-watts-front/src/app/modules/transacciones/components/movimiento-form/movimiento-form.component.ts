import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { AlmacenService } from '../../../almacenes/services/almacen.service';
import { VarianteService } from '../../../inventario/services/variante.service';
import { MovimientoRequest, TipoMovimiento } from '../../models/movimiento.model';

@Component({
    selector: 'app-movimiento-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        ReactiveFormsModule,
        DialogModule,
        ButtonModule,
        InputTextModule,
        InputNumberModule,
        TextareaModule,
        Select
    ],
    templateUrl: './movimiento-form.component.html'
})
export class MovimientoFormComponent {
    // Inyección de dependencias
    private readonly _fb = inject(FormBuilder);
    private readonly _almacenService = inject(AlmacenService);
    private readonly _varianteService = inject(VarianteService);

    // Inputs
    visible = input.required<boolean>();
    save = output<MovimientoRequest>();

    // Outputs
    cancel = output<void>();

    // --- CARGA DE DATOS PARA SELECTS ---

    // Cargar Almacenes
    readonly almacenesResource = toSignal(
        this._almacenService.listar(0, 100).pipe(
            map(page => page.content.map(a => ({
                ...a,
                // CREAMOS UNA PROPIEDAD VIRTUAL PARA EL SELECT
                displayLabel: `${a.codigo} - ${a.descripcion}`
            })))
        ),
        { initialValue: [] }
    );

    // Cargar Variantes y formatear la etiqueta para el usuario
    readonly variantesResource = toSignal(
        this._varianteService.listar(0, 100, undefined).pipe(
            map(page => page.content.map(v => ({
                ...v,
                // Creamos una etiqueta personalizada: "SKU123 - Camiseta (L / Rojo)"
                displayName: `${v.sku} - ${v.producto.nombre} (${v.talla} / ${v.color})`
            })))
        ),
        { initialValue: [] }
    );

    // Opciones para el select
    readonly tiposMovimiento = [
        { label: 'Compra', value: 'COMPRA' },
        { label: 'Venta', value: 'VENTA' },
        { label: 'Entrada Fabricación', value: 'ENTRADA_FABRICACION' },
        { label: 'Entrada Devolución', value: 'ENTRADA_DEVOLUCION' },
        { label: 'Salida Defecto', value: 'SALIDA_DEFECTO' },
        { label: 'Salida Regalo', value: 'SALIDA_REGALO' }
    ];

    // Configuración del formulario
    form = this._fb.nonNullable.group({
        varianteSku: ['', Validators.required],
        almacenId: [null as number | null, [Validators.required, Validators.min(1)]],
        cantidad: [1, [Validators.required, Validators.min(1)]],
        tipo: [null as TipoMovimiento | null, Validators.required],
        observaciones: ['']
    });

    onSubmit() {
        if (this.form.valid) {
            const formValue = this.form.getRawValue();

            // Emitimos al padre
            this.save.emit({
                varianteSku: formValue.varianteSku,
                almacenId: formValue.almacenId!,
                cantidad: formValue.cantidad,
                tipo: formValue.tipo!,
                observaciones: formValue.observaciones
            });
        }
    }

    // Reset con valores por defecto
    onCancel() {
        this.form.reset({ cantidad: 1 });
        this.cancel.emit();
    }
}