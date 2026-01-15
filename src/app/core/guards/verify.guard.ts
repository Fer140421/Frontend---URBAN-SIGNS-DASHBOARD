import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/login/login.service';
import { catchError, map, of, take } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export const verifyGuard: CanActivateFn = (route, state) => {
  const authService = inject(LoginService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  console.log('🔵 verifyGuard: Verificando acceso a:', state.url);
  if (!isPlatformBrowser(platformId)) {
    console.log('⚠️ SSR detectado - bloqueando acceso');
    return false;
  }

  // ✅ OPTIMIZACIÓN: Si ya está autenticado localmente, confiar en el state
  // Solo verificar con el backend si NO está autenticado
  const isAuth = authService.isAuthenticated();
  const currentUser = authService.currentUser();

  if (isAuth && currentUser && currentUser.username) {
    console.log('✅ Usuario ya autenticado localmente:', currentUser.username, '→ Permitiendo acceso sin verificar backend');
    return true; // ✅ NO hacer petición HTTP innecesaria
  }

  // ⚠️ Si no está autenticado localmente, verificar con el backend
  console.log('⚠️ No autenticado localmente → Verificando con backend...');

  return authService.getCurrentUserInfo().pipe(
    map(response => {
      if (response && response.username) {
        console.log('✅ Usuario autenticado en backend:', response.username);

        const user = {
          username: response.username,
          roles: response.roles || []
        };

        authService.currentUser.set(user);
        authService.isAuthenticated.set(true);

        return true;
      }

      console.log('❌ No autenticado → Redirigiendo a login');
      authService.clearAuthState();

      return router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url }
      });
    }),
    catchError(error => {
      console.error('❌ Error verificando autenticación:', error.status);
      authService.clearAuthState();

      return of(router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url }
      }));
    })
  );
};