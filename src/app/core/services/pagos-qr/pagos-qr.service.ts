import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TRANSACTION_MESSAGE } from '../../interceptors/transaction.interceptor';

export interface ComprobanteAnticipo {
  idComprobante: number;
  idCotizacion: number;
  idSolicitud: number;
  codigoCotizacion: string;
  montoDeclarado: number;
  referencia: string | null;
  urlComprobante: string;
  estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
  enviadoEn: string;
  revisadoEn: string | null;
  revisadoPor: string | null;
  motivoRechazo: string | null;
}

@Injectable({ providedIn: 'root' })
export class PagosQrService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.API_URL}/pagos-qr`;

  configuracion(): Observable<{ urlQr: string }> {
    return this.http.get<{ urlQr: string }>(`${this.url}/configuracion`, { withCredentials: true });
  }

  actualizarQr(imagen: File): Observable<{ urlQr: string }> {
    const form = new FormData();
    form.append('imagen', imagen);
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Actualizando QR de cobro...');
    return this.http.put<{ urlQr: string }>(`${this.url}/configuracion`, form, { withCredentials: true, context });
  }

  pendientes(): Observable<ComprobanteAnticipo[]> {
    return this.http.get<ComprobanteAnticipo[]>(`${this.url}/comprobantes/pendientes`, { withCredentials: true });
  }

  aprobadosSinPedido(): Observable<ComprobanteAnticipo[]> {
    return this.http.get<ComprobanteAnticipo[]>(`${this.url}/comprobantes/aprobados-sin-pedido`, { withCredentials: true });
  }

  porCotizacion(id: number): Observable<ComprobanteAnticipo | null> {
    return this.http.get<ComprobanteAnticipo | null>(`${this.url}/comprobantes/cotizacion/${id}`, { withCredentials: true });
  }

  aprobar(id: number): Observable<ComprobanteAnticipo> {
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Verificando anticipo...');
    return this.http.post<ComprobanteAnticipo>(`${this.url}/comprobantes/${id}/aprobar`, {}, { withCredentials: true, context });
  }

  rechazar(id: number, motivo: string): Observable<ComprobanteAnticipo> {
    const context = new HttpContext().set(TRANSACTION_MESSAGE, 'Rechazando comprobante...');
    return this.http.post<ComprobanteAnticipo>(`${this.url}/comprobantes/${id}/rechazar`, { motivo }, { withCredentials: true, context });
  }
}
