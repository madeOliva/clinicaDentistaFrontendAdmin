import type { ClienteBackend } from '../../api'
import {
  CAMPOS_ESTOMATOLOGIA,
  CAMPOS_ORTODONCIA,
  estomatologiaVacia,
  ortodonciaVacia,
} from './tipos'
import type {
  CampoEstomatologia,
  CampoOrtodoncia,
  EstomatologiaDatos,
  OrtodonciaDatos,
  TipoHistoria,
} from './tipos'

// Nombre completo del cliente tal como se muestra en el panel.
export function nombreCliente(cliente: Pick<ClienteBackend, 'nombre' | 'apellidos'>): string {
  return `${cliente.nombre ?? ''} ${cliente.apellidos ?? ''}`.trim()
}

function partirApellidos(apellidos: string): {
  primerApellido: string
  segundoApellido: string
} {
  const partes = apellidos.trim().split(/\s+/).filter(Boolean)

  if (partes.length === 0) return { primerApellido: '', segundoApellido: '' }
  if (partes.length === 1) return { primerApellido: partes[0], segundoApellido: '' }

  return {
    primerApellido: partes[0],
    segundoApellido: partes.slice(1).join(' '),
  }
}

// El CI cubano comienza con la fecha de nacimiento (AAMMDD).
function fechaNacimientoDesdeCi(ci: string): Date | null {
  if (!/^\d{11}$/.test(ci)) return null

  const anioCorto = Number(ci.slice(0, 2))
  const mes = Number(ci.slice(2, 4))
  const dia = Number(ci.slice(4, 6))

  if (mes < 1 || mes > 12) return null

  const anioActual = new Date().getFullYear()
  const siglo = anioCorto > anioActual % 100 ? 1900 : 2000
  const anio = siglo + anioCorto
  const fecha = new Date(anio, mes - 1, dia)

  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null
  }

  return fecha
}

function calcularEdad(fechaNacimiento: Date): number {
  const hoy = new Date()
  let edad = hoy.getFullYear() - fechaNacimiento.getFullYear()
  const diferenciaMes = hoy.getMonth() - fechaNacimiento.getMonth()

  if (
    diferenciaMes < 0 ||
    (diferenciaMes === 0 && hoy.getDate() < fechaNacimiento.getDate())
  ) {
    edad -= 1
  }

  return Math.max(edad, 0)
}

function formatearFecha(fecha: Date): string {
  const dia = String(fecha.getDate()).padStart(2, '0')
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}/${fecha.getFullYear()}`
}

function edadDelCliente(cliente: ClienteBackend): string {
  if (cliente.edad !== undefined && cliente.edad !== null) {
    return String(cliente.edad)
  }

  const fechaNacimiento = fechaNacimientoDesdeCi(cliente.ci ?? '')
  return fechaNacimiento ? String(calcularEdad(fechaNacimiento)) : ''
}

function datosClienteEstomatologia(
  cliente: ClienteBackend,
): Partial<Record<CampoEstomatologia, string>> {
  const { primerApellido, segundoApellido } = partirApellidos(cliente.apellidos ?? '')

  return {
    primerApellido,
    segundoApellido,
    nombres: cliente.nombre ?? '',
    edad: edadDelCliente(cliente),
    residencia: cliente.direccion ?? '',
  }
}

function datosClienteOrtodoncia(
  cliente: ClienteBackend,
): Partial<Record<CampoOrtodoncia, string>> {
  const { primerApellido, segundoApellido } = partirApellidos(cliente.apellidos ?? '')
  const fechaNacimiento = fechaNacimientoDesdeCi(cliente.ci ?? '')

  return {
    primerApellido,
    segundoApellido,
    nombre: cliente.nombre ?? '',
    fechaNacimiento: fechaNacimiento ? formatearFecha(fechaNacimiento) : '',
    edad: edadDelCliente(cliente),
  }
}

function texto(valor: unknown): string {
  if (typeof valor === 'string') return valor
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor)
  return ''
}

function mapaTextos(valor: unknown): Record<string, string> {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return {}

  const salida: Record<string, string> = {}

  for (const [clave, v] of Object.entries(valor as Record<string, unknown>)) {
    if (typeof v === 'string' || typeof v === 'number') {
      salida[clave] = String(v)
    }
  }

  return salida
}

// Convierte los datos que llegan del backend a la forma completa del formulario.
export function normalizarDatos(tipo: 'Estomatología', datos: unknown): EstomatologiaDatos
export function normalizarDatos(tipo: 'Ortodoncia', datos: unknown): OrtodonciaDatos
export function normalizarDatos(
  tipo: TipoHistoria,
  datos: unknown,
): EstomatologiaDatos | OrtodonciaDatos {
  const guardados =
    datos && typeof datos === 'object' && !Array.isArray(datos)
      ? (datos as Record<string, unknown>)
      : {}

  if (tipo === 'Estomatología') {
    const base = estomatologiaVacia()

    for (const campo of CAMPOS_ESTOMATOLOGIA) {
      base[campo] = texto(guardados[campo])
    }

    base.dentigrama = mapaTextos(guardados.dentigrama)
    return base
  }

  const base = ortodonciaVacia()

  for (const campo of CAMPOS_ORTODONCIA) {
    base[campo] = texto(guardados[campo])
  }

  base.diametros = mapaTextos(guardados.diametros)
  return base
}

function completarCampo(actual: string, sugerido: string | undefined): string {
  if (actual.trim()) return actual
  return sugerido && sugerido.trim() ? sugerido : actual
}

// Rellena únicamente los campos vacíos con los datos del cliente,
// sin pisar la información que ya esté guardada en la historia.
export function datosConCliente(
  tipo: 'Estomatología',
  datos: EstomatologiaDatos,
  cliente: ClienteBackend | null | undefined,
): EstomatologiaDatos
export function datosConCliente(
  tipo: 'Ortodoncia',
  datos: OrtodonciaDatos,
  cliente: ClienteBackend | null | undefined,
): OrtodonciaDatos
export function datosConCliente(
  tipo: TipoHistoria,
  datos: EstomatologiaDatos | OrtodonciaDatos,
  cliente: ClienteBackend | null | undefined,
): EstomatologiaDatos | OrtodonciaDatos {
  if (!cliente) return datos

  if (tipo === 'Estomatología') {
    const base = datos as EstomatologiaDatos
    const sugeridos = datosClienteEstomatologia(cliente)
    const salida: EstomatologiaDatos = {
      ...base,
      dentigrama: { ...base.dentigrama },
    }

    for (const campo of CAMPOS_ESTOMATOLOGIA) {
      salida[campo] = completarCampo(base[campo], sugeridos[campo])
    }

    return salida
  }

  const base = datos as OrtodonciaDatos
  const sugeridos = datosClienteOrtodoncia(cliente)
  const salida: OrtodonciaDatos = {
    ...base,
    diametros: { ...base.diametros },
  }

  for (const campo of CAMPOS_ORTODONCIA) {
    salida[campo] = completarCampo(base[campo], sugeridos[campo])
  }

  return salida
}
