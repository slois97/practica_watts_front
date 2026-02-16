import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
// Importamos SharedModule para asegurar que pTemplate funcione
import { SharedModule } from 'primeng/api';
import { DataViewModule } from 'primeng/dataview';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { Archivo } from '../../models/proyecto.model';
import { FileTypePipe } from '../../../../shared/pipes/file-type.pipe';

@Component({
    selector: 'app-proyecto-detail-grid',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        DataViewModule,
        SharedModule, // CRÍTICO: Necesario para pTemplate en algunos contextos standalone
        ButtonModule,
        TooltipModule,
        FileTypePipe
    ],
    templateUrl: './proyecto-detail-grid.component.html'
})
export class ProyectoDetailGridComponent {
    archivos = input.required<any[]>(); // Usamos any[] temporalmente para evitar conflictos de tipado tamano/tamanyo
    totalRecords = input.required<number>();
    loading = input.required<boolean>();
    rows = input.required<number>();
    canDelete = input<boolean>(false);

    onLazyLoad = output<any>();
    onDownload = output<any>();
    onDelete = output<any>();
    onPreview = output<any>();

    // Metodo para detectar PDF e Imágenes
    isPreviewable(fileName: string): boolean {
        if (!fileName) return false;
        const ext = fileName.split('.').pop()?.toLowerCase();
        return ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '');
    }

    // Método intermedio para no disparar el evento si no es previewable
    tryPreview(archivo: any) {
        if (this.isPreviewable(archivo.nombreOriginal)) {
            this.onPreview.emit(archivo);
        }
    }

    getIconClass(fileName: string): string {
        if (!fileName) return 'pi-file text-gray-500';
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'pdf': return 'pi-file-pdf text-red-500';
            case 'doc': case 'docx': return 'pi-file-word text-blue-500';
            case 'xls': case 'xlsx': return 'pi-file-excel text-green-500';
            case 'jpg': case 'jpeg': case 'png': case 'gif': return 'pi-image text-purple-500';
            case 'zip': case 'rar': return 'pi-box text-orange-500';
            default: return 'pi-file text-gray-500';
        }
    }
}