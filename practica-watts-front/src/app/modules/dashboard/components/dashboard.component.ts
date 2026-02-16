import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatsWidgetComponent } from './widgets/estadisticas/estadisticas.widget';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, StatsWidgetComponent], // Standalone por defecto: Importamos RouterLink para la navegación en el HTML
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  // No necesitamos lógica aquí, la navegación se maneja en el template
}