import { Component, signal, inject, computed } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Inventario-Watts');
  private readonly _router = inject(Router); // Inyección con inject()

  // Creamos un signal reactivo a los eventos de navegación
  private readonly _currentUrl = toSignal(
    this._router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ),
    { initialValue: null }
  );

  protected readonly showHeader = computed(() => {
    const event = this._currentUrl();
    // Si no hay evento (carga inicial) o la url incluye 'login', ocultamos
    if (!event) return !this._router.url.includes('login');
    return !event.urlAfterRedirects.includes('login');
  });
}
