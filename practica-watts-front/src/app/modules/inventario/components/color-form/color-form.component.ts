import { Component, ChangeDetectionStrategy, inject, signal, input, output, effect } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';

@Component({
    selector: 'app-color-form',
    imports: [
        ReactiveFormsModule,
        ButtonModule,
        InputTextModule,
        DialogModule
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './color-form.component.html'
})
export class ColorFormComponent {
    private readonly _fb = inject(FormBuilder);

    visible = input.required<boolean>();
    save = output<{ nombre: string }>();
    cancel = output<void>();

    saving = signal(false);

    form = this._fb.nonNullable.group({
        nombre: ['', [Validators.required, Validators.minLength(3)]]
    });

    constructor() {
        effect(() => {
            if (this.visible()) {
                this.form.reset();
            }
        });
    }

    onSubmit() {
        if (this.form.invalid) return;
        this.saving.set(true);

        const formValue = this.form.getRawValue();
        this.save.emit(formValue);
        this.saving.set(false);
    }

    onCancel() {
        this.form.reset();
        this.cancel.emit();
    }
}