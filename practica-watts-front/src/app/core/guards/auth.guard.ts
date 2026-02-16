import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

// Se encarga de asegurarse que si un usuario no está logueado, vaya siempre a login
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLogged()) {
    const userRole = authService.getRole();
    const expectedRole = route.data['role'];

    if (expectedRole && userRole !== expectedRole) {
      return router.parseUrl('/dashboard'); // Si no tiene el rol, redirige al inicio
    }
    return true;
  }

  // Si no está logueado, redirige al login
  return router.parseUrl('/login');
};