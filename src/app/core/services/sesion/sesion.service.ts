import { inject, Injectable, signal } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { LoginService } from '../login/login.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class SesionService {
  private router = inject(Router);
  private loginService = inject(LoginService);
  
  private checkInterval: Subscription | null = null;
  private readonly CHECK_INTERVAL_MS = 30000; // Verificar cada 30 segundos
  
  sessionExpired = signal<boolean>(false);
  private isMonitoring = false;

  startMonitoring(): void {
    if (this.isMonitoring) {
      console.log('⚠️ Monitor de sesión ya está activo');
      return;
    }

    console.log('✅ Iniciando monitor de sesión');
    this.isMonitoring = true;

    this.checkSession();

    this.checkInterval = interval(this.CHECK_INTERVAL_MS).subscribe(() => {
      this.checkSession();
    });

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('focus', this.handleFocus);
  }

  /**
   * Detiene el monitoreo de la sesión
   */
  stopMonitoring(): void {
    console.log('🛑 Deteniendo monitor de sesión');
    this.isMonitoring = false;

    if (this.checkInterval) {
      this.checkInterval.unsubscribe();
      this.checkInterval = null;
    }

    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('focus', this.handleFocus);
  }

  /**
   * Verifica si la sesión sigue activa
   */
  private checkSession(): void {
    if (!this.loginService.isAuthenticated()) {
      return; // No verificar si no está autenticado
    }

    console.log('🔍 Verificando estado de sesión...');

    // ✅ CAMBIO: getCurrentUser() → getCurrentUserInfo()
    this.loginService.getCurrentUserInfo().subscribe({
      next: (response) => {
        if (!response || !response.username) {
          console.log('❌ Sesión expirada - No se obtuvo usuario');
          this.handleSessionExpired();
        } else {
          console.log('✅ Sesión activa:', response.username);
          
          // ✅ OPCIONAL: Actualizar datos del usuario si cambió algo
          const user = {
            username: response.username,
            roles: response.roles || []
          };
          
          // Solo actualizar si hay cambios
          const currentUser = this.loginService.currentUser();
          if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
            console.log('🔄 Actualizando información del usuario');
            this.loginService.currentUser.set(user);
            localStorage.setItem('currentUser', JSON.stringify(user));
          }
        }
      },
      error: (error) => {
        if (error.status === 401 || error.status === 403) {
          console.log('❌ Sesión expirada - Error 401/403');
          this.handleSessionExpired();
        } else {
          console.error('⚠️ Error al verificar sesión:', error);
          // No cerrar sesión por errores de red temporales
        }
      }
    });
  }

  /**
   * Maneja cuando la sesión ha expirado
   */
  private handleSessionExpired(): void {
    console.log('🚨 Sesión expirada - Cerrando sesión automáticamente');
    
    // Detener monitoreo
    this.stopMonitoring();

    // Limpiar estado de autenticación (usar el método privado si existe o hacerlo manual)
    this.loginService.isAuthenticated.set(false);
    this.loginService.currentUser.set(null);

    // Limpiar localStorage
    localStorage.clear();

    // Mostrar señal de sesión expirada (para mostrar modal)
    this.sessionExpired.set(true);

    // Redirigir al login después de un breve delay
    setTimeout(() => {
      this.sessionExpired.set(false);
      this.router.navigate(['/login'], {
        queryParams: { reason: 'session-expired' }
      });
    }, 3000); // 3 segundos para que el usuario vea el mensaje
  }

  /**
   * Maneja el cambio de visibilidad de la pestaña
   */
  private handleVisibilityChange = (): void => {
    if (!document.hidden && this.isMonitoring) {
      console.log('👁️ Pestaña visible - Verificando sesión');
      this.checkSession();
    }
  };

  /**
   * Maneja cuando la ventana recupera el foco
   */
  private handleFocus = (): void => {
    if (this.isMonitoring) {
      console.log('🎯 Ventana enfocada - Verificando sesión');
      this.checkSession();
    }
  };

  /**
   * Reinicia el monitor (útil después de un login exitoso)
   */
  restartMonitoring(): void {
    this.stopMonitoring();
    this.startMonitoring();
  }
}