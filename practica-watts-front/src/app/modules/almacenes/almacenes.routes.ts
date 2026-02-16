import { Routes } from '@angular/router';
import { AlmacenListComponent } from './components/almacen-list/almacen-list.component';
import { AlmacenDetailComponent } from './components/almacen-detail/almacen-detail.component';


export const ALMACENES_ROUTES: Routes = [
    {
        path: '',
        component: AlmacenListComponent
    },
    {
        path: ':id',
        component: AlmacenDetailComponent
    }
];