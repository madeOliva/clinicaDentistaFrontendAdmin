import axios from 'axios'

export interface FalloBorrado {
  id: string
  nombre?: string
  mensaje: string
}

export interface ResultadoBorradoLote {
  eliminados: number
  fallidos: FalloBorrado[]
}

// Extrae el mensaje que devuelve el backend (string o lista de errores).
export function mensajeErrorApi(
  error: unknown,
  mensajePredeterminado: string,
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown } | undefined
    const message = data?.message

    if (Array.isArray(message)) {
      return message.map(String).join(', ')
    }

    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return mensajePredeterminado
}

// Intenta eliminar todos los elementos sin abortar el resto cuando uno falla.
export async function borrarEnLote<T>(
  elementos: T[],
  obtenerId: (elemento: T) => string,
  eliminar: (id: string) => Promise<void>,
  obtenerNombre?: (elemento: T) => string,
): Promise<ResultadoBorradoLote> {
  const resultados = await Promise.allSettled(
    elementos.map((elemento) => eliminar(obtenerId(elemento))),
  )

  const fallidos: FalloBorrado[] = []
  let eliminados = 0

  resultados.forEach((resultado, indice) => {
    if (resultado.status === 'fulfilled') {
      eliminados += 1
      return
    }

    const elemento = elementos[indice]

    fallidos.push({
      id: obtenerId(elemento),
      nombre: obtenerNombre?.(elemento),
      mensaje: mensajeErrorApi(
        resultado.reason,
        'No se pudo eliminar el registro.',
      ),
    })
  })

  return { eliminados, fallidos }
}

// Devuelve un error con el resumen cuando quedaron registros sin eliminar.
export function crearErrorBorradoLote(
  resultado: ResultadoBorradoLote,
  nombreModulo: string,
): Error | null {
  if (resultado.fallidos.length === 0) {
    return null
  }

  const total = resultado.eliminados + resultado.fallidos.length
  const motivos = Array.from(
    new Set(resultado.fallidos.map((fallo) => fallo.mensaje)),
  )
  const detalle =
    motivos.slice(0, 3).join(' | ') +
    (motivos.length > 3 ? ' | ...' : '')

  return new Error(
    `Se eliminaron ${resultado.eliminados} de ${total} registros de ${nombreModulo}. ` +
      `No se pudieron eliminar ${resultado.fallidos.length}: ${detalle}`,
  )
}
