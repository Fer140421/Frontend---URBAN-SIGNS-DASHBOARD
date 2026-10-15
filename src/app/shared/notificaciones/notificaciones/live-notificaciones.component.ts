import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Subscription, catchError, of, switchMap, timer } from 'rxjs';
import { Notificacion, NotificacionesService } from '../../../core/services/notificaciones/notificaciones.service';

@Component({
  selector: 'app-live-notificaciones',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './live-notificaciones.component.html'
})
export class LiveNotificacionesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter<void>();
  @Output() unreadCountChange = new EventEmitter<number>();
  notifications: Notificacion[] = [];
  private readonly service = inject(NotificacionesService);
  private readonly router = inject(Router);
  private readonly subscription = new Subscription();

  ngOnInit(): void {
    this.subscription.add(timer(0, 30_000).pipe(
      switchMap(() => this.service.listar().pipe(catchError(() => of(this.notifications))))
    )
      .subscribe({ next: items => { this.notifications = items; this.emitUnreadCount(); } }));
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  openNotification(notification: Notificacion): void {
    const destination = notification.tipo === 'SOLICITUD_PORTAL'
      ? '/home/list-solicitudes'
      : '/home/list-cotizaciones';

    const navigate = () => {
      this.close.emit();
      void this.router.navigateByUrl(destination);
    };

    if (notification.leida) {
      navigate();
      return;
    }

    this.service.marcarLeida(notification.id).pipe(
      catchError(() => of(undefined))
    ).subscribe(() => {
      notification.leida = true;
      this.emitUnreadCount();
      navigate();
    });
  }

  clearNotifications(): void {
    this.service.limpiar().subscribe(() => {
      this.notifications = [];
      this.emitUnreadCount();
    });
  }

  closeModal(): void {
    this.close.emit();
  }

  private emitUnreadCount(): void {
    this.unreadCountChange.emit(this.notifications.filter(item => !item.leida).length);
  }
}
