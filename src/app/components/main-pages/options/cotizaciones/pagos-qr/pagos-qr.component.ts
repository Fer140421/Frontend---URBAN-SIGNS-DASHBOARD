import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ComprobanteAnticipo, PagosQrService } from '../../../../../core/services/pagos-qr/pagos-qr.service';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { ConfirmModalService } from '../../../../../core/services/confirm-modal/confirm-modal.service';

@Component({
  selector: 'app-pagos-qr',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pagos-qr.component.html'
})
export class PagosQrComponent implements OnInit {
  private readonly service = inject(PagosQrService);
  private readonly notice = inject(NotificationService);
  private readonly confirmacion = inject(ConfirmModalService);
  urlQr = '';
  archivoQr: File | null = null;
  guardandoQr = false;
  cargando = false;
  pendientes: ComprobanteAnticipo[] = [];
  aprobados: ComprobanteAnticipo[] = [];
  procesando: number | null = null;
  motivoRechazo: Record<number, string> = {};

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.service.configuracion().subscribe({
      next: data => this.urlQr = data.urlQr,
      error: () => this.notice.error('No se pudo cargar el QR de cobro.')
    });
    this.service.pendientes().pipe(finalize(() => this.cargando = false)).subscribe({
      next: data => this.pendientes = data,
      error: () => this.notice.error('No se pudieron cargar los comprobantes.')
    });
    this.service.aprobadosSinPedido().subscribe({
      next: data => this.aprobados = data,
      error: () => this.notice.error('No se pudieron cargar los pagos aprobados.')
    });
  }

  seleccionarQr(event: Event): void {
    this.archivoQr = (event.target as HTMLInputElement).files?.[0] || null;
  }

  guardarQr(): void {
    if (!this.archivoQr || !this.archivoQr.type.startsWith('image/') || this.archivoQr.size > 5 * 1024 * 1024) {
      this.notice.error('Selecciona una imagen QR de hasta 5 MB.');
      return;
    }
    this.guardandoQr = true;
    this.service.actualizarQr(this.archivoQr).pipe(finalize(() => this.guardandoQr = false)).subscribe({
      next: data => { this.urlQr = data.urlQr; this.archivoQr = null; this.notice.success('QR de cobro actualizado.'); },
      error: err => this.notice.error(err?.error?.message || err?.error?.error || 'No se pudo actualizar el QR.')
    });
  }

  async aprobar(item: ComprobanteAnticipo): Promise<void> {
    if (this.procesando !== null) return;
    const ok = await this.confirmacion.confirm({
      title: 'Confirmar anticipo',
      message: `Comprueba primero el abono de Bs. ${item.montoDeclarado.toFixed(2)} en la cuenta de la empresa. ¿Coinciden monto y referencia con ${item.codigoCotizacion}?`,
      confirmText: 'Sí, abono verificado', cancelText: 'Volver', type: 'warning'
    });
    if (!ok) return;
    this.procesando = item.idComprobante;
    this.service.aprobar(item.idComprobante).pipe(finalize(() => this.procesando = null)).subscribe({
      next: () => { this.notice.success('Anticipo verificado. Ya puedes crear el pedido.'); this.cargar(); },
      error: err => this.notice.error(err?.error?.message || err?.error?.error || 'No se pudo verificar el comprobante.')
    });
  }

  rechazar(item: ComprobanteAnticipo): void {
    const motivo = this.motivoRechazo[item.idComprobante]?.trim();
    if (!motivo) { this.notice.error('Indica el motivo de rechazo.'); return; }
    if (this.procesando !== null) return;
    this.procesando = item.idComprobante;
    this.service.rechazar(item.idComprobante, motivo).pipe(finalize(() => this.procesando = null)).subscribe({
      next: () => { this.notice.success('Comprobante rechazado. El cliente podrá reenviarlo.'); this.cargar(); },
      error: err => this.notice.error(err?.error?.message || err?.error?.error || 'No se pudo rechazar el comprobante.')
    });
  }
}
