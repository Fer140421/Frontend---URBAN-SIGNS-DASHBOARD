import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Alerta, Cotizacion, PruebaService, Resumen } from '../../../../../core/services/prueba/prueba.service';
import { CommonEngine } from '@angular/ssr';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ResponsiveDataViewComponent } from '../../../../../shared/components/responsive-data-view/responsive-data-view.component';
import { DataCardDirective, DataHeaderDirective, DataRowDirective } from '../../../../../shared/components/responsive-data-view/data-view-template.directive';
import { ViewToggleComponent } from '../../../../../shared/components/view-toggle/view-toggle.component';
import { Chart, ChartConfiguration, ChartData, ChartType, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-orden-trabajo',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ResponsiveDataViewComponent,
    DataHeaderDirective, DataRowDirective, DataCardDirective, ViewToggleComponent],
  templateUrl: './orden-trabajo.component.html',
  styleUrl: './orden-trabajo.component.css'
})
export class OrdenTrabajoComponent {
  viewMode: 'list' | 'cards' = 'list';
  @ViewChild('chartEstados') chartEstadosRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('chartMontos') chartMontosRef!: ElementRef<HTMLCanvasElement>;

  cotizaciones: Cotizacion[] = [];
  resumen: Resumen | null = null;
  alertas: Alerta[] = [];
  fechaActual: string = new Date().toLocaleDateString('es-ES');

  private chartEstados: Chart | null = null;
  private chartMontos: Chart | null = null;

  constructor(private cotizacionesService: PruebaService) { }

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.crearGraficos();
    }, 100);
  }

  cargarDatos(): void {
    this.cotizacionesService.getCotizaciones().subscribe(data => {
      this.cotizaciones = data;
    });

    this.cotizacionesService.getResumen().subscribe(data => {
      this.resumen = data;
    });

    this.cotizacionesService.getAlertas().subscribe(data => {
      this.alertas = data;
    });
  }

  crearGraficos(): void {
    this.crearGraficoEstados();
    this.crearGraficoMontos();
  }

  crearGraficoEstados(): void {
    if (this.chartEstadosRef && this.chartEstadosRef.nativeElement) {
      const ctx = this.chartEstadosRef.nativeElement.getContext('2d');
      if (ctx) {
        const estadisticas = this.cotizacionesService.getEstadisticasEstados();

        this.chartEstados = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: estadisticas.labels,
            datasets: [{
              data: estadisticas.data,
              backgroundColor: estadisticas.colors,
              borderWidth: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  padding: 15,
                  font: { size: 12 }
                }
              }
            }
          }
        });
      }
    }
  }

  crearGraficoMontos(): void {
    if (this.chartMontosRef && this.chartMontosRef.nativeElement) {
      const ctx = this.chartMontosRef.nativeElement.getContext('2d');
      if (ctx) {
        const estadisticas = this.cotizacionesService.getEstadisticasMontos();

        this.chartMontos = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: estadisticas.labels,
            datasets: [{
              label: 'Monto ($)',
              data: estadisticas.data,
              backgroundColor: '#3B82F6',
              borderRadius: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function (value) {
                    return 'Bs ' + value.toLocaleString('es-BO');
                  }
                }
              }
            }
          }
        });
      }
    }
  }

  getEstadoClass(estado: string): string {
    const classes = {
      'pendiente': 'bg-amber-100 text-amber-800',
      'aprobada': 'bg-green-100 text-green-800',
      'rechazada': 'bg-red-100 text-red-800'
    };
    return classes[estado as keyof typeof classes] || '';
  }

  getEstadoLabel(estado: string): string {
    const labels = {
      'pendiente': 'Pendiente',
      'aprobada': 'Aprobada',
      'rechazada': 'Rechazada'
    };
    return labels[estado as keyof typeof labels] || estado;
  }

  getAlertaClass(tipo: string): string {
    const classes = {
      'urgente': 'bg-red-50 border-red-200 text-red-800',
      'advertencia': 'bg-amber-50 border-amber-200 text-amber-800',
      'info': 'bg-blue-50 border-blue-200 text-blue-800'
    };
    return classes[tipo as keyof typeof classes] || '';
  }

  formatearMonto(monto: number): string {
    return 'Bs ' + monto.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES');
  }

  ngOnDestroy(): void {
    if (this.chartEstados) {
      this.chartEstados.destroy();
    }
    if (this.chartMontos) {
      this.chartMontos.destroy();
    }
  }
}
