import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { StorageService } from '../../core/services/storage/storage.service';
import { CommonModule } from '@angular/common';
import { LoginService } from '../../core/services/login/login.service';
import { LiveNotificacionesComponent } from "../../shared/notificaciones/notificaciones/live-notificaciones.component";
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { HasPermissionDirective } from '../../shared/directives/has-permission.directive';
import { Theme, ThemeService } from '../../core/services/theme/theme.service';
import { Notificacion, NotificacionesService } from '../../core/services/notificaciones/notificaciones.service';
import { NotificacionesTiempoRealService } from '../../core/services/notificaciones/notificaciones-tiempo-real.service';
import { Subscription, catchError, of, switchMap, timer } from 'rxjs';

@Component({
  selector: 'app-main-pages',
  standalone: true,
  imports: [RouterModule, CommonModule, LiveNotificacionesComponent, HasRoleDirective, HasPermissionDirective],
  templateUrl: './main-pages.component.html',
  styleUrl: './main-pages.component.css'
})
export class MainPagesComponent implements OnInit, OnDestroy {

  storageService = inject(StorageService);
  loginService = inject(LoginService);
  router = inject(Router);
  themeService = inject(ThemeService);
  private notificacionesService = inject(NotificacionesService);
  private tiempoReal = inject(NotificacionesTiempoRealService);
  avisoReciente: Notificacion | null = null;
  private avisoTimer: ReturnType<typeof setTimeout> | null = null;
  private notificationSubscription = new Subscription();
  unreadNotificationCount = 0;
  notificationState = '';
  menuAbierto = false;
  submenuAbierto: { [key: string]: boolean } = {};
  notificationPulse = false;

  ngOnInit(): void {
    // Tiempo real por WebSocket; la consulta periódica queda como respaldo.
    this.tiempoReal.conectar();
    this.notificationSubscription.add(this.tiempoReal.nuevas$.subscribe(notificacion => this.recibirNotificacion(notificacion)));
    this.notificationSubscription.add(timer(0, 120_000).pipe(
      switchMap(() => this.notificacionesService.contarNoLeidas().pipe(catchError(() => of({ count: this.unreadNotificationCount }))))
    )
      .subscribe({ next: result => this.unreadNotificationCount = result.count }));
  }

  ngOnDestroy(): void {
    this.notificationSubscription.unsubscribe();
    this.tiempoReal.desconectar();
    if (this.avisoTimer) clearTimeout(this.avisoTimer);
  }

  private recibirNotificacion(notificacion: Notificacion): void {
    if (!notificacion.leida) this.unreadNotificationCount++;
    this.avisoReciente = notificacion;
    this.notificationPulse = true;
    if (this.avisoTimer) clearTimeout(this.avisoTimer);
    this.avisoTimer = setTimeout(() => {
      this.avisoReciente = null;
      this.notificationPulse = false;
    }, 6000);
  }

  abrirAvisoReciente(): void {
    this.avisoReciente = null;
    this.notificationPulse = false;
    this.showNotifications = true;
  }
  sidebarCollapsed = false;
  sidebarMobileOpen = false;

  logout() {
    this.loginService.logout().subscribe();
  }

  canAccessPersonal(): boolean {
    return this.loginService.hasRole('OFICINA') || this.loginService.hasPermission('EMPLEADO_VER');
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  openSidebarOnMobile(): void {
    this.sidebarMobileOpen = true;
  }

  closeSidebar(): void {
    this.sidebarMobileOpen = false;
  }

  closeSidebarOnMobile(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      this.closeSidebar();
    }
  }

  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    // evita que se cierre si clickeas dentro del menú
    if (!target.closest('.relative')) {
      this.menuAbierto = false;
    }
  }

  toggleSubmenu(menu: string) {
    // Alterna el submenú, y cierra los otros si quieres
    this.submenuAbierto[menu] = !this.submenuAbierto[menu];
  }

  closeMenu(): void {
    this.menuAbierto = false;
  }

  showNotifications = false;

  onNotificationClick() {
    this.showNotifications = !this.showNotifications;
  }

  closeNotifications() {
    this.showNotifications = false;
  }

  updateUnreadNotificationCount(count: number): void {
    this.unreadNotificationCount = count;
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }


}
