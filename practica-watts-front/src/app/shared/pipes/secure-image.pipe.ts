import { Pipe, PipeTransform, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Observable, map, of, catchError } from 'rxjs';
import { environment } from '../../environments/environment';

@Pipe({
    name: 'secureImage',
    standalone: true
})
export class SecureImagePipe implements PipeTransform {
    private readonly http = inject(HttpClient);
    private readonly sanitizer = inject(DomSanitizer);

    transform(imagePath: string | undefined | null): Observable<SafeUrl> {
        // Si no hay imagen, devolvemos una imagen por defecto o null
        if (!imagePath) {
            return of('./assets/images/placeholder.png'); // Asegúrate de tener esta imagen o usa una URL pública
        }

        // Si la imagen es una previsualización local, la saneamos y devolvemos
        if (imagePath.startsWith('data:')) {
            return of(this.sanitizer.bypassSecurityTrustUrl(imagePath));
        }

        // Construir la URL completa
        // Asumiendo que imagePath es solo el nombre del archivo (ej: "foto.jpg")
        // Si tu backend sirve en /uploads, la URL sería: environment.apiUrlBase + '/uploads/' + imagePath
        // Ajusta la ruta base según tu configuración real
        const url = `${environment.apiUrl.replace('/api', '')}/uploads/${imagePath}`;

        // Hacemos la petición con responseType: 'blob' para obtener el archivo binario
        // El AuthInterceptor añadirá el token automáticamente
        return this.http.get(url, { responseType: 'blob' }).pipe(
            map(blob => {
                const objectUrl = URL.createObjectURL(blob);
                return this.sanitizer.bypassSecurityTrustUrl(objectUrl);
            }),
            catchError(() => {
                // En caso de error (404, 401, etc), devolver placeholder
                return of('./assets/images/placeholder.png');
            })
        );
    }
}