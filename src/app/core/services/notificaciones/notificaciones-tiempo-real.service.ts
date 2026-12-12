import { Injectable, NgZone, OnDestroy, inject, signal } from '@angular/core';
import { Client, StompSubscription } from '@stomp/stompjs';
import { Subject } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Notificacion } from './notificaciones.service';

/**
 * Recibe las notificaciones del sistema en tiempo real por WebSocket (STOMP).
 * La sesión se autentica con la cookie HttpOnly que el navegador envía al abrir
 * la conexión; si el servidor se cae o se duerme, el cliente se reconecta solo.
 */
@Injectable({ providedIn: 'root' })
export class NotificacionesTiempoRealService implements OnDestroy {
  private readonly zone = inject(NgZone);
  private client: Client | null = null;
  private suscripcion: StompSubscription | null = null;
  private readonly nuevas = new Subject<Notificacion>();

  /** Notificaciones que llegan mientras el panel está abierto. */
  readonly nuevas$ = this.nuevas.asObservable();
  readonly conectado = signal(false);

  conectar(): void {
    if (this.client || typeof window === 'undefined') return;
    this.client = new Client({
      brokerURL: this.urlWebSocket(),
      reconnectDelay: 10_000,
      heartbeatIncoming: 20_000,
      heartbeatOutgoing: 20_000,
      debug: () => {},
      onConnect: () => {
        this.conectado.set(true);
        this.suscripcion = this.client?.subscribe('/user/queue/notificaciones', mensaje => {
          try {
            const notificacion = JSON.parse(mensaje.body) as Notificacion;
            this.zone.run(() => this.nuevas.next(notificacion));
          } catch {
            // Mensaje con formato inesperado: se ignora.
          }
        }) ?? null;
      },
      onWebSocketClose: () => this.conectado.set(false),
      onStompError: () => this.conectado.set(false)
    });
    this.client.activate();
  }

  desconectar(): void {
    this.suscripcion?.unsubscribe();
    this.suscripcion = null;
    void this.client?.deactivate();
    this.client = null;
    this.conectado.set(false);
  }

  ngOnDestroy(): void {
    this.desconectar();
  }

  /** Endpoint WebSocket nativo que ofrece Spring junto al endpoint SockJS /ws. */
  private urlWebSocket(): string {
    return `${environment.API_URL.replace(/^http/, 'ws').replace(/\/$/, '')}/ws/websocket`;
  }
}
