import { AfterViewInit, Component, HostListener, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { StorageService } from '../../core/services/storage/storage.service';
import { CommonModule } from '@angular/common';
import { LoginService } from '../../core/services/login/login.service';
import { NotificacionesComponent } from "../../shared/notificaciones/notificaciones/notificaciones.component";
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

@Component({
  selector: 'app-main-pages',
  standalone: true,
  imports: [RouterModule, CommonModule, NotificacionesComponent, HasRoleDirective],
  templateUrl: './main-pages.component.html',
  styleUrl: './main-pages.component.css'
})
export class MainPagesComponent implements AfterViewInit {

  storageService = inject(StorageService);
  loginService = inject(LoginService);
  router = inject(Router);
  sidebar: any;
  notificationState = '';
  menuAbierto = false;
  submenuAbierto: { [key: string]: boolean } = {};
  notificationPulse = false;

  logout() {
    this.loginService.logout().subscribe();
  }

  ngAfterViewInit() {
    if (typeof document !== 'undefined') {
      const menuToggle = document.getElementById('menu-toggle');
      const closeSidebar = document.getElementById('close-sidebar');
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      const sidebarLinks = document.querySelectorAll('.sidebar-link');

      const openSidebar = () => {
        sidebar?.classList.remove('-translate-x-full');
        sidebar?.classList.add('translate-x-0');
        overlay?.classList.remove('hidden');
        overlay?.classList.add('opacity-100');
      };

      const closeSidebarFn = () => {
        sidebar?.classList.remove('translate-x-0');
        sidebar?.classList.add('-translate-x-full');
        overlay?.classList.add('hidden');
        overlay?.classList.remove('opacity-100');
      };

      menuToggle?.addEventListener('click', (e) => {
        e.stopPropagation();
        openSidebar();
      });

      closeSidebar?.addEventListener('click', closeSidebarFn);

      sidebarLinks.forEach(link => {
        link.addEventListener('click', closeSidebarFn);
      });

      overlay?.addEventListener('click', closeSidebarFn);

      document.querySelector('main')?.addEventListener('click', (e) => {
        if (sidebar?.classList.contains('translate-x-0')) {
          closeSidebarFn();
        }
      });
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


}