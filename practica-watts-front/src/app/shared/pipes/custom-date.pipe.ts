import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customDate',
  standalone: true
})
export class CustomDatePipe implements PipeTransform {
  transform(value: string | null | undefined, format: string = 'dd/MM/yyyy HH:mm'): string {
    if (!value) return '';
    
    // El backend devuelve: "21-01-2026 21:56:12" (formato dd-MM-yyyy HH:mm:ss)
    // Lo mostramos directamente sin conversión
    
    // Si queremos solo fecha y hora sin segundos
    if (format === 'dd/MM/yyyy HH:mm') {
      // Eliminar los segundos si existen
      return value.substring(0, 16).replace('-', '/').replace('-', '/');
    }
    
    return value;
  }
}
