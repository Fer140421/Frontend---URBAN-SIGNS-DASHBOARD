import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/login/login.service';
import { isPlatformBrowser } from '@angular/common';

export const noAuthGuard: CanActivateFn = (_route, state) => {
  const authService = inject(LoginService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // SSR: no tenemos localStorage, dejamos pasar
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const isAuth = authService.isAuthenticated();
  const currentUser = authService.currentUser();

  // Si hay sesión local válida, redirigir a /home SIN renderizar el login
  if (isAuth && currentUser?.username) {
    console.log('✅ noAuthGuard: sesión activa detectada para', currentUser.username, '→ /home');
    return router.createUrlTree(['/home']);
  }

  // Sin sesión: limpiar restos y mostrar login
  authService.clearCurrentUser();
  return true;
};
