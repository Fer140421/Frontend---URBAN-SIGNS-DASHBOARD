import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CotizacionService } from '../../../../../core/services/cotizacion/cotizacion.service';
import { PedidosService } from '../../../../../core/services/pedidos/pedidos.service';
import { ComprobanteAnticipo, PagosQrService } from '../../../../../core/services/pagos-qr/pagos-qr.service';
import { NotificationService } from '../../../../../core/services/notification/notification.service';

interface ConfirmacionPedido {
  cliente: ClienteInfo;
  cotizacion: CotizacionInfo;
  trabajos: TrabajoCotizado[];
}

interface ClienteInfo {
  nombre: string;
  tipoCliente: string;
  tipoClientePersonaEmpresa: string;
  correo: string;
  telefono?: string;
  documento?: string;
  direccion?: string;
}

interface CotizacionInfo {
  idCotizacion: number;
  codigo: string;
  fechaEmision: string;
  fechaCaducidad: string;
  costoTotal: number;
  codSolicitud?: string;
  observaciones?: string;
  direccionDestino?: string | null;
  latitudDestino?: number | null;
  longitudDestino?: number | null;
}

interface TrabajoCotizado {
  idCotizacionTrabajo: number;
  nombre: string;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
  base?: number;
  altura?: number;
  areaTotal?: number;
  unidadMedida?: string;
  material?: string;
  descripcion?: string;
  archivoReferencia?: string;
}

@Component({
  selector: 'app-aprobar-cotizacion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './aprobar-cotizacion.component.html',
  styleUrl: './aprobar-cotizacion.component.css'
})
export class AprobarCotizacionComponent implements OnInit {
  readonly etapasDisponibles = [
    { codigo: 'DISENO', nombre: 'Diseño' },
    { codigo: 'IMPRESION', nombre: 'Impresión' },
    { codigo: 'TALLER', nombre: 'Taller' },
    { codigo: 'INSTALACION', nombre: 'Instalación' }
  ];
  etapasPorTrabajo: Record<number, string[]> = {};

  cambiarEtapa(idTrabajo: number, etapa: string, seleccionada: boolean): void {
    const actuales = this.etapasPorTrabajo[idTrabajo] || [];
    this.etapasPorTrabajo[idTrabajo] = seleccionada
      ? [...actuales, etapa]
      : actuales.filter(e => e !== etapa);
  }
  private cotizacionService = inject(CotizacionService);
  private pedidosService = inject(PedidosService);
  private pagosQrService = inject(PagosQrService);
  private notificacionService = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  confirmacionPedido?: ConfirmacionPedido;
  isLoading = false;
  mensajeError: string = '';
  mensajeExito: string = '';
  imagenModalUrl: string | null = null;

  pagoForm!: FormGroup;
  comprobanteAnticipo: ComprobanteAnticipo | null = null;
  comprobanteCargando = false;
  comprobanteError = '';

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarDatosIniciales();
  }

  formatFechaLocal(d: Date = new Date()): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private inicializarFormulario(): void {
    this.pagoForm = this.fb.group({
      metodo_pago: ['EFECTIVO', [Validators.required]],
      monto_adelanto: [0, [
        Validators.required,
        Validators.min(0),
        this.validarMontoAdelanto.bind(this)
      ]],
      fecha_pago: [this.formatFechaLocal()],
      observaciones: ['', [Validators.maxLength(500)]],
      modalidadPago: ['CONTADO', Validators.required],
      numeroCuotas: [null],
      primerVencimiento: [''],
      vencimientoCredito: [''],
      acuerdoPago: ['', Validators.maxLength(1000)],
      direccionDestino: ['', Validators.maxLength(500)],
      latitudDestino: [null as number | null, [Validators.min(-90), Validators.max(90)]],
      longitudDestino: [null as number | null, [Validators.min(-180), Validators.max(180)]]
    });

    this.pagoForm.get('monto_adelanto')?.valueChanges.subscribe(() => {
      this.pagoForm.get('monto_adelanto')?.updateValueAndValidity({ emitEvent: false });
    });
  }

  private validarMontoAdelanto(control: AbstractControl): ValidationErrors | null {
    if (!this.confirmacionPedido?.cotizacion?.costoTotal) {
      return null;
    }

    const monto = Number(control.value) || 0;
    const total = this.confirmacionPedido.cotizacion.costoTotal;
    const minimo = Math.ceil((total * 0.3 - 0.0000001) * 100) / 100;

    if (monto < minimo) {
      return {
        montoMinimo: {
          actual: monto,
          minimo: minimo,
          mensaje: `El anticipo mínimo es Bs. ${minimo.toFixed(2)} (30% del total)`
        }
      };
    }

    if (monto > total) {
      return {
        montoMaximo: {
          actual: monto,
          maximo: total,
          mensaje: `El anticipo no puede exceder el total de Bs. ${total.toFixed(2)}`
        }
      };
    }

    return null;
  }

  private cargarDatosIniciales(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadCotizacion(id);
    } else {
      this.mostrarError('Identificador de cotización no válido');
    }
  }

  private loadCotizacion(id: number): void {
    this.isLoading = true;
    this.cotizacionService.obtenerConfirmacionPedido(id).subscribe({
      next: (data: any) => {
        this.confirmacionPedido = data;
        this.pagoForm.patchValue({
          direccionDestino: data.cotizacion?.direccionDestino || '',
          latitudDestino: data.cotizacion?.latitudDestino ?? null,
          longitudDestino: data.cotizacion?.longitudDestino ?? null
        });
        this.etapasPorTrabajo = Object.fromEntries(
          (data.trabajos || []).map((t: TrabajoCotizado) => [t.idCotizacionTrabajo, ['TALLER']])
        );
        this.configurarMontoAdelanto();
        this.comprobanteCargando = true;
        this.pagosQrService.porCotizacion(data.cotizacion.idCotizacion).subscribe({
          next: comprobante => {
            this.comprobanteAnticipo = comprobante;
            if (comprobante?.estado === 'APROBADO') {
              this.pagoForm.patchValue({ monto_adelanto: comprobante.montoDeclarado, metodo_pago: 'QR' });
            }
            this.comprobanteCargando = false;
          },
          error: () => {
            this.comprobanteError = 'No se pudo comprobar el estado del anticipo. Actualiza la página.';
            this.comprobanteCargando = false;
          }
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar la cotización', err);
        this.mostrarError('Error al cargar la información de la cotización');
        this.isLoading = false;
      }
    });
  }

  private configurarMontoAdelanto(): void {
    const defaultMonto = this.calcularMinimoAdelanto(); // Anticipo mínimo para confirmar el pedido
    this.pagoForm.patchValue({
      monto_adelanto: defaultMonto
    });
  }

  seleccionarMetodoPago(metodo: string): void {
    if (this.comprobanteAnticipo?.estado === 'APROBADO') return;
    this.pagoForm.patchValue({ metodo_pago: metodo });
  }

  seleccionarPorcentajeAdelanto(porcentaje: number): void {
    if (this.comprobanteAnticipo?.estado === 'APROBADO') return;
    const monto = this.calcularMontoPorcentaje(porcentaje);
    this.pagoForm.patchValue({ monto_adelanto: monto });
    this.pagoForm.get('monto_adelanto')?.markAsDirty();
    this.pagoForm.get('monto_adelanto')?.markAsTouched();
  }

  calcularMontoPorcentaje(porcentaje: number): number {
    const total = this.confirmacionPedido?.cotizacion?.costoTotal || 0;
    if (porcentaje === 30) return this.calcularMinimoAdelanto();
    return Math.round(((total * porcentaje) / 100) * 100) / 100;
  }

  calcularMinimoAdelanto(): number {
    const total = this.confirmacionPedido?.cotizacion?.costoTotal || 0;
    return Math.ceil((total * 0.3 - 0.0000001) * 100) / 100;
  }

  calcularPorcentajeAdelanto(): number {
    const monto = Number(this.pagoForm.get('monto_adelanto')?.value) || 0;
    const total = this.confirmacionPedido?.cotizacion?.costoTotal || 1;
    if (total <= 0) return 0;
    return Math.min(100, Math.round((monto / total) * 100));
  }

  calcularSaldoPendiente(): number {
    const total = this.confirmacionPedido?.cotizacion?.costoTotal || 0;
    const adelanto = Number(this.pagoForm.get('monto_adelanto')?.value) || 0;
    return Math.max(0, Math.round((total - adelanto) * 100) / 100);
  }

  getTotalUnidades(): number {
    if (!this.confirmacionPedido?.trabajos) return 0;
    return this.confirmacionPedido.trabajos.reduce((total, t) => total + (Number(t.cantidad) || 1), 0);
  }

  getAreaTotal(): number {
    if (!this.confirmacionPedido?.trabajos) return 0;
    return this.confirmacionPedido.trabajos.reduce((total, t) => {
      const area = Number(t.areaTotal) || 0;
      const cant = Number(t.cantidad) || 1;
      return total + (area * cant);
    }, 0);
  }

  estaVencida(): boolean {
    if (!this.confirmacionPedido?.cotizacion?.fechaCaducidad) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(this.confirmacionPedido.cotizacion.fechaCaducidad);
    return fin < hoy;
  }

  diasRestantes(): number {
    if (!this.confirmacionPedido?.cotizacion?.fechaCaducidad) return 0;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(this.confirmacionPedido.cotizacion.fechaCaducidad);
    const diff = fin.getTime() - hoy.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  abrirModalImagen(url: string): void {
    this.imagenModalUrl = url;
  }

  cerrarModalImagen(): void {
    this.imagenModalUrl = null;
  }

  obtenerErrorCampo(campo: string): string {
    const control = this.pagoForm.get(campo);
    if (!control || !control.errors || !control.touched) return '';

    const errors = control.errors;
    if (errors['required']) return 'Este campo es obligatorio';
    if (errors['montoMinimo']) return errors['montoMinimo'].mensaje;
    if (errors['montoMaximo']) return errors['montoMaximo'].mensaje;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres`;

    return '';
  }

  campoEsInvalido(campo: string): boolean {
    const control = this.pagoForm.get(campo);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  getEstadoTexto(): string {
    const porcentaje = this.calcularPorcentajeAdelanto();
    if (porcentaje >= 100) return 'PAGADO COMPLETO (100%)';
    if (porcentaje >= 50) return 'ANTICIPO RECOMENDADO (50%+)';
    if (porcentaje >= 30) return 'ANTICIPO MÍNIMO VÁLIDO (30%)';
    return 'ANTICIPO INSUFICIENTE (< 30%)';
  }

  getEstadoColorClass(): string {
    const porcentaje = this.calcularPorcentajeAdelanto();
    if (porcentaje >= 50) return 'text-emerald-700 bg-emerald-100 border-emerald-300';
    if (porcentaje >= 30) return 'text-amber-700 bg-amber-100 border-amber-300';
    return 'text-rose-700 bg-rose-100 border-rose-300';
  }

  confirmarYEnviarProduccion(): void {
    if (this.isLoading) return;
    if (this.comprobanteCargando || this.comprobanteError) {
      this.mostrarError('Espera a que se compruebe el estado del anticipo.');
      return;
    }
    if (this.comprobanteAnticipo?.estado === 'PENDIENTE') {
      this.mostrarError('El comprobante del cliente todavía no fue verificado por Oficina.');
      return;
    }
    if (this.comprobanteAnticipo?.estado === 'APROBADO'
        && (Number(this.pagoForm.get('monto_adelanto')?.value) !== Number(this.comprobanteAnticipo.montoDeclarado)
            || this.pagoForm.get('metodo_pago')?.value !== 'QR')) {
      this.mostrarError('Use el monto y método QR del comprobante verificado.');
      return;
    }

    if (this.confirmacionPedido?.trabajos.some(t => !this.etapasPorTrabajo[t.idCotizacionTrabajo]?.length)) {
      this.mostrarError('Seleccione al menos una etapa para cada trabajo.');
      return;
    }

    const modalidad = this.pagoForm.get('modalidadPago')?.value;
    const acuerdo = String(this.pagoForm.get('acuerdoPago')?.value || '').trim();
    if (modalidad === 'CUOTAS' &&
        (!Number.isInteger(Number(this.pagoForm.get('numeroCuotas')?.value)) ||
         Number(this.pagoForm.get('numeroCuotas')?.value) < 2 ||
         !this.fechaFutura(this.pagoForm.get('primerVencimiento')?.value))) {
      this.mostrarError('Indique al menos dos cuotas y una fecha futura para el primer vencimiento.');
      return;
    }
    if (modalidad === 'CREDITO' && !this.fechaFutura(this.pagoForm.get('vencimientoCredito')?.value)) {
      this.mostrarError('Indique una fecha futura de vencimiento para el crédito.');
      return;
    }
    if (modalidad !== 'CONTADO' && !acuerdo) {
      this.mostrarError('Registre las condiciones de pago acordadas con el cliente.');
      return;
    }

    const latitudDestino = this.pagoForm.get('latitudDestino')?.value;
    const longitudDestino = this.pagoForm.get('longitudDestino')?.value;
    if ((latitudDestino === null || latitudDestino === '') !== (longitudDestino === null || longitudDestino === '')) {
      this.mostrarError('Indique ambas coordenadas del destino o deje ambas vacías.');
      return;
    }

    this.pagoForm.markAllAsTouched();
    if (this.pagoForm.invalid) {
      const errorMonto = this.obtenerErrorCampo('monto_adelanto');
      this.mostrarError(errorMonto || 'Por favor complete todos los datos requeridos correctamente.');
      return;
    }

    this.isLoading = true;
    this.limpiarMensajes();

    const pedidoRequest = {
      idCotizacion: this.confirmacionPedido?.cotizacion.idCotizacion!,
      anticipo: Number(this.pagoForm.get('monto_adelanto')?.value),
      metodoPago: this.pagoForm.get('metodo_pago')?.value,
      observacion: this.pagoForm.get('observaciones')?.value || '',
      modalidadPago: modalidad,
      numeroCuotas: modalidad === 'CUOTAS' ? Number(this.pagoForm.get('numeroCuotas')?.value) : null,
      primerVencimiento: modalidad === 'CUOTAS' ? this.pagoForm.get('primerVencimiento')?.value : null,
      vencimientoCredito: modalidad === 'CREDITO' ? this.pagoForm.get('vencimientoCredito')?.value : null,
      acuerdoPago: modalidad === 'CONTADO' ? null : acuerdo,
      direccionDestino: this.pagoForm.get('direccionDestino')?.value?.trim() || null,
      latitudDestino: latitudDestino === null || latitudDestino === '' ? null : Number(latitudDestino),
      longitudDestino: longitudDestino === null || longitudDestino === '' ? null : Number(longitudDestino),
      trabajosEtapas: this.confirmacionPedido?.trabajos.map(t => ({
        idCotizacionTrabajo: t.idCotizacionTrabajo,
        etapas: this.etapasPorTrabajo[t.idCotizacionTrabajo]
      }))
    };

    this.pedidosService.generarPedido(pedidoRequest).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: () => {
        this.notificacionService.success('¡Pedido generado exitosamente! Se envió a Taller para producción.');
        this.mostrarExito('¡Pedido generado con éxito! Redirigiendo...');
        setTimeout(() => {
          this.router.navigate(['/home/list-pedidos']);
        }, 1500);
      },
      error: (error) => {
        console.error('Error al generar pedido:', error);
        const mensaje = error?.error?.message || 'Error al generar el pedido. Verifique los datos o consulte al administrador.';
        this.notificacionService.error(mensaje);
        this.mostrarError(mensaje);
      }
    });
  }

  imprimirCotizacion(): void {
    window.print();
  }

  fechaFutura(valor: string): boolean {
    return !!valor && valor > this.formatFechaLocal();
  }

  cancelar(): void {
    this.router.navigate(['/home/list-cotizaciones']);
  }

  private mostrarError(mensaje: string): void {
    this.mensajeError = mensaje;
    this.mensajeExito = '';
    setTimeout(() => this.mensajeError = '', 6000);
  }

  private mostrarExito(mensaje: string): void {
    this.mensajeExito = mensaje;
    this.mensajeError = '';
  }

  private limpiarMensajes(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
  }
}
