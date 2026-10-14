import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface PeriodoDashboard {
  inicio: string;
  fin: string;
}

export interface OrigenOperaciones {
  solicitudesPortal: number;
  solicitudesOficina: number;
  cotizacionesPortal: number;
  cotizacionesOficina: number;
  pedidosPortal: number;
  pedidosOficina: number;
}

export interface DashboardMetricas {
  totalPedidos: number;
  valorPedidos: number;
  cobrosRegistrados: number;
  clientesConPedidos: number;
  trabajosVencidos: number;
}

export interface EstadoPedidos {
  pendientes: number;
  enProceso: number;
  enTaller: number;
  finalizados: number;
  entregados: number;
  cancelados: number;
}

export interface TrabajoProgramadoReporte {
  cliente: string;
  descripcion: string;
  areaTrabajo: string | null;
  trabajador: string | null;
  fechaProgramada: string;
  horaProgramada: string | null;
  estado: string;
}

export interface ClienteTopReporte {
  nombre: string;
  tipo: string;
  valorPedidos: number;
  totalPedidos: number;
}

export interface MetricasProduccion {
  ordenesImpresion: number;
  trabajosProgramados: number;
  herramientasEnUso: number;
  herramientasMantenimiento: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = `${environment.API_URL}/dashboard`;
  private http = inject(HttpClient);

  getMetricasPrincipales(periodo: PeriodoDashboard): Observable<DashboardMetricas> {
    return this.http.get<DashboardMetricas>(`${this.apiUrl}/metricas-principales`, { params: this.periodoParams(periodo) });
  }

  getEstadoPedidos(periodo: PeriodoDashboard): Observable<EstadoPedidos> {
    return this.http.get<EstadoPedidos>(`${this.apiUrl}/estado-pedidos`, { params: this.periodoParams(periodo) });
  }

  getTrabajosProgramadosProximos(): Observable<TrabajoProgramadoReporte[]> {
    return this.http.get<TrabajoProgramadoReporte[]>(`${this.apiUrl}/trabajos-programados-proximos`);
  }

  getTopClientes(periodo: PeriodoDashboard): Observable<ClienteTopReporte[]> {
    return this.http.get<ClienteTopReporte[]>(`${this.apiUrl}/top-clientes`, { params: this.periodoParams(periodo) });
  }

  getOrigenOperaciones(periodo: PeriodoDashboard): Observable<OrigenOperaciones> {
    return this.http.get<OrigenOperaciones>(`${this.apiUrl}/origen-operaciones`, { params: this.periodoParams(periodo) });
  }

  getMetricasProduccion(): Observable<MetricasProduccion> {
    return this.http.get<MetricasProduccion>(`${this.apiUrl}/metricas-produccion`);
  }

  private periodoParams(periodo: PeriodoDashboard): HttpParams {
    return new HttpParams().set('inicio', periodo.inicio).set('fin', periodo.fin);
  }

}
