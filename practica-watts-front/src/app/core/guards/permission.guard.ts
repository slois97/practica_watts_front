import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const permissionGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // 1. Obtener el permiso requerido desde la ruta (data: { permission: '...' })
    const requiredPermission = route.data['permission'];

    // 2. Si no se especificó permiso, bloqueamos por seguridad
    if (!requiredPermission) {
        return router.parseUrl('/dashboard');
    }

    // 3. Verificar si el usuario tiene ese permiso
    if (authService.hasPermission(requiredPermission)) {
        return true;
    }

    // 4. Si no tiene permiso, redirigir
    alert('No tienes permiso para acceder a esta sección.');
    return router.parseUrl('/dashboard');
};