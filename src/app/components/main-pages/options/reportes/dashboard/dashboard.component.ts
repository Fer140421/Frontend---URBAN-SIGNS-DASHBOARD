import { FormatoEstadoPipe } from '../../../../../shared/pipes/formato-estado.pipe';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject, OnInit } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import {
  ClienteTopReporte,
  DashboardMetricas,
  DashboardService,
  EstadoPedidos,
  MetricasProduccion,
  OrigenOperaciones,
  PeriodoDashboard,
  TrabajoProgramadoReporte
} from '../../../../../core/services/dashboard/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormatoEstadoPipe, CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  currentDate: Date = new Date();
  tipoPeriodo = 'mes';
  fechaInicio = this.fechaLocal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  fechaFin = this.fechaLocal(new Date());
  periodoAplicado: PeriodoDashboard = { inicio: this.fechaInicio, fin: this.fechaFin };
  errorPeriodo = '';

  metricas: DashboardMetricas = {
    totalPedidos: 0,
    valorPedidos: 0,
    cobrosRegistrados: 0,
    clientesConPedidos: 0,
    trabajosVencidos: 0
  };

  estadoPedidos: EstadoPedidos = {
    pendientes: 0,
    enProceso: 0,
    enTaller: 0,
    finalizados: 0,
    entregados: 0,
    cancelados: 0
  };

  trabajosProximos: TrabajoProgramadoReporte[] = [];
  topClients: ClienteTopReporte[] = [];
  metricasProduccion: MetricasProduccion = {
    ordenesImpresion: 0,
    trabajosProgramados: 0,
    herramientasEnUso: 0,
    herramientasMantenimiento: 0
  };
  origenOperaciones: OrigenOperaciones = {
    solicitudesPortal: 0,
    solicitudesOficina: 0,
    cotizacionesPortal: 0,
    cotizacionesOficina: 0,
    pedidosPortal: 0,
    pedidosOficina: 0
  };

  loading = {
    metricas: true,
    estadoPedidos: true,
    trabajos: true,
    clientes: true,
    produccion: true,
    origen: true
  };

  errores: Record<keyof DashboardComponent['loading'], string> = {
    metricas: '',
    estadoPedidos: '',
    trabajos: '',
    clientes: '',
    produccion: '',
    origen: ''
  };

  private readonly dashboardService = inject(DashboardService);

  get actualizando(): boolean {
    return Object.values(this.loading).some(Boolean);
  }

  ngOnInit(): void {
    this.cargarTodosLosDatos();
  }

  cargarTodosLosDatos(): void {
    this.cargarReportesDelPeriodo();
    this.cargarTrabajosProximos();
    this.cargarMetricasProduccion();
  }

  seleccionarPeriodo(): void {
    const hoy = new Date();
    let inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    if (this.tipoPeriodo === 'semana') {
      const dia = (inicio.getDay() + 6) % 7;
      inicio.setDate(inicio.getDate() - dia);
    } else if (this.tipoPeriodo === 'mes') {
      inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    } else if (this.tipoPeriodo === 'ultimos30') {
      inicio.setDate(inicio.getDate() - 29);
    } else if (this.tipoPeriodo === 'personalizado') {
      return;
    }

    this.fechaInicio = this.fechaLocal(inicio);
    this.fechaFin = this.fechaLocal(fin);
    this.aplicarPeriodoPersonalizado();
  }

  aplicarPeriodoPersonalizado(): void {
    if (!this.fechaInicio || !this.fechaFin || this.fechaInicio > this.fechaFin) {
      this.errorPeriodo = 'Selecciona un rango válido: la fecha inicial debe ser anterior o igual a la fecha final.';
      return;
    }
    this.errorPeriodo = '';
    this.periodoAplicado = { inicio: this.fechaInicio, fin: this.fechaFin };
    this.cargarReportesDelPeriodo();
  }

  private cargarReportesDelPeriodo(): void {
    this.cargarMetricasPrincipales();
    this.cargarEstadoPedidos();
    this.cargarTopClientes();
    this.cargarOrigenOperaciones();
  }

  private fechaLocal(fecha: Date): string {
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${año}-${mes}-${dia}`;
  }

  private cargar<T>(seccion: keyof DashboardComponent['loading'], request: Observable<T>, aplicar: (data: T) => void): void {
    this.loading[seccion] = true;
    this.errores[seccion] = '';
    request.pipe(finalize(() => this.loading[seccion] = false)).subscribe({
      next: aplicar,
      error: () => this.errores[seccion] = 'No se pudo cargar esta información. Intenta actualizar el reporte.'
    });
  }

  cargarMetricasPrincipales(): void {
    this.cargar('metricas', this.dashboardService.getMetricasPrincipales(this.periodoAplicado), data => this.metricas = data);
  }

  cargarEstadoPedidos(): void {
    this.cargar('estadoPedidos', this.dashboardService.getEstadoPedidos(this.periodoAplicado), data => this.estadoPedidos = data);
  }

  cargarTrabajosProximos(): void {
    this.cargar('trabajos', this.dashboardService.getTrabajosProgramadosProximos(), data => this.trabajosProximos = data);
  }

  cargarTopClientes(): void {
    this.cargar('clientes', this.dashboardService.getTopClientes(this.periodoAplicado), data => this.topClients = data);
  }

  cargarOrigenOperaciones(): void {
    this.cargar('origen', this.dashboardService.getOrigenOperaciones(this.periodoAplicado), data => this.origenOperaciones = data);
  }

  cargarMetricasProduccion(): void {
    this.cargar('produccion', this.dashboardService.getMetricasProduccion(), data => this.metricasProduccion = data);
  }

  recargarDashboard(): void {
    this.cargarTodosLosDatos();
  }
}
