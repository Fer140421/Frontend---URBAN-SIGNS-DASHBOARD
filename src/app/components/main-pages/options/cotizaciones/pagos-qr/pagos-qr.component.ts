import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { PagosQrService } from '../../../../../core/services/pagos-qr/pagos-qr.service';
import { NotificationService } from '../../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-pagos-qr',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagos-qr.component.html'
})
export class PagosQrComponent implements OnInit {
  private readonly service = inject(PagosQrService);
  private readonly notice = inject(NotificationService);
  urlQr = '';
  fechaVencimiento = '';
  get qrVencido(): boolean {
    const hoy = new Date();
    const fechaLocal = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    return !!this.fechaVencimiento && this.fechaVencimiento < fechaLocal;
  }
  archivoQr: File | null = null;
  guardandoQr = false;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.service.configuracion().subscribe({
      next: data => { this.urlQr = data.urlQr; this.fechaVencimiento = data.fechaVencimiento; },
      error: () => this.notice.error('No se pudo cargar el QR de cobro.')
    });
  }

  seleccionarQr(event: Event): void {
    this.archivoQr = (event.target as HTMLInputElement).files?.[0] || null;
  }

  guardarQr(): void {
    if (!this.fechaVencimiento || this.qrVencido) {
      this.notice.error('Indica una fecha de vencimiento válida para el QR.');
      return;
    }
    if (!this.archivoQr || !this.archivoQr.type.startsWith('image/') || this.archivoQr.size > 5 * 1024 * 1024) {
      this.notice.error('Selecciona una imagen QR de hasta 5 MB.');
      return;
    }
    this.guardandoQr = true;
    this.service.actualizarQr(this.archivoQr, this.fechaVencimiento).pipe(finalize(() => this.guardandoQr = false)).subscribe({
      next: data => { this.urlQr = data.urlQr; this.fechaVencimiento = data.fechaVencimiento; this.archivoQr = null; this.notice.success('QR de cobro actualizado.'); },
      error: err => this.notice.error(err?.error?.message || err?.error?.error || 'No se pudo actualizar el QR.')
    });
  }
}
