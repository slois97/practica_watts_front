import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class FileDownloadService {

    /**
     * Descarga un archivo binario (Blob) al navegador.
     * @param blob El contenido binario del archivo.
     * @param nombreArchivo El nombre completo con extensión (ej: reporte.pdf).
     */
    download(blob: Blob, nombreArchivo: string): void {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = nombreArchivo;

        // Necesario para compatibilidad con Firefox
        document.body.appendChild(link);
        link.click();

        // Limpieza de memoria y DOM
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }
}