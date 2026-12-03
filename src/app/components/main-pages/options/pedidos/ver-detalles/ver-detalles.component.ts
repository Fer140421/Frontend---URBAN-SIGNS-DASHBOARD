import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { PedidosService } from '../../../../../core/services/pedidos/pedidos.service';
import { Router } from '@angular/router';
import { LoginService } from '../../../../../core/services/login/login.service';
import { FormatoEstadoPipe, formatearEstado, obtenerClaseEstadoPedido, obtenerClaseEstadoPago } from '../../../../../shared/pipes/formato-estado.pipe';
import { GoogleMapPickerComponent } from '../../../../../shared/components/google-map-picker/google-map-picker.component';

@Component({
  selector: 'app-ver-detalles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormatoEstadoPipe, GoogleMapPickerComponent],
  templateUrl: './ver-detalles.component.html',
  styleUrl: './ver-detalles.component.css'
})
export class VerDetallesComponent {
  private router = inject(Router);
  private pedidosService = inject(PedidosService);
  private loginService = inject(LoginService);
  pagoForm = inject(FormBuilder).group({
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    metodoPago: ['EFECTIVO', Validators.required],
    observacion: ['']
  });
  destinoForm = inject(FormBuilder).group({
    direccionDestino: ['', Validators.maxLength(500)],
    latitudDestino: [null as number | null, [Validators.min(-90), Validators.max(90)]],
    longitudDestino: [null as number | null, [Validators.min(-180), Validators.max(180)]]
  });
  guardandoDestino = false;
  errorDestino = '';
  exitoDestino = '';
  guardandoPago = false;
  errorPago = '';
  exitoPago = '';
  @Input() mostrar: boolean = false;
  @Input() pedido: any | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() pagoRegistrado = new EventEmitter<void>();
  @Output() etapaActualizada = new EventEmitter<void>();
  guardandoEtapa: number | null = null;
  errorEtapa = '';

  puedeEditarEtapa(etapa: string): boolean {
    return etapa !== 'INSTALACION' && (etapa === 'DISENO'
      ? this.loginService.hasRole('OFICINA')
      : this.loginService.hasAnyRole(['OFICINA', 'TALLER']));
  }

  puedeEditarDestino(): boolean {
    return this.loginService.hasRole('OFICINA');
  }

  actualizarEtapa(idEtapa: number, estado: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO'): void {
    if (!this.pedido?.idPedido || this.guardandoEtapa !== null) return;
    this.guardandoEtapa = idEtapa;
    this.errorEtapa = '';
    this.pedidosService.actualizarEtapa(this.pedido.idPedido, idEtapa, estado)
      .pipe(finalize(() => this.guardandoEtapa = null))
      .subscribe({
        next: () => this.pedidosService.obtenerDetallesPedido(this.pedido.idPedido).subscribe({
          next: detalle => { this.pedido = detalle; this.etapaActualizada.emit(); },
          error: () => { this.errorEtapa = 'La etapa se actualizó, pero no se pudo recargar el pedido.'; this.etapaActualizada.emit(); }
        }),
        error: err => this.errorEtapa = err?.error?.message || 'No se pudo actualizar la etapa.'
      });
  }

  formatearEstado = formatearEstado;
  obtenerClaseEstadoPedido = obtenerClaseEstadoPedido;
  obtenerClaseEstadoPago = obtenerClaseEstadoPago;

  ngOnInit(): void {
    // Inicialización si es necesaria
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pedido'] && this.pedido) {
      this.errorDestino = '';
      this.exitoDestino = '';
      this.destinoForm.patchValue({
        direccionDestino: this.pedido.direccionDestino || '',
        latitudDestino: this.pedido.latitudDestino ?? null,
        longitudDestino: this.pedido.longitudDestino ?? null
      });
    }
  }

  guardarDestino(): void {
    if (!this.pedido?.idPedido || this.guardandoDestino || this.destinoForm.invalid) return;
    const raw = this.destinoForm.getRawValue();
    const direccionDestino = raw.direccionDestino?.trim() || null;
    const latitudDestino = raw.latitudDestino == null ? null : Number(raw.latitudDestino);
    const longitudDestino = raw.longitudDestino == null ? null : Number(raw.longitudDestino);
    this.errorDestino = '';
    this.exitoDestino = '';
    if (latitudDestino === null || longitudDestino === null) {
      this.errorDestino = 'Indique una dirección o ambas coordenadas del destino.';
      return;
    }
    this.guardandoDestino = true;
    this.pedidosService.actualizarDestino(this.pedido.idPedido, { direccionDestino, latitudDestino, longitudDestino })
      .pipe(finalize(() => this.guardandoDestino = false))
      .subscribe({
        next: () => {
          this.pedido = { ...this.pedido, direccionDestino, latitudDestino, longitudDestino };
          this.exitoDestino = 'Destino actualizado. La app lo verá al refrescar.';
        },
        error: err => this.errorDestino = err?.error?.message || 'No se pudo actualizar el destino.'
      });
  }

  seleccionarDestino(point: { latitud: number; longitud: number }): void {
    this.destinoForm.patchValue({
      latitudDestino: point.latitud,
      longitudDestino: point.longitud
    });
    this.errorDestino = '';
    this.exitoDestino = '';
  }

  /**
   * Obtiene el costo total del pedido
   */
  getCostoTotal(): number {
    return this.pedido?.totalPedido || 0;
  }

  /**
   * Obtiene el total de materiales (detalles) usados en todos los trabajos
   */
  getTotalMateriales(): number {
    if (!this.pedido?.cotizacion?.trabajos) return 0;
    return this.pedido.cotizacion.trabajos.reduce((total: number, trabajo: any) => {
      if (!trabajo.detalles) return total;
      return total + trabajo.detalles.length;
    }, 0);
  }

  /**
   * Formatea una fecha al formato dd/MM/yyyy
   */
  formatearFecha(fecha: string): string {
    if (!fecha) return 'N/A';
    const date = new Date(fecha);
    const dia = date.getDate().toString().padStart(2, '0');
    const mes = (date.getMonth() + 1).toString().padStart(2, '0');
    const anio = date.getFullYear();
    return `${dia}/${mes}/${anio}`;
  }

  /**
   * Verifica si la cotización está vencida
   */
  estaVencida(): boolean {
    if (!this.pedido?.cotizacion?.fechaCaducado) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaCaducidad = new Date(this.pedido.cotizacion.fechaCaducado);
    fechaCaducidad.setHours(0, 0, 0, 0);
    return hoy > fechaCaducidad;
  }

  /**
   * Calcula los días restantes hasta la caducidad
   */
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

  getEtapaActual(): number {
    const est = this.pedido?.estadoPedido;
    switch (est) {
      case 'ENTREGADO': return 5;
      case 'FINALIZADO': return 4;
      case 'EN_TALLER': return 3;
      case 'EN_PROCESO': return 2;
      case 'PENDIENTE': return 1;
      default: return 1;
    }
  }

  /**
   * Cierra el modal
   */
  cerrarModal(): void {
    this.cerrar.emit();
  }

  registrarPago(): void {
    if (!this.pedido?.idPedido || this.guardandoPago) return;
    const monto = Number(this.pagoForm.value.monto);
    if (this.pagoForm.invalid || !Number.isFinite(monto) || monto > Number(this.pedido.saldoPendiente)) {
      this.errorPago = 'Ingresa un monto válido que no supere el saldo pendiente.';
      return;
    }
    this.guardandoPago = true;
    this.errorPago = '';
    this.exitoPago = '';
    this.pedidosService.registrarPago(this.pedido.idPedido, {
      monto,
      metodoPago: this.pagoForm.value.metodoPago || 'EFECTIVO',
      observacion: this.pagoForm.value.observacion || ''
    }).pipe(finalize(() => this.guardandoPago = false)).subscribe({
      next: () => {
        this.pagoForm.reset({ monto: null, metodoPago: 'EFECTIVO', observacion: '' });
        this.pedidosService.obtenerDetallesPedido(this.pedido.idPedido).subscribe({
          next: detalle => { this.pedido = detalle; this.exitoPago = 'Pago registrado correctamente.'; this.pagoRegistrado.emit(); },
          error: () => { this.exitoPago = 'Pago registrado. Vuelve a abrir el pedido para ver el saldo actualizado.'; this.pagoRegistrado.emit(); }
        });
      },
      error: error => this.errorPago = error?.error?.message || 'No se pudo registrar el pago.'
    });
  }

  irAPrestarHerramientas(): void {
    const id = this.pedido?.idPedido;
    this.cerrarModal();
    this.router.navigate(['/home/register-prestamo'], {
      queryParams: { idPedido: id }
    });
  }
}
