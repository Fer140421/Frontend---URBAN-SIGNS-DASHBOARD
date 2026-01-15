import { HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { environment } from '../../../environments/environment';
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";


export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
    const router = inject(Router);

    const authReq = req.clone({
        withCredentials: true
    });

    return next(authReq).pipe(
        catchError(error => {
            const isAuthEndpoint = req.url.includes('/users/me') || req.url.includes('/users/logout');

            if (error.status === 401 && !isAuthEndpoint) {
                console.warn('⚠️ Error 401 en:', req.url);
            }

            return throwError(() => error);
        })
    );
}