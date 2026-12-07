import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { OrdenImpresionService } from '../../../../../core/services/orden-impresion/orden-impresion.service';
import { RouterLink } from '@angular/router';
import { HasPermissionDirective } from '../../../../../shared/directives/has-permission.directive';
import { DataCardDirective, DataHeaderDirective, DataRowDirective } from '../../../../../shared/components/responsive-data-view/data-view-template.directive';
import { ResponsiveDataViewComponent } from '../../../../../shared/components/responsive-data-view/responsive-data-view.component';
import { ViewToggleComponent } from '../../../../../shared/components/view-toggle/view-toggle.component';
import { FormatoEstadoPipe } from '../../../../../shared/pipes/formato-estado.pipe';
import { ModificarOrdenImpresionComponent } from './modificar-orden-impresion/modificar-orden-impresion.component';

@Component({
  selector: 'app-emision-orden-impresion',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ViewToggleComponent,
    ResponsiveDataViewComponent,
    DataHeaderDirective,
    DataRowDirective,
    DataCardDirective,
    RouterLink, HasPermissionDirective,
    FormatoEstadoPipe,
    ModificarOrdenImpresionComponent
  ],
  templateUrl: './emision-orden-impresion.component.html',
  styleUrl: './emision-orden-impresion.component.css'
})
export class EmisionOrdenImpresionComponent {
  private readonly notificationService = inject(NotificationService);
  private readonly ordenImpresionService = inject(OrdenImpresionService);

  viewMode: 'list' | 'cards' = 'cards';
  ordenes: any[] = [];
  cargando = true;
  searchTerm = '';
  filtroDiseno: 'PENDIENTES' | 'COMPLETADAS' = 'PENDIENTES';
  currentPage = 1;
  readonly pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  mostrarModalModificar = false;
  ordenSeleccionada: any = null;
  readonly Math = Math;

  elegirPedido = false;
  cargandoPedidos = false;
  errorPedidos = false;
  pedidos: {idPedido: number; idCotizacion: number; codCotizacion: string}[] = [];

  abrirRegistro(): void {
    this.elegirPedido = true;
    this.errorPedidos = false;
    this.cargandoPedidos = true;
    this.ordenImpresionService.pedidosSinOrden().pipe(finalize(() => this.cargandoPedidos = false)).subscribe({
      next: pedidos => this.pedidos = pedidos,
      error: () => this.errorPedidos = true
    });
  }

  get ordenesFiltradas(): any[] {
    const termino = this.searchTerm.trim().toLowerCase();
    return this.ordenes.filter(orden =>
      Boolean(orden.disenoCompletado) === (this.filtroDiseno === 'COMPLETADAS') &&
      (!termino || [orden.nroOrden, orden.usuario?.userAcces, orden.pedido?.idPedido]
        .some(valor => String(valor ?? '').toLowerCase().includes(termino)))
    );
  }

  ngOnInit(): void {
    this.loadOrdenes();
  }

  loadOrdenes(page = this.currentPage): void {
    this.cargando = true;
    this.ordenImpresionService.getOrdenesPaginadas(page - 1, this.pageSize, this.filtroDiseno === 'COMPLETADAS')
      .pipe(finalize(() => this.cargando = false))
      .subscribe({
        next: data => {
          this.ordenes = data.content ?? [];
          this.totalItems = data.totalElements ?? 0;
          this.totalPages = data.totalPages ?? 0;
          this.currentPage = (data.number ?? page - 1) + 1;
        },
        error: error => {
          this.ordenes = [];
          this.totalItems = 0;
          this.totalPages = 0;
          this.notificationService.error('No se pudieron cargar las órdenes de impresión. Revisa tu acceso o inténtalo nuevamente.');
          console.error('Error al cargar órdenes de impresión:', error);
        }
      });
  }

  onSearchTermChange(): void {
    if (!this.searchTerm.trim()) {
      this.currentPage = 1;
      this.loadOrdenes(1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) this.loadOrdenes(this.currentPage - 1);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.loadOrdenes(this.currentPage + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) this.loadOrdenes(page);
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  abrirModalModificar(orden: any): void {
    this.ordenSeleccionada = orden;
    this.mostrarModalModificar = true;
  }

  cerrarModalModificar(): void {
    this.mostrarModalModificar = false;
    this.ordenSeleccionada = null;
  }

  onOrdenModificada(): void {
    this.notificationService.show('Orden de impresión actualizada.');
    this.loadOrdenes();
  }
}
