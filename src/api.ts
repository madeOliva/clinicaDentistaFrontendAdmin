
import axios from 'axios'
import type { Producto } from './admin/productos/productos.types'
import { obtenerUnidadesContenidas } from './admin/productos/unidades'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export const api = axios.create({
  baseURL: API_URL,
})

const AUTH_TOKEN_KEY = 'clinica-sonrisa-auth-token'

export { AUTH_TOKEN_KEY }

// Evento que avisa a la aplicación cuando la sesión deja de ser válida.
export const SESION_EXPIRADA_EVENTO = 'clinica-sesion-expirada'

// Eventos para mantener sincronizado el resumen financiero con las compras.
// Cualquier alta, edición o eliminación de una compra avisa a la aplicación
// (y a otras pestañas abiertas) para que el resumen se vuelva a calcular.
export const COMPRAS_CAMBIARON_EVENTO = 'clinica-compras-cambiaron'
export const COMPRAS_ACTUALIZADAS_KEY = 'clinica-compras-actualizadas'

export function notificarComprasCambiaron(): void {
  window.dispatchEvent(new Event(COMPRAS_CAMBIARON_EVENTO))

  try {
    localStorage.setItem(COMPRAS_ACTUALIZADAS_KEY, String(Date.now()))
  } catch {
    // Si el almacenamiento no está disponible, el evento local basta.
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el backend rechaza el token, se cierra la sesión en el cliente.
    if (
      error.response?.status === 401 &&
      localStorage.getItem(AUTH_TOKEN_KEY)
    ) {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      window.dispatchEvent(new Event(SESION_EXPIRADA_EVENTO))
    }

    return Promise.reject(error)
  }
)

export interface LoginDatos {
  nombre: string
  password: string
}

export interface UsuarioSesion {
  _id?: string
  nombre: string
  telefono?: string
  role?: RolUsuario
  permisos?: ModuloUsuario[]
}

export interface LoginRespuesta {
  message: string
  access_token: string
  user: UsuarioSesion
}

export async function iniciarSesionBackend(
  datos: LoginDatos
): Promise<LoginRespuesta> {
  const { data } = await api.post<LoginRespuesta>(
    '/auth/login',
    datos
  )

  return data
}

// Cierra la sesión en el backend. Si el endpoint todavía no existe
// (el logout aún no está implementado allí), no bloquea el cierre local.
export async function cerrarSesionBackend(): Promise<void> {
  try {
    await api.post('/auth/logout')
  } catch {
    // El backend todavía no implementa el logout; el cierre de sesión
    // se completa igualmente en el cliente.
  }
}


// ==========================================
// USUARIOS
// ==========================================

export type RolUsuario = 'admin' | 'user'

export type ModuloUsuario =
  | 'dashboard'
  | 'finanzas'
  | 'servicios'
  | 'clientes'
  | 'historias'
  | 'citas'
  | 'usuarios'
  | 'productos'
  | 'compras'
  | 'movimientos'
  | 'monedas'
  | 'categorias'
  | 'configuracion'

export const MODULOS_DISPONIBLES: { id: ModuloUsuario; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'historias', label: 'Historias Clínicas' },
  { id: 'citas', label: 'Citas' },
  { id: 'productos', label: 'Productos' },
  { id: 'compras', label: 'Compras' },
  { id: 'movimientos', label: 'Movimientos' },
  { id: 'finanzas', label: 'Resumen financiero' },
  { id: 'monedas', label: 'Monedas' },
  { id: 'categorias', label: 'CategorA-as' },
  { id: 'configuracion', label: 'ConfiguraciA3n' },
  { id: 'usuarios', label: 'Usuarios' },
]

export interface UsuarioBackend {
  _id: string
  nombre: string
  telefono: string
  role: RolUsuario
  permisos?: ModuloUsuario[]
  createdAt?: string
  updatedAt?: string
}

export interface UsuarioNuevo {
  nombre: string
  telefono: string
  password: string
  role?: RolUsuario
  permisos?: ModuloUsuario[]
}

export interface UsuarioActualizacion {
  nombre?: string
  telefono?: string
  password?: string
  role?: RolUsuario
  permisos?: ModuloUsuario[]
}


// ==========================================
// CRUD DE USUARIOS
// ==========================================

// Listar usuarios
export async function getUsuarios(): Promise<UsuarioBackend[]> {
  const { data } = await api.get<UsuarioBackend[]>('/auth/users')
  return data
}

// Crear usuario
export async function createUsuario(
  datos: UsuarioNuevo,
): Promise<{ message: string; user: UsuarioBackend }> {
  const { data } = await api.post<{ message: string; user: UsuarioBackend }>(
    '/auth/register',
    datos,
  )

  return data
}

// Editar usuario
export async function updateUsuario(
  id: string,
  datos: UsuarioActualizacion,
): Promise<UsuarioBackend> {
  const { data } = await api.patch<UsuarioBackend>(
    `/auth/users/${id}`,
    datos,
  )

  return data
}

// Eliminar usuario
export async function deleteUsuario(id: string): Promise<void> {
  await api.delete(`/auth/users/${id}`)
}


// ==========================================
// SERVICIOS
// ==========================================

export interface MaterialServicioBackend {
  producto:
  | string
  | {
    _id: string
    nombre: string
    codigo: string
    unidadMedida: string
    unidadesContenidas?: number
    precioCompra?: number
    stock?: number
    activo?: boolean
  }
  cantidad: number
}

export interface MonedaServicioBackend {
  _id: string
  tipoMoneda: string
}

export interface ServicioBackend {
  _id: string
  nombreServicio: string
  descripcionServicio: string
  precioServicio: number
  monedaServicio: string | MonedaServicioBackend
  disponible?: boolean
  materiales?: MaterialServicioBackend[]
}

export interface ServicioNuevo {
  nombreServicio: string
  descripcionServicio: string
  precioServicio: number
  monedaServicio: string
  disponible?: boolean
  materiales?: {
    producto: string
    cantidad: number
  }[]
}

export async function getServicios(): Promise<ServicioBackend[]> {
  const { data } = await api.get<ServicioBackend[]>('/servicios')
  return data
}

export async function createServicio(
  datos: ServicioNuevo,
): Promise<ServicioBackend> {
  const { data } = await api.post<ServicioBackend>('/servicios', datos)
  return data
}

export async function updateServicio(
  id: string,
  datos: Partial<ServicioNuevo>,
): Promise<ServicioBackend> {
  const { data } = await api.patch<ServicioBackend>(
    `/servicios/${id}`,
    datos,
  )
  return data
}

export async function deleteServicio(id: string): Promise<void> {
  await api.delete(`/servicios/${id}`)
}

// ==========================================
// CLIENTES
// ==========================================

export interface ClienteBackend {
  _id: string
  ci: string
  nombre: string
  apellidos: string
  telefono: string
  edad?: number
  direccion?: string
}

export interface ClienteNuevo {
  ci: string
  nombre: string
  apellidos: string
  telefono: string
  edad?: number
  direccion?: string
}

export async function getClientes(): Promise<ClienteBackend[]> {
  const { data } = await api.get<ClienteBackend[]>('/cliente')
  return data
}

export async function getClientePorCi(
  ci: string,
): Promise<ClienteBackend> {
  const { data } = await api.get<ClienteBackend>(
    `/cliente/ci/${encodeURIComponent(ci)}`,
  )
  return data
}

export async function createCliente(
  datos: ClienteNuevo,
): Promise<ClienteBackend> {
  const { data } = await api.post<ClienteBackend>('/cliente', datos)
  return data
}

export async function updateCliente(
  id: string,
  datos: Partial<ClienteNuevo>,
): Promise<ClienteBackend> {
  const { data } = await api.patch<ClienteBackend>(
    `/cliente/${id}`,
    datos,
  )
  return data
}

export async function deleteCliente(id: string): Promise<void> {
  await api.delete(`/cliente/${id}`)
}


// ==========================================
// HISTORIAS CLÍNICAS
// ==========================================

export type TipoHistoriaBackend = 'Estomatología' | 'Ortodoncia'

export interface HistoriaClinicaBackend {
  _id: string
  cliente: ClienteBackend | string | null
  tipo: TipoHistoriaBackend
  datos: Record<string, unknown>
  createdAt?: string
  updatedAt?: string
}

export interface HistoriaClinicaNueva {
  cliente: string
  tipo: TipoHistoriaBackend
  datos?: Record<string, unknown>
}

export async function getHistorias(): Promise<HistoriaClinicaBackend[]> {
  const { data } = await api.get<HistoriaClinicaBackend[]>('/historias')
  return data
}

export async function createHistoria(
  datos: HistoriaClinicaNueva,
): Promise<HistoriaClinicaBackend> {
  const { data } = await api.post<HistoriaClinicaBackend>('/historias', datos)
  return data
}

export async function updateHistoria(
  id: string,
  datos: Record<string, unknown>,
): Promise<HistoriaClinicaBackend> {
  const { data } = await api.patch<HistoriaClinicaBackend>(
    `/historias/${id}`,
    { datos },
  )
  return data
}

export async function deleteHistoria(id: string): Promise<void> {
  await api.delete(`/historias/${id}`)
}


// ==========================================
// CITAS
// ==========================================

export interface MaterialConsumidoBackend {
  producto: string
  nombre: string
  codigo: string
  cantidad: number
  precioUnitario: number
  costoTotal: number
}

export interface CitaBackend {
  _id: string
  cliente: string
  servicio: string
  fecha: string

  estadoAtencion?: 'pendiente' | 'realizada' | 'cancelada'
  estadoPago?: 'pendiente' | 'pagado'

  precioCobrado?: number
  monedaCobro?: string | null
  fechaRealizacion?: string | null

  materialesConsumidos?: MaterialConsumidoBackend[]
}

export interface CitaNueva {
  cliente: string
  servicio: string
  fecha: string
}

export type CitaActualizacion = Partial<CitaNueva>

export async function getCitas(): Promise<CitaBackend[]> {
  const { data } = await api.get<CitaBackend[]>('/cita')
  return data
}

export async function crearCita(
  cita: CitaNueva,
): Promise<CitaBackend> {
  const { data } = await api.post<CitaBackend>('/cita', cita)
  return data
}

export async function updateCita(
  id: string,
  datos: CitaActualizacion,
): Promise<CitaBackend> {
  const { data } = await api.patch<CitaBackend>(
    `/cita/${id}`,
    datos,
  )
  return data
}

export async function deleteCita(id: string): Promise<void> {
  await api.delete(`/cita/${id}`)
}

// Marcar una cita como realizada.
// El backend descuenta los materiales y guarda el historial.

export async function realizarCita(
  id: string,
): Promise<CitaBackend> {
  const { data } = await api.patch<CitaBackend>(
    `/cita/${id}/realizar`,
  )
  return data
}

// Registrar el importe realmente cobrado por una cita realizada.

export async function registrarPagoCita(
  id: string,
  precioCobrado: number,
): Promise<CitaBackend> {
  const { data } = await api.patch<CitaBackend>(
    `/cita/${id}/pagar`,
    { precioCobrado },
  )

  return data
}


// ==========================================
// MONEDAS
// ==========================================

export interface MonedaBackend {
  _id: string
  tipoMoneda: string
}

export interface MonedaNueva {
  tipoMoneda: string
}

export async function getMonedas(): Promise<MonedaBackend[]> {
  const { data } = await api.get<MonedaBackend[]>('/moneda')
  return data
}

export async function createMoneda(
  datos: MonedaNueva,
): Promise<MonedaBackend> {
  const { data } = await api.post<MonedaBackend>('/moneda', datos)
  return data
}

export async function updateMoneda(
  id: string,
  datos: Partial<MonedaNueva>,
): Promise<MonedaBackend> {
  const { data } = await api.patch<MonedaBackend>(
    `/moneda/${id}`,
    datos,
  )
  return data
}

export async function deleteMoneda(id: string): Promise<void> {
  await api.delete(`/moneda/${id}`)
}

// ==========================================
// CONFIGURACIÓN
// ==========================================

export interface HorarioBackend {
  days: string
  hours: string
}

export interface ConfiguracionBackend {
  _id?: string
  name: string
  address: string
  telephone: string
  email: string
  whatsapp: string
  whatsappUrl: string
  facebook: string
  instagram: string
  schedule: HorarioBackend[]
  maxCitasPorDia?: number
}

export async function getConfiguracion(): Promise<ConfiguracionBackend> {
  const { data } = await api.get<ConfiguracionBackend>('/configuracion')
  return data
}

export async function updateConfiguracion(
  config: Partial<ConfiguracionBackend>,
): Promise<ConfiguracionBackend> {
  const { data } = await api.patch<ConfiguracionBackend>(
    '/configuracion',
    config,
  )
  return data
}

// ==========================================
// DÍAS INHABILITADOS
// ==========================================

export interface DiaInhabilitadoBackend {
  _id: string
  fecha: string
}

export async function getDiasInhabilitados(): Promise<
  DiaInhabilitadoBackend[]
> {
  const { data } = await api.get<DiaInhabilitadoBackend[]>(
    '/dias-inhabilitados',
  )
  return data
}

export async function crearDiaInhabilitado(
  fecha: string,
): Promise<DiaInhabilitadoBackend> {
  const { data } = await api.post<DiaInhabilitadoBackend>(
    '/dias-inhabilitados',
    { fecha },
  )
  return data
}

export async function eliminarDiaInhabilitado(
  id: string,
): Promise<void> {
  await api.delete(`/dias-inhabilitados/${id}`)
}

// ==========================================
// PRODUCTOS
// ==========================================

export interface ProductoBackend {
  _id: string
  codigo: string
  nombre: string
  descripcion: string
  categoria: string
  unidadMedida: string
  unidadesContenidas?: number
  precioCompra: number
  precioVenta: number
  stock: number
  stockMinimo: number
  activo: boolean
}

// Convierte el producto de MongoDB al tipo utilizado por React.
function convertirProducto(producto: ProductoBackend): Producto {
  return {
    id: producto._id,
    codigo: producto.codigo,
    nombre: producto.nombre,
    descripcion: producto.descripcion ?? '',
    categoria: producto.categoria,
    unidadMedida: producto.unidadMedida,
    unidadesContenidas: obtenerUnidadesContenidas(producto),
    precioCompra: Number(producto.precioCompra),
    precioVenta: Number(producto.precioVenta),
    stock: Number(producto.stock),
    stockMinimo: Number(producto.stockMinimo),
    activo: producto.activo,
  }
}

export async function getProductos(): Promise<Producto[]> {
  const { data } = await api.get<ProductoBackend[]>('/productos')
  return data.map(convertirProducto)
}

export async function createProducto(
  datos: Omit<Producto, 'id'> & { monedaId?: string },
): Promise<Producto> {
  const { data } = await api.post<ProductoBackend>(
    '/productos',
    datos,
  )
  return convertirProducto(data)
}

// El stock se modifica desde compras y movimientos,
// no desde la edición normal del producto.
export async function updateProducto(
  id: string,
  datos: Partial<Omit<Producto, 'id' | 'stock'>>,
): Promise<Producto> {
  const { data } = await api.patch<ProductoBackend>(
    `/productos/${id}`,
    datos,
  )
  return convertirProducto(data)
}

export async function deleteProducto(id: string): Promise<void> {
  await api.delete(`/productos/${id}`)
}

// ==========================================
// CATEGORÍAS DEL INVENTARIO
// ==========================================

export interface CategoriaBackend {
  _id: string
  nombre: string
  descripcion: string
  activa: boolean
  createdAt?: string
  updatedAt?: string
}

export interface CategoriaNueva {
  nombre: string
  descripcion: string
  activa: boolean
}

export async function getCategorias(): Promise<CategoriaBackend[]> {
  const { data } = await api.get<CategoriaBackend[]>('/categorias')
  return data
}

export async function getCategoria(
  id: string,
): Promise<CategoriaBackend> {
  const { data } = await api.get<CategoriaBackend>(
    `/categorias/${id}`,
  )
  return data
}

export async function createCategoria(
  datos: CategoriaNueva,
): Promise<CategoriaBackend> {
  const { data } = await api.post<CategoriaBackend>(
    '/categorias',
    datos,
  )
  return data
}

export async function updateCategoria(
  id: string,
  datos: Partial<CategoriaNueva>,
): Promise<CategoriaBackend> {
  const { data } = await api.patch<CategoriaBackend>(
    `/categorias/${id}`,
    datos,
  )
  return data
}

export async function deleteCategoria(id: string): Promise<void> {
  await api.delete(`/categorias/${id}`)
}

// ==========================================
// MOVIMIENTOS
// ==========================================

export type TipoMovimiento = 'entrada' | 'salida'

export interface ProductoMovimientoBackend {
  _id: string
  codigo: string
  nombre: string
  categoria: string
  unidadMedida: string
  unidadesContenidas?: number
}

export interface MovimientoBackend {
  _id: string
  producto: ProductoMovimientoBackend
  tipo: TipoMovimiento
  cantidad: number
  stockAnterior: number
  stockResultante: number
  motivo: string
  fechaMovimiento: string
  createdAt?: string
  updatedAt?: string
}

export interface MovimientoNuevo {
  producto: string
  tipo: TipoMovimiento
  cantidad: number
  motivo?: string
}

export interface MovimientoActualizado {
  motivo?: string
}

export interface FiltrosMovimientos {
  producto?: string
  tipo?: TipoMovimiento
  fechaDesde?: string
  fechaHasta?: string
}

export async function getMovimientos(
  filtros?: FiltrosMovimientos,
): Promise<MovimientoBackend[]> {
  const { data } = await api.get<MovimientoBackend[]>(
    '/movimientos',
    { params: filtros },
  )
  return data
}

export async function getMovimientoPorId(
  id: string,
): Promise<MovimientoBackend> {
  const { data } = await api.get<MovimientoBackend>(
    `/movimientos/${id}`,
  )
  return data
}

export async function createMovimiento(
  datos: MovimientoNuevo,
): Promise<MovimientoBackend> {
  const { data } = await api.post<MovimientoBackend>(
    '/movimientos',
    datos,
  )
  return data
}

export async function updateMovimiento(
  id: string,
  datos: MovimientoActualizado,
): Promise<MovimientoBackend> {
  const { data } = await api.patch<MovimientoBackend>(
    `/movimientos/${id}`,
    datos,
  )
  return data
}

export async function deleteMovimiento(id: string): Promise<void> {
  await api.delete(`/movimientos/${id}`)
}

// ==========================================
// COMPRAS
// ==========================================

export interface CompraProductoBackend {
  _id: string
  codigo: string
  nombre: string
  categoria: string
  unidadMedida: string
  unidadesContenidas?: number
}

export interface CompraMonedaBackend {
  _id: string
  tipoMoneda: string
}

export interface CompraBackend {
  _id: string
  producto: CompraProductoBackend
  cantidad: number
  unidadesContenidas?: number
  precioUnitario: number
  total: number
  moneda: CompraMonedaBackend
  monedaCodigo: string
  proveedor: string
  fechaCompra: string
  observaciones: string
  createdAt?: string
  updatedAt?: string
}

export interface CompraNueva {
  productoId: string
  cantidad: number
  precioUnitario: number
  monedaId: string
  proveedor?: string
  fechaCompra?: string
  observaciones?: string
}

export async function getCompras(): Promise<CompraBackend[]> {
  // Se agrega un parámetro único para que el navegador no reutilice
  // una respuesta cacheada: las compras deben leerse siempre frescas.
  const { data } = await api.get<CompraBackend[]>('/compras', {
    params: { _t: Date.now() },
  })
  return data
}

export async function getCompra(
  id: string,
): Promise<CompraBackend> {
  const { data } = await api.get<CompraBackend>(
    `/compras/${id}`,
  )
  return data
}

export async function createCompra(
  datos: CompraNueva,
): Promise<CompraBackend> {
  const { data } = await api.post<CompraBackend>(
    '/compras',
    datos,
  )
  return data
}

export async function updateCompra(
  id: string,
  datos: Partial<CompraNueva>,
): Promise<CompraBackend> {
  const { data } = await api.patch<CompraBackend>(
    `/compras/${id}`,
    datos,
  )
  return data
}

export async function deleteCompra(id: string): Promise<void> {
  await api.delete(`/compras/${id}`)
}

// ==========================================
// RESUMEN FINANCIERO
// ==========================================

export interface MovimientoFinancieroBackend {
  _id: string
  tipo: 'Ingreso' | 'Gasto'
  fecha: string
  descripcion: string
  moneda: string
  importe: number
  origen: 'cita' | 'compra'
  origenId: string
  origenEliminado?: boolean
}

// Libro financiero persistente: no depende de que las citas o compras
// sigan existiendo, por lo que el historial no se pierde al borrarlas.
export async function getMovimientosFinancieros(): Promise<
  MovimientoFinancieroBackend[]
> {
  const { data } = await api.get<MovimientoFinancieroBackend[]>(
    '/finanzas',
    { params: { _t: Date.now() } },
  )
  return data
}
