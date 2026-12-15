import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { PedidosService } from '../../../../../core/services/pedidos/pedidos.service';
import { LoginService } from '../../../../../core/services/login/login.service';
import { FormatoEstadoPipe, obtenerClaseEstadoPedido, obtenerClaseEstadoPago } from '../../../../../shared/pipes/formato-estado.pipe';
import { GoogleMapPickerComponent } from '../../../../../shared/components/google-map-picker/google-map-picker.component';

export type ModoModalPedido = 'ver' | 'editar' | 'ubicacion' | 'pagos';

import { enlaceWhatsApp, mensajePedidoListo } from '../../../../../shared/utils/whatsapp';
@Component({
  selector: 'app-ver-detalles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormatoEstadoPipe, GoogleMapPickerComponent],
  templateUrl: './ver-detalles.component.html',
  styleUrl: './ver-detalles.component.css'
})
export class VerDetallesComponent implements OnChanges {
  private router = inject(Router);
  private pedidosService = inject(PedidosService);
  private loginService = inject(LoginService);
  private fb = inject(FormBuilder);

  @Input() mostrar = false;
  @Input() pedido: any | null = null;

  enlaceWhatsApp(pedido: any): string | null {
    return enlaceWhatsApp(pedido?.telefonoCliente, mensajePedidoListo(pedido?.nombreCliente, pedido?.idPedido, pedido?.saldoPendiente));
  }
  @Input() modo: ModoModalPedido = 'ver';
  @Output() cerrar = new EventEmitter<void>();
  @Output() pagoRegistrado = new EventEmitter<void>();

  readonly metodosPago = [
    { valor: 'EFECTIVO', etiqueta: 'Efectivo' },
    { valor: 'QR', etiqueta: 'QR' }
  ];

  pagoForm = this.fb.group({
    monto: [null as number | null, [Validators.required, Validators.min(0.01), (c: AbstractControl) => this.validarMontoAbono(c)]],
    metodoPago: ['EFECTIVO', [Validators.required, Validators.pattern(/^(EFECTIVO|QR)$/)]],
    observacion: ['', Validators.maxLength(200)]
  });
  condicionesForm = this.fb.group({
    modalidadPago: ['CONTADO' as 'CONTADO' | 'CUOTAS' | 'CREDITO', Validators.required],
    numeroCuotas: [null as number | null],
    primerVencimiento: [''],
    vencimientoCredito: [''],
    acuerdoPago: ['']
  });
  destinoForm = this.fb.group({
    direccionDestino: ['', Validators.maxLength(500)],
    latitudDestino: [null as number | null, [Validators.min(-90), Validators.max(90)]],
    longitudDestino: [null as number | null, [Validators.min(-180), Validators.max(180)]]
  });

  guardandoCondiciones = false;
  guardandoDestino = false;
  guardandoPago = false;
  errorCondiciones = '';
  exitoCondiciones = '';
  errorDestino = '';
  exitoDestino = '';
  errorPago = '';
  exitoPago = '';

  obtenerClaseEstadoPedido = obtenerClaseEstadoPedido;
  obtenerClaseEstadoPago = obtenerClaseEstadoPago;

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.pedido || !changes['pedido']) return;
    this.destinoForm.reset({
      direccionDestino: this.pedido.direccionDestino || '',
      latitudDestino: this.pedido.latitudDestino ?? null,
      longitudDestino: this.pedido.longitudDestino ?? null
    });
    this.condicionesForm.reset({
      modalidadPago: this.pedido.modalidadPago || 'CONTADO',
      numeroCuotas: this.pedido.numeroCuotas ?? null,
      primerVencimiento: this.pedido.primerVencimiento || '',
      vencimientoCredito: this.pedido.vencimientoCredito || '',
      acuerdoPago: this.pedido.acuerdoPago || ''
    });
    this.pagoForm.reset({ monto: null, metodoPago: 'EFECTIVO', observacion: '' });
    this.limpiarMensajes();
  }

  private limpiarMensajes(): void {
    this.errorCondiciones = '';
    this.exitoCondiciones = '';
    this.errorDestino = '';
    this.exitoDestino = '';
    this.errorPago = '';
    this.exitoPago = '';
  }

  tituloModal(): string {
    const titulos: Record<ModoModalPedido, string> = {
      ver: 'Consultar pedido', editar: 'Editar pedido', ubicacion: 'Ubicación de entrega', pagos: 'Pagos del pedido'
    };
    return titulos[this.modo];
  }

  puedeEditarPedido(): boolean {
    return this.loginService.hasPermission('PEDIDO_EDITAR');
  }

  puedeEditarCondicionesPago(): boolean {
    return this.puedeEditarPedido()
      && Number(this.pedido?.saldoPendiente || 0) > 0
      && this.pedido?.estadoPedido !== 'CANCELADO';
  }

  puedeEditarDestino(): boolean {
    return this.puedeEditarPedido()
      && this.pedido?.estadoPedido !== 'ENTREGADO'
      && this.pedido?.estadoPedido !== 'CANCELADO';
  }

  cuotaVencida(cuota: any): boolean {
    if (Number(cuota?.saldoCuota || 0) <= 0 || !cuota?.fechaVencimiento) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return new Date(`${cuota.fechaVencimiento}T00:00:00`) < hoy;
  }

  creditoVencido(): boolean {
    if (Number(this.pedido?.saldoPendiente || 0) <= 0 || !this.pedido?.vencimientoCredito) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return new Date(`${this.pedido.vencimientoCredito}T00:00:00`) < hoy;
  }

  getPorcentajePagado(): number {
    const total = Number(this.pedido?.totalPedido || 0);
    return total > 0 ? Math.min(100, (Number(this.pedido?.anticipo || 0) / total) * 100) : 0;
  }

  guardarCondicionesPago(): void {
    if (!this.pedido?.idPedido || this.guardandoCondiciones || !this.puedeEditarCondicionesPago()) return;
    const value = this.condicionesForm.getRawValue();
    const modalidad = value.modalidadPago;
    if (!modalidad) {
      this.errorCondiciones = 'Selecciona una modalidad de pago.';
      return;
    }
    if (modalidad === 'CUOTAS' && (!value.numeroCuotas || value.numeroCuotas < 2 || !value.primerVencimiento || !value.acuerdoPago?.trim())) {
      this.errorCondiciones = 'Para cuotas indica cantidad, primer vencimiento y el acuerdo con el cliente.';
      return;
    }
    if (modalidad === 'CREDITO' && (!value.vencimientoCredito || !value.acuerdoPago?.trim())) {
      this.errorCondiciones = 'Para crédito indica vencimiento y el acuerdo con el cliente.';
      return;
    }

    this.guardandoCondiciones = true;
    this.errorCondiciones = '';
    this.exitoCondiciones = '';
    this.pedidosService.actualizarCondicionesPago(this.pedido.idPedido, {
      modalidadPago: modalidad,
      numeroCuotas: modalidad === 'CUOTAS' ? value.numeroCuotas : null,
      primerVencimiento: modalidad === 'CUOTAS' ? value.primerVencimiento || null : null,
      vencimientoCredito: modalidad === 'CREDITO' ? value.vencimientoCredito || null : null,
      acuerdoPago: modalidad === 'CONTADO' ? null : value.acuerdoPago?.trim() || null
    }).pipe(finalize(() => this.guardandoCondiciones = false)).subscribe({
      next: () => this.recargarPedido('Condiciones del pedido actualizadas.', 'condiciones'),
      error: err => this.errorCondiciones = err?.error?.message || 'No se pudieron guardar las condiciones.'
    });
  }

  guardarDestino(): void {
    if (!this.pedido?.idPedido || this.guardandoDestino || this.destinoForm.invalid || !this.puedeEditarDestino()) return;
    const raw = this.destinoForm.getRawValue();
    const direccionDestino = raw.direccionDestino?.trim() || null;
    const latitudDestino = raw.latitudDestino == null ? null : Number(raw.latitudDestino);
    const longitudDestino = raw.longitudDestino == null ? null : Number(raw.longitudDestino);
    if ((latitudDestino === null) !== (longitudDestino === null)) {
      this.errorDestino = 'Indica latitud y longitud juntas.';
      return;
    }
    if (!direccionDestino && latitudDestino === null) {
      this.errorDestino = 'Indica una dirección o selecciona el punto en el mapa.';
      return;
    }
    this.guardandoDestino = true;
    this.errorDestino = '';
    this.exitoDestino = '';
    this.pedidosService.actualizarDestino(this.pedido.idPedido, { direccionDestino, latitudDestino, longitudDestino })
      .pipe(finalize(() => this.guardandoDestino = false))
      .subscribe({
        next: () => {
          this.pedido = { ...this.pedido, direccionDestino, latitudDestino, longitudDestino };
          this.exitoDestino = 'Ubicación actualizada.';
          this.pagoRegistrado.emit();
        },
        error: err => this.errorDestino = err?.error?.message || 'No se pudo actualizar la ubicación.'
      });
  }

  seleccionarDestino(point: { latitud: number; longitud: number }): void {
    this.destinoForm.patchValue({ latitudDestino: point.latitud, longitudDestino: point.longitud });
    this.errorDestino = '';
    this.exitoDestino = '';
  }

  private validarMontoAbono(control: AbstractControl): ValidationErrors | null {
    const valor = control.value;
    if (valor === null || valor === '' || valor === undefined) return null;
    const monto = Number(valor);
    if (!Number.isFinite(monto)) return { numero: true };
    if (!/^\d+(\.\d{1,2})?$/.test(String(valor))) return { decimales: true };
    const saldo = Number(this.pedido?.saldoPendiente ?? 0);
    if (monto > saldo) return { excedeSaldo: { saldo } };
    return null;
  }

  campoPagoInvalido(campo: string): boolean {
    const control = this.pagoForm.get(campo);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  errorCampoPago(campo: string): string {
    const errores = this.pagoForm.get(campo)?.errors;
    if (!errores) return '';
    if (errores['required']) return campo === 'monto' ? 'El monto es obligatorio.' : 'Seleccione un método de pago.';
    if (errores['min']) return 'El monto debe ser mayor a 0.';
    if (errores['numero']) return 'Ingrese un monto numérico válido.';
    if (errores['decimales']) return 'El monto solo puede tener hasta 2 decimales.';
    if (errores['excedeSaldo']) return `El monto no puede superar el saldo pendiente (${Number(errores['excedeSaldo'].saldo).toFixed(2)} Bs).`;
    if (errores['pattern']) return 'El método de pago debe ser Efectivo o QR.';
    if (errores['maxlength']) return `Máximo ${errores['maxlength'].requiredLength} caracteres.`;
    return 'Valor no válido.';
  }

  registrarPago(): void {
    if (!this.pedido?.idPedido || this.guardandoPago || !this.puedeEditarPedido()) return;
    this.pagoForm.get('monto')?.updateValueAndValidity();
    this.pagoForm.markAllAsTouched();
    this.exitoPago = '';
    if (this.pagoForm.invalid) {
      this.errorPago = 'Revise los campos marcados en rojo antes de registrar el abono.';
      return;
    }
    const monto = Number(this.pagoForm.value.monto);
    this.guardandoPago = true;
    this.errorPago = '';
    this.exitoPago = '';
    this.pedidosService.registrarPago(this.pedido.idPedido, {
      monto,
      metodoPago: this.pagoForm.value.metodoPago || 'EFECTIVO',
      observacion: this.pagoForm.value.observacion || ''
    }).pipe(finalize(() => this.guardandoPago = false)).subscribe({
      next: () => this.recargarPedido('Pago registrado correctamente.', 'pago'),
      error: err => this.errorPago = err?.error?.message || 'No se pudo registrar el pago.'
    });
  }

  private recargarPedido(mensaje: string, tipo: 'pago' | 'condiciones'): void {
    this.pedidosService.obtenerDetallesPedido(this.pedido.idPedido).subscribe({
      next: detalle => {
        this.pedido = { ...detalle, nombreCliente: this.pedido?.nombreCliente };
        if (tipo === 'pago') {
          this.pagoForm.reset({ monto: null, metodoPago: 'EFECTIVO', observacion: '' });
          this.exitoPago = mensaje;
        } else {
          this.condicionesForm.patchValue({
            modalidadPago: detalle.modalidadPago || 'CONTADO', numeroCuotas: detalle.numeroCuotas ?? null,
            primerVencimiento: detalle.primerVencimiento || '', vencimientoCredito: detalle.vencimientoCredito || '',
            acuerdoPago: detalle.acuerdoPago || ''
          });
          this.exitoCondiciones = mensaje;
        }
        this.pagoRegistrado.emit();
      },
      error: () => {
        if (tipo === 'pago') this.errorPago = `${mensaje} No se pudo refrescar la información.`;
        else this.errorCondiciones = `${mensaje} No se pudo refrescar la información.`;
      }
    });
  }

  cerrarModal(): void {
    this.cerrar.emit();
  }

  irAPrestarHerramientas(): void {
    this.cerrarModal();
    this.router.navigate(['/home/register-prestamo'], { queryParams: { idPedido: this.pedido?.idPedido } });
  }
}
