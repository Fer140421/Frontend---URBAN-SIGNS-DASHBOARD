import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '../../../../../core/services/storage/storage.service';
import { LoginService } from '../../../../../core/services/login/login.service';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.css'
})
export class WelcomeComponent implements OnInit, OnDestroy {
  storage=inject(StorageService)
  private loginService = inject(LoginService);
  userName: string = 'Usuario';
  currentYear: number = new Date().getFullYear();
  circles: any[] = [];
  private redirectTimer?: ReturnType<typeof setTimeout>;

  constructor(private router: Router) { }

  ngOnInit(): void {
    const user = this.storage.getUser();
    this.userName = user || 'Usuario';

    this.generateCircles();
    // Solo quien puede ver Reportes pasa automáticamente al panel. El timer se
    // cancela al salir de la bienvenida para no interrumpir otro módulo.
    if (this.loginService.hasPermission('DASHBOARD_VER')) {
      this.redirectTimer = setTimeout(() => this.navigateToDashboard(), 8000);
    }
  }

  ngOnDestroy(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
  }

  generateCircles() {
    for (let i = 0; i < 12; i++) {
      this.circles.push({
        size: Math.random() * 200 + 50,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 5
      });
    }
  }

  navigateToDashboard() {
    this.router.navigate(['/home/dashboard']);
  }
}
