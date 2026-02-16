import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { Archivo } from '../../models/proyecto.model';
import { FileTypePipe } from '../../../../shared/pipes/file-type.pipe';

@Component({
    selector: 'app-proyecto-detail-list',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, TableModule, ButtonModule, TooltipModule, FileTypePipe],
    templateUrl: './proyecto-detail-list.component.html'
})
export class ProyectoDetailListComponent {
    archivos = input.required<Archivo[]>();
    totalRecords = input.required<number>();
    loading = input.required<boolean>();
    rows = input.required<number>();
    canDelete = input<boolean>(false);

    onLazyLoad = output<TableLazyLoadEvent>();
    onDownload = output<Archivo>();
    onDelete = output<Archivo>();
    onPreview = output<Archivo>();

    // Metodo para detectar PDF e Imágenes
    isPreviewable(fileName: string): boolean {
        if (!fileName) return false;
        const ext = fileName.split('.').pop()?.toLowerCase();
        return ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '');
    }
}