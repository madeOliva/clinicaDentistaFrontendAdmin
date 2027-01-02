export const UNIDADES_EMPAQUE = ['caja', 'paquete', 'frasco'] as const

export function esUnidadEmpaque(unidadMedida?: string | null): boolean {
  const unidad = (unidadMedida ?? '').trim().toLowerCase()

  return UNIDADES_EMPAQUE.includes(
    unidad as (typeof UNIDADES_EMPAQUE)[number],
  )
}

export function obtenerUnidadesContenidas(
  producto:
    | { unidadesContenidas?: number | null }
    | null
    | undefined,
): number {
  const unidades = Number(producto?.unidadesContenidas)

  if (Number.isInteger(unidades) && unidades >= 1) {
    return unidades
  }

  return 1
}

export function formatearNumeroCantidad(valor: number): string {
  if (!Number.isFinite(valor)) {
    return '0'
  }

  return valor.toLocaleString('es-ES', {
    maximumFractionDigits: 4,
  })
}

export function pluralizarUnidadEmpaque(
  unidadMedida?: string | null,
  cantidad?: number,
): string {
  const unidad = (unidadMedida ?? '').trim().toLowerCase()

  if (!esUnidadEmpaque(unidad)) {
    return unidad
  }

  if (cantidad !== undefined && Math.abs(cantidad - 1) < 1e-9) {
    return unidad
  }

  return `${unidad}s`
}

// Muestra una cantidad de stock en unidades individuales y, cuando el
// producto se maneja por cajas, paquetes o frascos, su equivalencia.
export function formatearCantidadEnUnidades(
  producto:
    | {
        unidadMedida?: string | null
        unidadesContenidas?: number | null
      }
    | null
    | undefined,
  cantidadUnidades: number,
): string {
  const cantidad = Number(cantidadUnidades) || 0
  const unidad = (producto?.unidadMedida ?? '').trim()
  const numero = formatearNumeroCantidad(cantidad)

  if (esUnidadEmpaque(unidad)) {
    const unidadesContenidas = obtenerUnidadesContenidas(producto)
    const empaques = cantidad / unidadesContenidas
    const nombreEmpaque = pluralizarUnidadEmpaque(unidad, empaques)

    return `${numero} unidades (${formatearNumeroCantidad(empaques)} ${nombreEmpaque})`
  }

  if (!unidad || unidad.toLowerCase() === 'unidad') {
    return `${numero} unidades`
  }

  return `${numero} ${unidad}`
}

// Texto corto para identificar el empaque en selectores.
export function resumenEmpaqueProducto(
  producto:
    | {
        unidadMedida?: string | null
        unidadesContenidas?: number | null
      }
    | null
    | undefined,
): string {
  if (!producto || !esUnidadEmpaque(producto.unidadMedida)) {
    return ''
  }

  const unidad = (producto.unidadMedida ?? '').trim()

  return `${unidad} x ${formatearNumeroCantidad(
    obtenerUnidadesContenidas(producto),
  )} u.`
}
