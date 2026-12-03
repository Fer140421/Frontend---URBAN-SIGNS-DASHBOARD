import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/login/login.service';
import { catchError, map, of } from 'rxjs';

export const permissionGuard: CanActivateFn = (route, state) => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  const permissions = (route.data?.['permissions'] as string[] | undefined) ?? [];
  const roles = (route.data?.['roles'] as string[] | undefined) ?? [];

  return loginService.ensureCurrentUserInfo().pipe(
    map(profile => {
      const hasRequiredPermission = permissions.length === 0
        || permissions.some(permission => profile.permissions?.includes(permission));
      const hasRequiredRole = roles.length === 0
        || roles.some(role => profile.roles?.includes(role.startsWith('ROLE_') ? role : `ROLE_${role}`));

      if (hasRequiredPermission && hasRequiredRole) {
        return true;
      }

      console.warn('[Permisos] Acceso rechazado a una ruta', {
        route: route.routeConfig?.path,
        requiredPermissions: permissions,
        requiredRoles: roles,
        userPermissions: profile.permissions ?? [],
        userRoles: profile.roles ?? []
      });
      return router.createUrlTree(['/home/access-denied'], {
        queryParams: { returnUrl: state.url }
      });
    }),
    catchError(error => {
      if (error?.status === 401 || error?.status === 403) {
        return of(router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }));
      }
      console.error('[Permisos] No se pudo verificar el perfil antes de activar la ruta.', error);
      return of(router.createUrlTree(['/home/access-denied'], {
        queryParams: { returnUrl: state.url, verificationFailed: true }
      }));
    })
  );
};
