import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../../../../core/services/employee/employee.service';
import { Empleado } from '../../../../../core/models/employee/ListEmpleadosActivos.model';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { ConfirmModalService } from '../../../../../core/services/confirm-modal/confirm-modal.service';
import { FormatoEstadoPipe, formatearEstado, obtenerClaseEstadoPedido, obtenerClaseEstadoPago } from '../../../../../shared/pipes/formato-estado.pipe';

interface PagoRegistro {
  monto: number;
  metodoPago: string;
  observacion: string;
}

@Component({
  selector: 'app-completar-pedido',
  standalone: true,
  imports: [CommonModule, FormsModule, FormatoEstadoPipe],
  templateUrl: './completar-pedido.component.html',
  styleUrl: './completar-pedido.component.css'
})
export class CompletarPedidoComponent {
  private employeeService = inject(EmployeeService);
  private notificationService = inject(NotificationService);
  private confirmService = inject(ConfirmModalService);

  formatearEstado = formatearEstado;
  obtenerClaseEstadoPedido = obtenerClaseEstadoPedido;
  obtenerClaseEstadoPago = obtenerClaseEstadoPago;

  @Input() mostrar: boolean = false;
  @Input() pedido: any | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() completarPedido = new EventEmitter<{
    pedidoId: number;
    pagoFinal?: PagoRegistro;
    fotoArchivo?: File;
    observacionEntrega?: string;
    recibidoPor?: string;
    idEmpleado?: number;
  }>();

  // Datos para completar pedido
  pagoFinal: PagoRegistro = {
    monto: 0,
    metodoPago: 'EFECTIVO',
    observacion: ''
  };

  // Evidencia Fotográfica y Entrega
  fotoArchivo: File | null = null;
  fotoPreview: string | null = null;
  observacionEntrega: string = '';
  recibidoPor: string = '';
  idEmpleadoEntrega: number | null = null;
  empleadosActivos: Empleado[] = [];

  confirmarCompletacion: boolean = false;
  procesando: boolean = false;
  montoTocado = false;
  intentoEnviar = false;
  @Output() volverADestino = new EventEmitter<void>();

  ngOnInit(): void {
    this.employeeService.obtenerEmpleadosActivos().subscribe({
      next: (emps) => this.empleadosActivos = emps,
      error: (err) => console.error('Error al cargar empleados activos:', err)
    });
  }

  onFotoSeleccionada(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.fotoArchivo = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.fotoPreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  eliminarFoto(): void {
    this.fotoArchivo = null;
    this.fotoPreview = null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pedido'] && this.pedido) {
      this.resetearFormulario();
    }
  }

  /**
   * Resetea el formulario al estado inicial
   */
  resetearFormulario(): void {
    this.pagoFinal = {
      monto: this.pedido?.modalidadPago === 'CUOTAS' || this.pedido?.modalidadPago === 'CREDITO'
        ? 0 : (this.pedido?.saldoPendiente || 0),
      metodoPago: 'EFECTIVO',
      observacion: ''
    };
    this.confirmarCompletacion = false;
    this.procesando = false;
    this.montoTocado = false;
    this.intentoEnviar = false;
    this.fotoArchivo = null;
    this.fotoPreview = null;
    this.observacionEntrega = '';
    this.recibidoPor = '';
    this.idEmpleadoEntrega = null;
  }

  /**
   * Valida que se pueda completar el pedido
   */
  puedeCompletar(): boolean {
    return !this.motivoNoCompletar();
  }

  /** Mensaje del monto a cobrar, con las mismas reglas que valida el backend. */
  errorMontoPago(): string {
    const saldo = Number(this.pedido?.saldoPendiente) || 0;
    if (saldo <= 0) return '';
    const valor = this.pagoFinal.monto as any;
    const contado = (this.pedido?.modalidadPago || 'CONTADO') === 'CONTADO';
    if (valor === null || valor === undefined || valor === '') {
      return contado ? 'El monto es obligatorio: el pedido es al contado.' : '';
    }
    const monto = Number(valor);
    if (!Number.isFinite(monto)) return 'Ingrese un monto numérico válido.';
    if (monto < 0) return 'El monto no puede ser negativo.';
    if (!/^\d+(\.\d{1,2})?$/.test(String(valor))) return 'El monto solo puede tener hasta 2 decimales.';
    if (monto > saldo + 0.001) return `El monto no puede superar el saldo pendiente (${saldo.toFixed(2)} Bs).`;
    if (contado && saldo - monto > 0.001) return `Pedido al contado: debe cobrar el saldo total (${saldo.toFixed(2)} Bs).`;
    return '';
  }

  mostrarErrorMonto(): boolean {
    return (this.montoTocado || this.intentoEnviar) && !!this.errorMontoPago();
  }

  /** Primer requisito pendiente para confirmar la entrega, o '' si todo está completo. */
  motivoNoCompletar(): string {
    if (!this.pedido) return 'No hay un pedido seleccionado.';
    if (this.pedido.estadoPedido !== 'FINALIZADO') return 'El pedido debe estar FINALIZADO para registrar la entrega.';
    const errorMonto = this.errorMontoPago();
    if (errorMonto) return errorMonto;
    if (this.pagoFinal.metodoPago !== 'EFECTIVO' && this.pagoFinal.metodoPago !== 'QR') return 'El método de pago debe ser Efectivo o QR.';
    if (this.requiereInstalacion() && !this.tieneDestinoInstalacion()) return 'El pedido requiere instalación: defina primero la ubicación de entrega.';
    if (!this.fotoArchivo) return 'La foto de evidencia es obligatoria.';
    if (!this.confirmarCompletacion) return 'Debe confirmar la entrega del pedido.';
    return '';
  }

  requiereInstalacion(): boolean {
    return !!this.pedido?.cotizacion?.trabajos?.some((trabajo: any) => trabajo.etapas?.includes('INSTALACION'));
  }

  tieneDestinoInstalacion(): boolean {
    return !!this.pedido?.direccionDestino && this.pedido?.latitudDestino != null && this.pedido?.longitudDestino != null;
  }


  async procesarCompletacion(): Promise<void> {
    if (this.procesando) return;

    this.intentoEnviar = true;
    const motivo = this.motivoNoCompletar();
    if (motivo) {
      this.notificationService.warning(motivo);
      return;
    }

    if (this.pedido.estadoPedido === 'ENTREGADO') {
      this.notificationService.warning('Este pedido ya está marcado como ENTREGADO');
      return;
    }

    if (this.pedido.estadoPedido === 'CANCELADO') {
      this.notificationService.error('No se puede completar un pedido CANCELADO');
      return;
    }

    const mensajeConfirmacion = this.pagoFinal.monto > 0
      ? `¿Confirma la entrega del pedido y el registro del pago de ${this.pagoFinal.monto} Bs?`
      : '¿Confirma la entrega del pedido según el acuerdo de pago del cliente?';

    const confirmed = await this.confirmService.confirm({
      title: 'Confirmar entrega',
      message: mensajeConfirmacion,
      confirmText: 'Confirmar entrega',
      cancelText: 'Cancelar',
      type: 'warning'
    });

    if (!confirmed) {
      return;
    }

    this.procesando = true;

    const datosCompletacion = {
      pedidoId: this.pedido.idPedido,
      fotoArchivo: this.fotoArchivo || undefined,
      observacionEntrega: this.observacionEntrega || undefined,
      recibidoPor: this.recibidoPor.trim() || undefined,
      idEmpleado: this.idEmpleadoEntrega ? Number(this.idEmpleadoEntrega) : undefined,
      pagoFinal: this.pagoFinal.monto > 0 ? {
        monto: this.pagoFinal.monto,
        metodoPago: this.pagoFinal.metodoPago, 
        observacion: this.pagoFinal.observacion
      } : undefined
    };

    this.completarPedido.emit(datosCompletacion);
  }

  completacionExitosa(): void {
    this.procesando = false;
    this.notificationService.success('¡Pedido completado exitosamente!');
    this.cerrarModal();
  }

  completacionFallida(mensaje: string): void {
    this.procesando = false;
    this.notificationService.error(`Error al completar pedido: ${mensaje}`);
  }

  getCostoTotal(): number {
    return this.pedido?.totalPedido || 0;
  }

  getTotalMateriales(): number {
    if (!this.pedido?.cotizacion?.trabajos) return 0;
    return this.pedido.cotizacion.trabajos.reduce((total: number, trabajo: any) => {
      if (!trabajo.detalles) return total;
      return total + trabajo.detalles.length;
    }, 0);
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return 'N/A';
    const date = new Date(fecha);
    const dia = date.getDate().toString().padStart(2, '0');
    const mes = (date.getMonth() + 1).toString().padStart(2, '0');
    const anio = date.getFullYear();
    return `${dia}/${mes}/${anio}`;
  }


  estaVencida(): boolean {
    if (!this.pedido?.cotizacion?.fechaCaducado) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaCaducidad = new Date(this.pedido.cotizacion.fechaCaducado);
    fechaCaducidad.setHours(0, 0, 0, 0);
    return hoy > fechaCaducidad;
  }

  diasRestantes(): number {
    if (!this.pedido?.cotizacion?.fechaCaducado) return 0;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaCaducidad = new Date(this.pedido.cotizacion.fechaCaducado);
    fechaCaducidad.setHours(0, 0, 0, 0);
    const diferencia = fechaCaducidad.getTime() - hoy.getTime();
    return Math.ceil(diferencia / (1000 * 3600 * 24));
  }

  /**
   * Obtiene el porcentaje de pago realizado
   */
  getPorcentajePagado(): number {
    if (!this.pedido?.totalPedido || this.pedido.totalPedido === 0) return 0;
    return (this.pedido.anticipo / this.pedido.totalPedido) * 100;
  }

  /**
   * Valida que el monto del pago no exceda el saldo pendiente
   */
  validarMontoPago(): void {
    if (this.pagoFinal.monto > this.pedido.saldoPendiente) {
      this.pagoFinal.monto = this.pedido.saldoPendiente;
    }
    if (this.pagoFinal.monto < 0) {
      this.pagoFinal.monto = 0;
    }
  }

  /**
   * Cierra el modal
   */
  cerrarModal(): void {
    this.resetearFormulario();
    this.cerrar.emit();
  }
}
