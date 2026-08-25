import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { EmailRequest } from '../../models/users/EmailRequest.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { TRANSACTION_MESSAGE } from '../../interceptors/transaction.interceptor';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;
  private apiUrl = `${environment.API_URL}/users`;
  private storageKey = 'recoveryEmail';
  private recoveryEmail: string | null = null;
  private codeVerifiedSubject = new BehaviorSubject<boolean>(false);

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }


  sendCode(email: string): Observable<any> {
    const body: EmailRequest = { email };
    return this.http.post(`${this.apiUrl}/send-code`, body, {
      withCredentials: true
    });
  }

  verifyCode(email: string, code: string): Observable<any> {
    const body: EmailRequest = { email, code };
    return this.http.post(`${this.apiUrl}/verify-code`, body, {
      withCredentials: true
    });
  }

  checkUserExists(userAcces: string): Observable<{ exists: boolean, message: string }> {
    return this.http.get<{ exists: boolean, message: string }>(
      `${this.apiUrl}/exists/${userAcces}`,
      { withCredentials: true }
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}, {
      withCredentials: true
    });
  }

  verificarEmailRecuperacion(email: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/verificar-email-recuperacion/${email}`);
  }

  enviarCodigo(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/enviar-codigo-recuperacion`, { email });
  }

  verificarCodigo(email: string, code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-recovery-code`, { email, code });
  }

  restablecerContrasena(email: string, nuevaContrasena: string): Observable<any> {
    console.log(email, nuevaContrasena)
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Actualizando contraseña del usuario...');
    return this.http.post(`${this.apiUrl}/reset-password`, {
      email,
      newPassword: nuevaContrasena
    }, { context });
  }

  clearEmail(): void {
    sessionStorage.removeItem(this.storageKey);
  }


  setEmail(email: string): void {
    this.recoveryEmail = email;
    if (this.isBrowser) {
      sessionStorage.setItem('recovery_email', email);
      sessionStorage.removeItem('code_verified');
    }
    this.codeVerifiedSubject.next(false);
  }

  getEmail(): string | null {
    if (!this.recoveryEmail && this.isBrowser) {
      this.recoveryEmail = sessionStorage.getItem('recovery_email');
    }
    return this.recoveryEmail;
  }

  setCodeVerified(verified: boolean): void {
    this.codeVerifiedSubject.next(verified);
    if (this.isBrowser) {
      if (verified) {
        sessionStorage.setItem('code_verified', 'true');
      } else {
        sessionStorage.removeItem('code_verified');
      }
    }
  }

  isCodeVerified(): boolean {
    if (this.isBrowser) {
      const sessionValue = sessionStorage.getItem('code_verified');
      if (sessionValue === 'true') {
        this.codeVerifiedSubject.next(true);
        return true;
      }
    }
    return this.codeVerifiedSubject.value;
  }

  clearRecoveryData(): void {
    this.recoveryEmail = null;
    this.codeVerifiedSubject.next(false);
    if (this.isBrowser) {
      sessionStorage.removeItem('recovery_email');
      sessionStorage.removeItem('code_verified');
    }
  }

  isRecoveryFlowActive(): boolean {
    return !!this.getEmail();
  }

  isBrowserPlatform(): boolean {
    return this.isBrowser;
  }

  resetUserEmail(userId: number, newEmail: string): Observable<any> {
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Actualizando correo del usuario...');
    return this.http.post(`${this.apiUrl}/reset-email`, {
      userId,
      newEmail
    }, { context });
  }

  updateUserPassword(userId: number, newPassword: string): Observable<any> {
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Actualizando contraseña del usuario...');
    return this.http.patch(`${this.apiUrl}/reset-password`, {
      userId,
      newPassword
    }, { context });
  }
}
