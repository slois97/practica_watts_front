import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import Lara from '@primeuix/themes/lara';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor'; // Importar la función

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Configuración correcta del cliente HTTP con interceptor funcional
    provideHttpClient(
      withInterceptors([authInterceptor]) 
    ),
    providePrimeNG({
      theme: {
          preset: Lara
      }
    })
  ]
};