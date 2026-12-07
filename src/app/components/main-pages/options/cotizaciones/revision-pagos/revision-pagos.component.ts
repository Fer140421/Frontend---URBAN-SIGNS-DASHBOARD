import { FormatoEstadoPipe } from '../../../../../shared/pipes/formato-estado.pipe';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { ComprobanteAnticipo, DestinoCotizacion, PagosQrService } from '../../../../../core/services/pagos-qr/pagos-qr.service';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { ConfirmModalService } from '../../../../../core/services/confirm-modal/confirm-modal.service';
import { GoogleMapPickerComponent } from '../../../../../shared/components/google-map-picker/google-map-picker.component';

@Component({
  selector: 'app-revision-pagos',
  standalone: true,
  imports: [FormatoEstadoPipe, CommonModule, FormsModule, RouterLink, GoogleMapPickerComponent],
  templateUrl: './revision-pagos.component.html'
})
export class RevisionPagosComponent implements OnInit {
  private readonly service = inject(PagosQrService);
  private readonly notice = inject(NotificationService);
  private readonly confirmacion = inject(ConfirmModalService);
  pendientes: ComprobanteAnticipo[] = [];
  aprobados: ComprobanteAnticipo[] = [];
  historial: ComprobanteAnticipo[] = [];
  cargando = false;
  procesando: number | null = null;
  motivoRechazo: Record<number, string> = {};
  cotizacionUbicacion: ComprobanteAnticipo | null = null;
  destino: DestinoCotizacion = { direccionDestino: '', latitudDestino: null, longitudDestino: null };
  guardandoDestino = false;

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.cargando = true;
    forkJoin({ pendientes: this.service.pendientes(), aprobados: this.service.aprobadosSinPedido(), historial: this.service.todos() })
      .pipe(finalize(() => this.cargando = false)).subscribe({
        next: data => { this.pendientes = data.pendientes; this.aprobados = data.aprobados; this.historial = data.historial; },
        error: () => this.notice.error('No se pudieron cargar los pagos del portal.')
      });
  }

  async aprobar(item: ComprobanteAnticipo): Promise<void> {
    if (this.procesando !== null) return;
    const ok = await this.confirmacion.confirm({
      title: 'Verificar anticipo',
      message: `Confirma en la cuenta bancaria el abono de Bs. ${Number(item.montoDeclarado).toFixed(2)} de ${item.nombreCliente}. ¿Coincide el monto con el pago recibido?`,
      confirmText: 'Sí, abono verificado', cancelText: 'Volver', type: 'warning'
    });
    if (!ok) return;
    this.procesando = item.idComprobante;
    this.service.aprobar(item.idComprobante).pipe(finalize(() => this.procesando = null)).subscribe({
      next: () => { this.notice.success('Pago verificado. Confirma ahora el pedido y sus etapas.'); this.cargar(); },
      error: err => this.notice.error(err?.error?.message || 'No se pudo verificar el pago.')
    });
  }

  rechazar(item: ComprobanteAnticipo): void {
    const motivo = this.motivoRechazo[item.idComprobante]?.trim();
    if (!motivo) { this.notice.error('Indica el motivo de rechazo.'); return; }
    if (this.procesando !== null) return;
    this.procesando = item.idComprobante;
    this.service.rechazar(item.idComprobante, motivo).pipe(finalize(() => this.procesando = null)).subscribe({
      next: () => { this.notice.success('Comprobante rechazado. El cliente podrá reenviarlo.'); this.cargar(); },
      error: err => this.notice.error(err?.error?.message || 'No se pudo rechazar el comprobante.')
    });
  }

  definirUbicacion(item: ComprobanteAnticipo): void {
    this.cotizacionUbicacion = item;
    this.service.destinoCotizacion(item.idCotizacion).subscribe({
      next: destino => this.destino = { ...destino },
      error: () => this.notice.error('No se pudo cargar la ubicación guardada.')
    });
  }

  guardarDestino(): void {
    const item = this.cotizacionUbicacion;
    if (!item || this.guardandoDestino) return;
    if ((this.destino.latitudDestino == null) !== (this.destino.longitudDestino == null)) { this.notice.error('Completa ambas coordenadas o deja las dos vacías.'); return; }
    this.guardandoDestino = true;
    this.service.guardarDestinoCotizacion(item.idCotizacion, this.destino).pipe(finalize(() => this.guardandoDestino = false)).subscribe({
      next: () => { this.notice.success('Ubicación guardada en la cotización.'); this.cotizacionUbicacion = null; },
      error: err => this.notice.error(err?.error?.message || 'No se pudo guardar la ubicación.')
    });
  }

  mapaDestino(): string | null {
    const lat = Number(this.destino.latitudDestino), lon = Number(this.destino.longitudDestino);
    if (this.destino.latitudDestino == null || this.destino.longitudDestino == null || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`;
  }
}
