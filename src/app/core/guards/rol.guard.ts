import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const rolGuard = (...roles: string[]): CanActivateFn => () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return roles.some(rol => authService.tieneRol(rol)) || router.createUrlTree(['/dashboard']);
};
