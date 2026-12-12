import { Component, inject, ViewChild } from '@angular/core';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../../../../../core/models/category/category.model';
import { CategoryService } from '../../../../../core/services/category/category.service';
import { CommonModule } from '@angular/common';
import { PedidosService } from '../../../../../core/services/pedidos/pedidos.service';
import { VerDetallesComponent, type ModoModalPedido } from "../ver-detalles/ver-detalles.component";
import { CompletarPedidoComponent } from "../completar-pedido/completar-pedido.component";
import { LoadingComponent } from '../../../../../shared/loading/loading/loading.component';
import { ViewToggleComponent } from '../../../../../shared/components/view-toggle/view-toggle.component';
import { ResponsiveDataViewComponent } from '../../../../../shared/components/responsive-data-view/responsive-data-view.component';
import { DataCardDirective, DataHeaderDirective, DataRowDirective } from '../../../../../shared/components/responsive-data-view/data-view-template.directive';
import { ActionIconButtonComponent } from '../../../../../shared/components/action-icon-button/action-icon-button.component';
import { finalize } from 'rxjs';
import { FormatoEstadoPipe, formatearEstado, obtenerClaseEstadoPedido, obtenerClaseEstadoPago } from '../../../../../shared/pipes/formato-estado.pipe';
import { LoginService } from '../../../../../core/services/login/login.service';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

(pdfMake as any).vfs = (pdfFonts as any).vfs;

import { abrirWhatsApp, mensajePedidoListo } from '../../../../../shared/utils/whatsapp';
@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, VerDetallesComponent, CompletarPedidoComponent,
    LoadingComponent, ViewToggleComponent, ResponsiveDataViewComponent, DataHeaderDirective, DataRowDirective,
    DataCardDirective, ActionIconButtonComponent, FormatoEstadoPipe],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css'
})
export class PedidosComponent {
  viewMode: 'list' | 'cards' = 'list';
  @ViewChild(CompletarPedidoComponent) modalCompletarPedido!: CompletarPedidoComponent;

  formatearEstado = formatearEstado;
  obtenerClaseEstadoPedido = obtenerClaseEstadoPedido;
  obtenerClaseEstadoPago = obtenerClaseEstadoPago;

  notificationService = inject(NotificationService)
  private loginService = inject(LoginService);
  private pedidoService = inject(PedidosService);
  fb = inject(FormBuilder);

  listPedidos: any[] = [];

  avisarPorWhatsApp(pedido: any): void {
    abrirWhatsApp(pedido?.telefonoCliente, mensajePedidoListo(pedido?.nombreCliente, pedido?.idPedido, pedido?.saldoPendiente));
  }

  nombreYaExiste: boolean = false;
  pedido?: any;
  Math = Math;
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  cargando = false;
  cargandoAccion = false;
  isProcessing = false;

  isModalOpen = false;
  isEditing = false;
  searchTerm = '';
  statusFilter: 'true' | 'false' | 'todos' = 'true';
  itemsPerPage = 5;
  categoryForm!: FormGroup;
  selectedCategoryId: number | null = null;
  isConfirmModalOpen = false;
  confirmMessage = '';
  confirmAction: (() => void) | null = null;
  confirmTitle: string = '';
  filterStatus: boolean = true;
  currentPage = 1;
  pageSize = 5;
  totalItems = 0;
  totalPages = 0;
  mostrarModalVisualizacion = false;
  mostrarModalCompletar = false;
  modoModalPedido: ModoModalPedido = 'ver';

  cotizacionSeleccionada: any;
  pedidoSeleccionado: any;


  constructor(private categoryService: CategoryService) { }

  puedeEditarPedido(): boolean {
    return this.loginService.hasRole('OFICINA') || this.loginService.hasPermission('PEDIDO_EDITAR');
  }

  puedeRegistrarEntrega(): boolean {
    return this.loginService.hasAnyRole(['OFICINA', 'TALLER']) || this.loginService.hasPermission('PEDIDO_EDITAR');
  }

  ngOnInit(): void {
    this.initForm();
    this.categoryForm.controls['nombre'].valueChanges.subscribe(() => {
      this.nombreYaExiste = false;
    });
    this.loadPedidos();
  }

  initForm(): void {
    this.categoryForm = this.fb.group({
      nombre: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-zÁÉÍÓÚÑáéíóúñ\s]*$/)
      ]],
      descripcion: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-zÁÉÍÓÚÑáéíóúñ\s]*$/)
      ]]
    });
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  openConfirmModal(title: string, message: string, action: () => void): void {
    this.confirmTitle = title;
    this.confirmMessage = message;
    this.confirmAction = action;
    this.isConfirmModalOpen = true;
  }

  confirm(): void {
    if (this.confirmAction) {
      this.confirmAction();
    }
    this.closeConfirmModal();
  }

  closeConfirmModal(): void {
    this.isConfirmModalOpen = false;
    this.confirmMessage = '';
    this.confirmTitle = '';
    this.confirmAction = null;
  }

  get paginatedCategories(): Category[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredCategories.slice(startIndex, startIndex + this.itemsPerPage);
  }


  loadPedidos(page: number = 1) {
    this.cargando = true;
    this.pedidoService.listarPedidos(page - 1, this.pageSize).subscribe(data => {
      this.listPedidos = data.content;
      this.totalItems = data.totalElements;
      this.totalPages = data.totalPages;
      this.currentPage = data.number + 1;
      this.cargando = false;
    });
  }

  previousPage() {
    if (this.currentPage > 1) this.loadPedidos(this.currentPage - 1);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.loadPedidos(this.currentPage + 1);
  }

  goToPage(page: number) {
    this.loadPedidos(page);
  }

  getPages() {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1);
  }


  cerrarModalVisualizacion(): void {
    this.mostrarModalVisualizacion = false;
    this.pedidoSeleccionado = null;
  }


  cerrarModalCompletar(): void {
    this.mostrarModalCompletar = false;
    this.pedidoSeleccionado = null;
  }


  visualizarModal(pedido: any, modo: ModoModalPedido = 'ver'): void {
    this.cargandoAccion = true;
    this.pedidoService.obtenerDetallesPedido(pedido.idPedido).subscribe({
      next: (detalle) => {
        this.pedidoSeleccionado = { ...detalle, nombreCliente: pedido.nombreCliente, codCotizacion: pedido.codCotizacion };
        this.modoModalPedido = modo;
        this.mostrarModalVisualizacion = true;
        this.cargandoAccion = false;
      },
      error: (err) => {
        this.cargandoAccion = false;
        console.error('Error al cargar detalle:', err);
        this.notificationService.error('No se pudo cargar el detalle del pedido');
      }
    });
  }

  generarNotaVenta(pedidoResumen: any): void {
    this.cargandoAccion = true;
    this.pedidoService.obtenerDetallesPedido(pedidoResumen.idPedido).pipe(
      finalize(() => this.cargandoAccion = false)
    ).subscribe({
      next: detalle => {
        const pagos = (detalle.pagos || []).map((pago: any) => [
          pago.fechaPago || '—', pago.metodoPago || '—', `${Number(pago.monto || 0).toFixed(2)} Bs`,
          [pago.registradoPor ? `Registrado por: ${pago.registradoPor}` : '', pago.observacion || ''].filter(Boolean).join(' · ')
        ]);
        const trabajos = (detalle.cotizacion?.trabajos || []).map((trabajo: any) => [
          trabajo.nombre || `Trabajo #${trabajo.idCotizacionTrabajo}`,
          `${Number(trabajo.subtotal || 0).toFixed(2)} Bs`,
          (trabajo.etapas || []).join(', ') || '—'
        ]);
        const cuotas = (detalle.cuotas || []).map((cuota: any) => [
          `Cuota ${cuota.numeroCuota}`, cuota.fechaVencimiento || '—',
          `${Number(cuota.montoPagado || 0).toFixed(2)} / ${Number(cuota.monto || 0).toFixed(2)} Bs`,
          `${Number(cuota.saldoCuota || 0).toFixed(2)} Bs`
        ]);
        const doc: any = {
          pageSize: 'A4', pageMargins: [40, 48, 40, 54],
          content: [
            { text: 'URBAN SIGNS', style: 'brand' },
            { text: 'NOTA DE VENTA', style: 'title' },
            { text: 'Comprobante interno del pedido', style: 'subtitle' },
            { canvas: [{ type: 'line', x1: 0, y1: 4, x2: 515, y2: 4, lineWidth: 1, lineColor: '#d1d5db' }], margin: [0, 8, 0, 14] },
            { columns: [
              { text: [{ text: 'Pedido: ', bold: true }, `#${detalle.idPedido}`] },
              { text: [{ text: 'Fecha: ', bold: true }, detalle.fechaPedido || '—'], alignment: 'right' }
            ] },
            { text: [{ text: 'Cliente: ', bold: true }, pedidoResumen.nombreCliente || '—'], margin: [0, 8, 0, 2] },
            { text: [{ text: 'Cotización: ', bold: true }, detalle.cotizacion?.codCotizacion || '—'] },
            { text: [{ text: 'Estado del pedido: ', bold: true }, detalle.estadoPedido || '—'] },
            { text: [{ text: 'Dirección de entrega: ', bold: true }, detalle.direccionDestino || 'Pendiente de registrar'], margin: [0, 2, 0, 2] },
            ...(detalle.latitudDestino != null && detalle.longitudDestino != null
              ? [{ text: `Ubicación en mapa: ${detalle.latitudDestino}, ${detalle.longitudDestino}`, fontSize: 9, color: '#4b5563', margin: [0, 0, 0, 10] }]
              : [{ text: 'Ubicación en mapa: Pendiente de registrar', fontSize: 9, color: '#9ca3af', margin: [0, 0, 0, 10] }]),
            { text: 'TRABAJOS DEL PEDIDO', style: 'section' },
            { table: { headerRows: 1, widths: ['*', 95, 135], body: [[{ text: 'Trabajo', bold: true }, { text: 'Subtotal', bold: true }, { text: 'Etapas', bold: true }], ...(trabajos.length ? trabajos : [['Sin detalle', '—', '—']])] }, layout: 'lightHorizontalLines', fontSize: 9 },
            { text: 'RESUMEN DE PAGO', style: 'section' },
            { columns: [
              { text: `Total: ${Number(detalle.totalPedido || 0).toFixed(2)} Bs`, bold: true },
              { text: `Pagado: ${Number(detalle.anticipo || 0).toFixed(2)} Bs`, alignment: 'center' },
              { text: `Saldo: ${Number(detalle.saldoPendiente || 0).toFixed(2)} Bs`, alignment: 'right', bold: true }
            ] },
            { text: `Modalidad: ${detalle.modalidadPago || 'CONTADO'}${detalle.numeroCuotas ? ` · ${detalle.numeroCuotas} cuotas` : ''}`, margin: [0, 6, 0, 4] },
            ...(detalle.acuerdoPago ? [{ text: `Acuerdo: ${detalle.acuerdoPago}`, fontSize: 9, margin: [0, 0, 0, 6] }] : []),
            ...(detalle.fechaEntregaReal ? [{ text: `Entrega registrada: ${new Date(detalle.fechaEntregaReal).toLocaleString('es-BO')}`, margin: [0, 4, 0, 2] }] : []),
            ...(detalle.recibidoPor ? [{ text: `Recibió: ${detalle.recibidoPor}`, margin: [0, 0, 0, 2] }] : []),
            ...(detalle.observacionEntrega ? [{ text: `Observación de entrega: ${detalle.observacionEntrega}`, fontSize: 9, margin: [0, 0, 0, 4] }] : []),
            ...(cuotas.length ? [
              { text: 'CALENDARIO DE CUOTAS', style: 'section' },
              { table: { headerRows: 1, widths: [90, 95, '*', 85], body: [[{ text: 'Cuota', bold: true }, { text: 'Vencimiento', bold: true }, { text: 'Pagado / total', bold: true }, { text: 'Pendiente', bold: true }], ...cuotas] }, layout: 'lightHorizontalLines', fontSize: 8 }
            ] : []),
            { table: { headerRows: 1, widths: [75, 95, 90, '*'], body: [[{ text: 'Fecha', bold: true }, { text: 'Método', bold: true }, { text: 'Monto', bold: true }, { text: 'Observación', bold: true }], ...(pagos.length ? pagos : [['—', 'Sin pagos registrados', '—', '—']])] }, layout: 'lightHorizontalLines', fontSize: 8 },
            { text: 'Documento interno del sistema. No constituye factura fiscal.', style: 'notice', margin: [0, 22, 0, 0] }
          ],
          styles: {
            brand: { fontSize: 11, bold: true, color: '#b45309', characterSpacing: 1 },
            title: { fontSize: 22, bold: true, margin: [0, 4, 0, 0] },
            subtitle: { fontSize: 10, color: '#6b7280' },
            section: { fontSize: 11, bold: true, margin: [0, 16, 0, 7], color: '#111827' },
            notice: { fontSize: 8, color: '#6b7280', alignment: 'center', italics: true }
          }, defaultStyle: { font: 'Roboto', fontSize: 10 },
          footer: (page: number, pages: number) => ({ text: `Urban Signs · Pedido PED-${detalle.idPedido} · Página ${page} de ${pages}`, alignment: 'center', fontSize: 8, color: '#9ca3af', margin: [0, 18, 0, 0] })
        };
        pdfMake.createPdf(doc).download(`nota-venta-pedido-${detalle.idPedido}.pdf`);
      },
      error: err => {
        console.error('Error al preparar nota de venta:', err);
        this.notificationService.error('No se pudo generar el PDF del pedido.');
      }
    });
  }


  completarPedido(pedido: any): void {
    this.cargandoAccion = true;
    this.pedidoService.obtenerDetallesPedido(pedido.idPedido).subscribe({
      next: (detalle) => {
        this.pedidoSeleccionado = detalle;
        this.mostrarModalCompletar = true;
        this.cargandoAccion = false;
      },
      error: (err) => {
        this.cargandoAccion = false;
        console.error('Error al cargar detalle:', err);
        this.notificationService.error('No se pudo cargar el detalle del pedido');
      }
    });
  }

  completarPedidoDesdeDetalle(pedido: any): void {
    this.mostrarModalVisualizacion = false;
    this.pedidoSeleccionado = pedido;
    this.mostrarModalCompletar = true;
  }

  volverADestinoDesdeEntrega(): void {
    this.mostrarModalCompletar = false;
    if (this.pedidoSeleccionado) this.visualizarModal(this.pedidoSeleccionado, 'ubicacion');
  }

  manejarCompletacionPedido(datos: {
    pedidoId: number;
    pagoFinal?: any;
    fotoArchivo?: File;
    observacionEntrega?: string;
    recibidoPor?: string;
    idEmpleado?: number;
  }): void {
    if (this.isProcessing) return;

    this.isProcessing = true;

    if (datos.fotoArchivo) {
      const formData = new FormData();
      formData.append('foto', datos.fotoArchivo);
      if (datos.idEmpleado) {
        formData.append('idEmpleado', datos.idEmpleado.toString());
      }
      if (datos.observacionEntrega) {
        formData.append('observacion', datos.observacionEntrega);
      }
      if (datos.recibidoPor) {
        formData.append('recibidoPor', datos.recibidoPor);
      }
      if (datos.pagoFinal) {
        formData.append('monto', datos.pagoFinal.monto.toString());
        formData.append('metodoPago', datos.pagoFinal.metodoPago);
      }

      this.pedidoService.registrarEntregaConFoto(datos.pedidoId, formData).pipe(
        finalize(() => this.isProcessing = false)
      ).subscribe({
        next: (response) => {
          if (this.modalCompletarPedido) {
            this.modalCompletarPedido.completacionExitosa();
          }
          this.notificationService.success('¡Entrega física con evidencia registrada exitosamente!');
          this.loadPedidos(this.currentPage);
        },
        error: (error) => {
          console.error('Error al registrar entrega con foto:', error);
          const mensajeError = error.error?.message || 'Error al registrar la entrega del pedido.';
          if (this.modalCompletarPedido) {
            this.modalCompletarPedido.completacionFallida(mensajeError);
          }
          this.notificationService.error(mensajeError);
        }
      });
    } else {
      const payload: any = {};
      if (datos.pagoFinal) {
        payload.pagoFinal = {
          monto: datos.pagoFinal.monto,
          metodoPago: datos.pagoFinal.metodoPago,
          observacion: datos.pagoFinal.observacion
        };
      }
      if (datos.observacionEntrega) {
        payload.observacionEntrega = datos.observacionEntrega;
      }
      if (datos.recibidoPor) {
        payload.recibidoPor = datos.recibidoPor;
      }
      if (datos.idEmpleado) {
        payload.idEmpleado = datos.idEmpleado;
      }

      this.pedidoService.completarPedido(datos.pedidoId, payload).pipe(
        finalize(() => this.isProcessing = false)
      ).subscribe({
        next: (response) => {
          if (this.modalCompletarPedido) {
            this.modalCompletarPedido.completacionExitosa();
          }
          this.notificationService.success('¡Pedido completado exitosamente!');
          this.loadPedidos(this.currentPage);
        },
        error: (error) => {
          console.error('Error al completar pedido:', error);
          const mensajeError = error.error?.message || 'Error al completar el pedido. Por favor intente nuevamente.';
          if (this.modalCompletarPedido) {
            this.modalCompletarPedido.completacionFallida(mensajeError);
          }
          this.notificationService.error(mensajeError);
        }
      });
    }
  }

}

