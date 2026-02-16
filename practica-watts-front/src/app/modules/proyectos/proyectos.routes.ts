import { Routes } from '@angular/router';
import { ProyectoListComponent } from './components/proyecto-list/proyecto-list.component';
import { ProyectoDetailComponent } from './components/proyecto-detail/proyecto-detail.component';

export const PROYECTOS_ROUTES: Routes = [
    {
        path: '',
        component: ProyectoListComponent
    },
    {
        path: ':id',
        component: ProyectoDetailComponent
    }
];