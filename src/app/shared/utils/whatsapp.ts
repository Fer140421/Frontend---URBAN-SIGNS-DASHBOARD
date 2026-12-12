/**
 * Enlaces de WhatsApp para avisar al cliente que su pedido está listo.
 * Los números bolivianos de 8 dígitos se completan con el código de país 591.
 */
export function numeroWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = String(telefono ?? '').replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length === 8) return `591${digitos}`;
  return digitos;
}

export function mensajePedidoListo(nombreCliente: string | null | undefined, idPedido: number | null | undefined,
  saldoPendiente: number | string | null | undefined): string {
  const nombre = String(nombreCliente ?? '').trim().split(/\s+/)[0] || 'estimado cliente';
  const saldo = Number(saldoPendiente ?? 0);
  const codigo = idPedido ? ` PED-${idPedido}` : '';
  const textoSaldo = saldo > 0 ? ` El saldo pendiente es de Bs ${saldo.toFixed(2)}.` : '';
  return `Hola ${nombre}, le saludamos de Urban Signs. Su pedido${codigo} está listo.${textoSaldo} ¿Coordinamos la entrega o instalación?`;
}

export function enlaceWhatsApp(telefono: string | null | undefined, mensaje: string): string | null {
  const numero = numeroWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : null;
}

export function abrirWhatsApp(telefono: string | null | undefined, mensaje: string): void {
  const url = enlaceWhatsApp(telefono, mensaje);
  if (url) window.open(url, '_blank', 'noopener');
}
