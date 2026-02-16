import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'fileType',
    standalone: true
})
export class FileTypePipe implements PipeTransform {

    transform(mimeType: string): string {
        if (!mimeType) return 'Archivo';

        const type = mimeType.toLowerCase();

        // Word
        if (type.includes('wordprocessingml') || type.includes('msword')) {
            return 'Word';
        }
        // Excel
        if (type.includes('spreadsheetml') || type.includes('excel') || type.includes('sheet')) {
            return 'Excel';
        }
        // PowerPoint
        if (type.includes('presentationml') || type.includes('powerpoint')) {
            return 'PowerPoint';
        }
        // PDF
        if (type === 'application/pdf') {
            return 'PDF';
        }
        // Imágenes
        if (type === 'image/png') {
            return 'Imagen PNG';
        }
        if (type === 'image/jpeg' || type === 'image/jpg') {
            return 'Imagen JPG';
        }
        if (type.startsWith('image/')) {
            return 'Imagen ' + type.split('/')[1].toUpperCase();
        }
        // Texto
        if (type === 'text/plain') {
            return 'Texto Plano';
        }
        // Comprimidos
        if (type.includes('zip') || type.includes('compressed') || type.includes('tar')) {
            return 'Comprimido (ZIP/RAR)';
        }

        // Fallback: Devuelve "Archivo"
        return 'Archivo';
    }
}