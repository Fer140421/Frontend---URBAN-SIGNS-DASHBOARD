import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Routes, Router } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { MainPagesComponent } from './components/main-pages/main-pages.component';
import { VerificationComponent } from './components/auth/verification/verification.component';
import { LandingPageComponent } from './components/landing-page/landing-page.component';
import { noAuthGuard } from './core/guards/no-auth.guard';
import { verifyGuard } from './core/guards/verify.guard';
import { NewContraseniaComponent } from './components/auth/new-contrasenia/new-contrasenia.component';
import { SolicitudEmailComponent } from './components/auth/solicitud-email/solicitud-email.component';
import { passwordRecoveryGuard } from './core/guards/passwordRecoveryGuard/password-recovery-guard.guard';
import { LoginService } from './core/services/login/login.service';
import { isPlatformBrowser } from '@angular/common';

/**
 * Guard para la ruta raíz '/'.
 * - Sesión activa  → /home (sin renderizar nada)
 * - Sin sesión     → /login (sin renderizar nada)
 * El LoginComponent asignado a esta ruta NUNCA llega a montarse
 * porque el guard devuelve siempre un UrlTree.
 */
const rootRedirectGuard: CanActivateFn = () => {
    const authService = inject(LoginService);
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    // En SSR redirigir siempre a login para que el servidor no exponga nada privado
    if (!isPlatformBrowser(platformId)) {
        return router.createUrlTree(['/login']);
    }

    const isAuth = authService.isAuthenticated();
    const currentUser = authService.currentUser();

    if (isAuth && currentUser?.username) {
        // Sesión válida en localStorage → ir directo al panel
        return router.createUrlTree(['/home']);
    }

    // Sin sesión → limpiar por si quedaron restos y mandar al login
    authService.clearCurrentUser();
    return router.createUrlTree(['/login']);
};

export const routes: Routes = [
    {
        // Ruta raíz: solo redirecciona inteligentemente, no monta componente
        path: '',
        pathMatch: 'full',
        canActivate: [rootRedirectGuard],
        component: LoginComponent   // declarado para que el compilador no proteste; nunca se renderiza
    },
    {
        path: 'landing',
        component: LandingPageComponent
    },
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [noAuthGuard],
        data: { roles: ['ROLE_OFICINA', 'ROLE_TALLER'] }
    },
    {
        path: 'solicitud-email',
        component: SolicitudEmailComponent,
        canActivate: [noAuthGuard],
        data: { roles: ['ROLE_OFICINA', 'ROLE_TALLER'] }
    },
    {
        path: 'verification',
        component: VerificationComponent,
        canActivate: [noAuthGuard, passwordRecoveryGuard],
        data: { roles: ['ROLE_OFICINA', 'ROLE_TALLER'] }
    },
    {
        path: 'new-contrasenia',
        component: NewContraseniaComponent,
        canActivate: [noAuthGuard, passwordRecoveryGuard],
        data: { roles: ['ROLE_OFICINA', 'ROLE_TALLER'] }
    },
    {
        path: 'home',
        component: MainPagesComponent,
        loadChildren: () => import('./components/main-pages/main-pages.module').then((m) => m.MainPagesModule),
        canActivate: [verifyGuard],
        data: { roles: ['ROLE_OFICINA', 'ROLE_TALLER'] }
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];