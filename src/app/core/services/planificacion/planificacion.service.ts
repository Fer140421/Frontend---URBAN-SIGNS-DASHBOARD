import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment'
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
// ✅ NUEVA INTERFACE
export interface TrabajoDisponible {
  idCotizacionTrabajo: number;
  nombreTrabajo: string;
  descripcionTrabajo: string;
  cantidad: number;
  areaTotal: number;
  subtotal: number;
  yaProgramado: boolean;
}

// ✅ ACTUALIZAR CrearTrabajoRequest - Menos campos
export interface CrearTrabajoRequest {
  idPlanificacion: number;
  idPedido: number; // ✅ AHORA ES OBLIGATORIO
  areaTrabajo: string;
  trabajador: string;
  fechaProgramada: string;
  horaProgramada?: string;
  observaciones?: string;
  // ❌ ELIMINAR: cliente, descripcionTrabajo, direccion, cotizador
}

export interface PlanificacionSemanal {
  idPlanificacion: number;
  fechaInicio: string;
  fechaFin: string;
  observaciones: string;
  trabajos: TrabajoProgramado[];
  estadisticas: {
    total: number;
    pendientes: number;
    enProceso: number;
    completados: number;
    reprogramados: number;
  };
}

export interface TrabajoProgramado {
  idTrabajoProgramado: number;
  idPlanificacion: number;
  idPedido?: number;
  cliente: string;
  descripcionTrabajo: string;
  areaTrabajo: string;
  direccion: string;
  cotizador: string;
  trabajador: string;
  fechaProgramada: string;
  horaProgramada?: string;
  estado: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'REPROGRAMADO';
  cumplido: boolean;
  observaciones: string;
}

export interface ReprogramarRequest {
  nuevaFecha: string;
  motivo: string;
}

// ✅ NUEVA INTERFACE PARA PEDIDOS
export interface PedidoResumen {
  idPedido: number;
  cliente: string;
  fechaPedido: string;
  total: number;
  estadoPedido: string;
}

@Injectable({
  providedIn: 'root'
})
export class PlanificacionService {
  private apiUrl = `${environment.API_URL}/planificacion`;

  constructor(private http: HttpClient) { }

  crearPlanificacion(fechaInicio: string, usuarioId: number): Observable<PlanificacionSemanal> {
    const params = new HttpParams()
      .set('fechaInicio', fechaInicio)
      .set('usuarioId', usuarioId.toString());
    return this.http.post<PlanificacionSemanal>(`${this.apiUrl}/crear`, null, { params });
  }

  obtenerPlanificacionActual(): Observable<PlanificacionSemanal> {
    return this.http.get<PlanificacionSemanal>(`${this.apiUrl}/actual`);
  }

  obtenerPorFecha(fecha: string): Observable<PlanificacionSemanal> {
    const params = new HttpParams().set('fecha', fecha);
    return this.http.get<PlanificacionSemanal>(`${this.apiUrl}/por-fecha`, { params });
  }

  listarPlanificaciones(): Observable<PlanificacionSemanal[]> {
    return this.http.get<PlanificacionSemanal[]>(`${this.apiUrl}/listar`);
  }

  crearTrabajo(request: CrearTrabajoRequest): Observable<TrabajoProgramado> {
    return this.http.post<TrabajoProgramado>(`${this.apiUrl}/trabajos/crear`, request);
  }

  actualizarTrabajo(id: number, request: CrearTrabajoRequest): Observable<TrabajoProgramado> {
    return this.http.put<TrabajoProgramado>(`${this.apiUrl}/trabajos/${id}`, request);
  }

  eliminarTrabajo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/trabajos/${id}`);
  }

  marcarCompletado(id: number): Observable<TrabajoProgramado> {
    return this.http.put<TrabajoProgramado>(`${this.apiUrl}/trabajos/${id}/completar`, {});
  }

  reprogramarTrabajo(id: number, request: ReprogramarRequest, usuarioId: number): Observable<TrabajoProgramado> {
    const params = new HttpParams().set('usuarioId', usuarioId.toString());
    return this.http.put<TrabajoProgramado>(`${this.apiUrl}/trabajos/${id}/reprogramar`, request, { params });
  }

  obtenerTrabajosSemana(idPlanificacion: number): Observable<TrabajoProgramado[]> {
    return this.http.get<TrabajoProgramado[]>(`${this.apiUrl}/trabajos/semana/${idPlanificacion}`);
  }

  obtenerTrabajosVencidos(): Observable<TrabajoProgramado[]> {
    return this.http.get<TrabajoProgramado[]>(`${this.apiUrl}/trabajos/vencidos`);
  }

}
