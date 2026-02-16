import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Menubar } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
    selector: 'app-header',
    imports: [Menubar, ButtonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './header.component.html'
})
export class HeaderComponent {
    // Inyectamos el servicio de Auth y el Router
    constructor(
        public authService: AuthService,
        private router: Router
    ) { }

    // Usamos computed para que el menú se regenere si cambian los permisos o el usuario
    items = computed<MenuItem[]>(() => {

        // 1. Dashboard siempre visible
        const menu: MenuItem[] = [
            {
                label: 'Dashboard',
                icon: 'pi pi-home',
                routerLink: '/dashboard'
            }
        ];

        // 2. Sección Inventario (Productos y Variantes)
        // Creamos los sub-items dinámicamente según permisos
        const inventarioItems: MenuItem[] = [];

        if (this.authService.hasPermission('PRODUCTO_LEER')) {
            inventarioItems.push({
                label: 'Productos',
                icon: 'pi pi-list',
                routerLink: '/inventario/productos'
            });
        }

        if (this.authService.hasPermission('VARIANTE_LEER')) {
            inventarioItems.push({
                label: 'Variantes',
                icon: 'pi pi-tags',
                routerLink: '/inventario/variantes'
            });
            inventarioItems.push({
                label: 'Tallas',
                icon: 'pi pi-arrows-h',
                routerLink: '/inventario/tallas'
            });
            inventarioItems.push({
                label: 'Colores',
                icon: 'pi pi-palette',
                routerLink: '/inventario/colores'
            });
        }

        // Solo añadimos la pestaña "Inventario" si tiene al menos un sub-item visible
        if (inventarioItems.length > 0) {
            menu.push({
                label: 'Inventario',
                icon: 'pi pi-box',
                items: inventarioItems
            });
        }

        // 3. Sección Transacciones
        if (this.authService.hasPermission('MOVIMIENTO_LEER')) {
            menu.push({
                label: 'Movimientos',
                icon: 'pi pi-arrow-right-arrow-left',
                routerLink: '/transacciones/movimientos'
            });
        }

        // 4. Sección Almacenes
        if (this.authService.hasPermission('PRODUCTO_LEER')) {
            menu.push({
                label: 'Almacenes',
                icon: 'pi pi-building',
                routerLink: '/almacenes'
            });
        }

        // 5. Sección Proyectos
        if (this.authService.hasPermission('PROYECTO_LEER')) {
            menu.push({
                label: 'Proyectos',
                icon: 'pi pi-folder',
                routerLink: '/proyectos'
            });
        }

        // 6. Sección Admin
        if (this.authService.hasPermission('USUARIO_GLOBAL')) {
            menu.push({
                label: 'Admin',
                icon: 'pi pi-cog',
                items: [
                    {
                        label: 'Usuarios',
                        icon: 'pi pi-users',
                        routerLink: '/admin/usuarios'
                    },
                    {
                        label: 'Roles',
                        icon: 'pi pi-users',
                        routerLink: '/admin/roles'
                    }
                ]
            });
        }

        return menu;
    });

    // Función para cerrar sesión
    logout() {
        this.authService.logout(); // Borra el token
        this.router.navigate(['/login']); // Redirige al login
    }
}