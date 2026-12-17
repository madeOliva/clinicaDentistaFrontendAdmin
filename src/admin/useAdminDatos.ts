
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  getServicios,
  getMonedas,
  getClientes,
  getCitas,
  getCompras,
  getDiasInhabilitados,
  createServicio,
  updateServicio,
  deleteServicio,
  createCliente,
  updateCliente,
  deleteCliente,
  crearCita,
  deleteCita,
  updateCita,
  crearDiaInhabilitado,
  eliminarDiaInhabilitado,
  createMoneda,
  updateMoneda,
  deleteMoneda,
  realizarCita,
  registrarPagoCita as registrarPagoCitaApi,
  iniciarSesionBackend,
  cerrarSesionBackend,
  getUsuarios,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  AUTH_TOKEN_KEY,
  SESION_EXPIRADA_EVENTO,
} from '../api'

import type {
  CitaBackend,
  CitaNueva,
  CitaActualizacion,
  ClienteBackend,
  ClienteNuevo,
  CompraBackend,
  DiaInhabilitadoBackend,
  MonedaBackend,
  ServicioBackend,
  UsuarioBackend,
  UsuarioNuevo,
  UsuarioActualizacion,
  UsuarioSesion,
  ModuloUsuario,
} from '../api'

import type { Servicio } from '../types'

import type {
  ModalResultado,
  Seccion,
} from './admin'

export function useAdminDatos() {
  // La sesión no se restaura automáticamente: cada vez que se entra
  // a la administración se debe iniciar sesión de nuevo.
  const [autenticado, setAutenticado] = useState(false)
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null)
  const [seccion, setSeccion] = useState<Seccion>('dashboard')

  const esAdmin = usuario?.role === 'admin'

  const vistaPermitida = useCallback((s: Seccion): boolean => {
    if (esAdmin) return true
    if (s === 'notificaciones') return true
    if (s === 'usuarios') return false
    const permisos = (usuario?.permisos ?? []) as ModuloUsuario[]
    return permisos.includes(s as ModuloUsuario)
  }, [esAdmin, usuario])

  useEffect(() => {
    if (autenticado && !vistaPermitida(seccion)) {
      const permisos = (usuario?.permisos ?? []) as ModuloUsuario[]
      const fallback = (permisos[0] as Seccion) ?? 'notificaciones'
      setSeccion(fallback)
    }
  }, [autenticado, seccion, vistaPermitida, usuario])

  const [servicios, setServicios] = useState<Servicio[]>([])
  const [serviciosBackend, setServiciosBackend] = useState<ServicioBackend[]>([])
  const [monedas, setMonedas] = useState<MonedaBackend[]>([])
  const [clientes, setClientes] = useState<ClienteBackend[]>([])
  const [citas, setCitas] = useState<CitaBackend[]>([])
  const [compras, setCompras] = useState<CompraBackend[]>([])
  const [diasInhabilitados, setDiasInhabilitados] = useState<DiaInhabilitadoBackend[]>([])

  const [usuarios, setUsuarios] = useState<UsuarioBackend[]>([])
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false)
  const [errorUsuarios, setErrorUsuarios] = useState('')

  const [diaModal, setDiaModal] = useState<{
    fecha: string
    inhabilitado: boolean
  } | null>(null)

  const [guardandoDia, setGuardandoDia] = useState(false)
  const [datosCargados, setDatosCargados] = useState(false)
  const [cargandoDashboard, setCargandoDashboard] = useState(false)
  const [errorDashboard, setErrorDashboard] = useState('')
  const [revisionDashboard, setRevisionDashboard] = useState(0)

  const [modalConfig, setModalConfig] = useState<ModalResultado | null>(null)

  const fechasInhabilitadas = useMemo(
    () => new Set(diasInhabilitados.map((d) => d.fecha.slice(0, 10))),
    [diasInhabilitados]
  )

  // Al entrar a la administración se descarta cualquier token previo
  // para obligar a pasar por el login. Además se escucha el evento de
  // sesión expirada emitido por el interceptor de axios.
  useEffect(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY)

    const manejarSesionExpirada = () => {
      setAutenticado(false)
      setSeccion('dashboard')
    }

    window.addEventListener(SESION_EXPIRADA_EVENTO, manejarSesionExpirada)

    return () => {
      window.removeEventListener(
        SESION_EXPIRADA_EVENTO,
        manejarSesionExpirada,
      )
    }
  }, [])

  const revisar = useCallback(() => {
    setRevisionDashboard((prev) => prev + 1)
  }, [])

  // ==========================================
  // USUARIOS
  // ==========================================

  const cargarUsuarios = useCallback(async () => {
    setCargandoUsuarios(true)
    setErrorUsuarios('')

    try {
      const data = await getUsuarios()
      setUsuarios(data)
    } catch (error: any) {
      setErrorUsuarios(
        error.response?.data?.message ??
        'No se pudieron cargar los usuarios.',
      )
    } finally {
      setCargandoUsuarios(false)
    }
  }, [])

  // Crear usuario
  const agregarUsuario = useCallback(
    async (datos: UsuarioNuevo) => {
      await createUsuario(datos)
      await cargarUsuarios()
    },
    [cargarUsuarios],
  )

  // Editar usuario
  const modificarUsuario = useCallback(
    async (id: string, datos: UsuarioActualizacion) => {
      await updateUsuario(id, datos)
      await cargarUsuarios()
    },
    [cargarUsuarios],
  )

  // Eliminar usuario
  const eliminarUsuario = useCallback(
    async (id: string) => {
      await deleteUsuario(id)
      await cargarUsuarios()
    },
    [cargarUsuarios],
  )

  // ==========================================
  // CARGAR DATOS DEL BACKEND
  // ==========================================

  useEffect(() => {
    if (!autenticado) return

    let activo = true

    async function cargarDatos() {
      try {
        const [serviciosRes, monedasRes, clientesRes, citasRes, comprasRes, diasRes] =
          await Promise.allSettled([
            getServicios(),
            getMonedas(),
            getClientes(),
            getCitas(),
            getCompras(),
            getDiasInhabilitados(),
          ])

        if (!activo) return

        const serviciosData =
          serviciosRes.status === 'fulfilled' ? serviciosRes.value : null
        const monedasData =
          monedasRes.status === 'fulfilled' ? monedasRes.value : null
        const clientesData =
          clientesRes.status === 'fulfilled' ? clientesRes.value : null
        const citasData = citasRes.status === 'fulfilled' ? citasRes.value : null
        const comprasData =
          comprasRes.status === 'fulfilled' ? comprasRes.value : null
        const diasData = diasRes.status === 'fulfilled' ? diasRes.value : null

        const todasFallaron = [serviciosRes, monedasRes, clientesRes, citasRes, comprasRes, diasRes]
          .every((r) => r.status === 'rejected')

        if (todasFallaron) {
          setErrorDashboard('No se pudo conectar con el backend.')
          return
        }

        if (monedasData) setMonedas(monedasData)

        if (serviciosData) {
          const monedasFuente = monedasData ?? []
          const monedaPorId = new Map(
            monedasFuente.map((m) => [m._id, m.tipoMoneda])
          )

          setServiciosBackend(serviciosData)
          setServicios(
            serviciosData.map((s) => {
              const moneda =
                typeof s.monedaServicio === 'string'
                  ? (monedaPorId.get(s.monedaServicio) ?? s.monedaServicio ?? '')
                  : (s.monedaServicio?.tipoMoneda ?? '')

              return {
                id: s._id,
                nombre: s.nombreServicio,
                descripcion: s.descripcionServicio,
                precio: s.precioServicio,
                moneda,
                disponible: s.disponible !== false,

                materiales: (s.materiales ?? []).map((m) => {
                  const producto =
                    typeof m.producto === 'string'
                      ? null
                      : m.producto

                  return {
                    producto: producto?._id ?? (m.producto as string),
                    nombre: producto?.nombre,
                    codigo: producto?.codigo,
                    unidadMedida: producto?.unidadMedida,
                    cantidad: m.cantidad,
                  }
                }),
              }
            })
          )
        }

        if (clientesData) setClientes(clientesData)
        if (citasData) setCitas(citasData)
        if (comprasData) setCompras(comprasData)
        if (diasData) setDiasInhabilitados(diasData)

        setDatosCargados(true)
        setErrorDashboard('')
      } catch {
        if (activo) {
          setErrorDashboard('No se pudo conectar con el backend.')
        }
      } finally {
        if (activo) {
          setCargandoDashboard(false)
        }
      }
    }

    setCargandoDashboard(true)

    cargarDatos()

    const intervalo = setInterval(cargarDatos, 10000)

    return () => {
      activo = false
      clearInterval(intervalo)
    }
  }, [autenticado, revisionDashboard])

  // ==========================================
  // AUTENTICACIÓN CON EL BACKEND
  // ==========================================

  const iniciarSesion = useCallback(
    async (nombre: string, contraseña: string): Promise<void> => {
      const respuesta = await iniciarSesionBackend({
        nombre,
        password: contraseña,
      })

      if (!respuesta.access_token) {
        throw new Error('El servidor no devolvió un token de acceso.')
      }

      localStorage.setItem(AUTH_TOKEN_KEY, respuesta.access_token)
      setUsuario({
        ...(respuesta.user ?? {}),
        nombre: respuesta.user?.nombre || nombre,
      })
      setAutenticado(true)
    },
    []
  )

  const cerrarSesion = useCallback(async () => {
    // Intenta cerrar la sesión en el backend y, en cualquier caso,
    // limpia el token y los datos locales.
    await cerrarSesionBackend()

    localStorage.removeItem(AUTH_TOKEN_KEY)

    setAutenticado(false)
    setUsuario(null)
    setSeccion('dashboard')

    setServicios([])
    setServiciosBackend([])
    setMonedas([])
    setClientes([])
    setCitas([])
    setCompras([])
    setDiasInhabilitados([])
    setUsuarios([])
    setDatosCargados(false)
    setErrorDashboard('')
    setErrorUsuarios('')
    setModalConfig(null)
    setDiaModal(null)
  }, [])

  // ==========================================
  // MONEDAS
  // ==========================================

  const idMoneda = useCallback(
    (moneda: string) =>
      monedas.find((m) => m.tipoMoneda === moneda)?._id,
    [monedas]
  )

  const agregarMoneda = useCallback(async (nombre: string) => {
    await createMoneda({ tipoMoneda: nombre })
    revisar()
  }, [revisar])

  const modificarMoneda = useCallback(
    async (id: string, nombre: string) => {
      await updateMoneda(id, { tipoMoneda: nombre })
      revisar()
    },
    [revisar]
  )

  const eliminarMoneda = useCallback(
    async (id: string) => {
      await deleteMoneda(id)
      revisar()
    },
    [revisar]
  )

  // ==========================================
  // SERVICIOS
  // ==========================================

  const agregarServicio = useCallback(
    async (s: Omit<Servicio, 'id'>) => {
      const monedaServicio = idMoneda(s.moneda)

      if (!monedaServicio) {
        throw new Error('Moneda no válida')
      }

      await createServicio({
        nombreServicio: s.nombre,
        descripcionServicio: s.descripcion,
        precioServicio: s.precio,
        monedaServicio,
        disponible: s.disponible,
        materiales: (s.materiales ?? []).map((m) => ({
          producto: m.producto,
          cantidad: Number(m.cantidad),
        })),
      })

      revisar()
    },
    [idMoneda, revisar]
  )

  const modificarServicio = useCallback(
    async (s: Servicio) => {
      const monedaServicio = idMoneda(s.moneda)

      if (!monedaServicio) {
        throw new Error('Moneda no válida')
      }

      await updateServicio(s.id, {
        nombreServicio: s.nombre,
        descripcionServicio: s.descripcion,
        precioServicio: s.precio,
        monedaServicio,
        disponible: s.disponible,
        materiales: (s.materiales ?? []).map((m) => ({
          producto: m.producto,
          cantidad: Number(m.cantidad),
        })),
      })

      revisar()
    },
    [idMoneda, revisar]
  )

  const eliminarServicio = useCallback(
    async (id: string) => {
      await deleteServicio(id)
      revisar()
    },
    [revisar]
  )

  // ==========================================
  // CLIENTES
  // ==========================================

  const registrarCliente = useCallback(
    async (datos: ClienteNuevo) => {
      await createCliente(datos)
      revisar()
    },
    [revisar]
  )

  const modificarCliente = useCallback(
    async (id: string, datos: Partial<ClienteNuevo>) => {
      await updateCliente(id, datos)
      revisar()
    },
    [revisar]
  )

  const eliminarCliente = useCallback(
    async (id: string) => {
      await deleteCliente(id)
      revisar()
    },
    [revisar]
  )

  // ==========================================
  // CITAS
  // ==========================================

  const registrarCita = useCallback(
    async (cita: CitaNueva) => {
      await crearCita(cita)
      revisar()
    },
    [revisar]
  )

  const eliminarCita = useCallback(
    async (id: string) => {
      await deleteCita(id)
      revisar()
    },
    [revisar]
  )

  const modificarCita = useCallback(
    async (id: string, datos: CitaActualizacion) => {
      await updateCita(id, datos)
      revisar()
    },
    [revisar]
  )

  // Marcar una cita como realizada.
  // El backend descuenta los materiales y guarda su historial.
  const realizarCitaAdmin = useCallback(
    async (id: string) => {
      await realizarCita(id)
      revisar()
    },
    [revisar]
  )

  // Registrar el importe realmente cobrado por una cita realizada.
  const registrarPagoCita = useCallback(
    async (id: string, precioCobrado: number) => {
      await registrarPagoCitaApi(id, precioCobrado)
      revisar()
    },
    [revisar]
  )

  // ==========================================
  // DÍAS INHABILITADOS
  // ==========================================

  const abrirModalDia = useCallback(
    (fecha: string) => {
      setDiaModal({
        fecha,
        inhabilitado: fechasInhabilitadas.has(fecha),
      })
    },
    [fechasInhabilitadas]
  )

  const confirmarModalDia = useCallback(async () => {
    if (!diaModal) return

    setGuardandoDia(true)

    try {
      if (diaModal.inhabilitado) {
        const ids = diasInhabilitados
          .filter((d) => d.fecha.slice(0, 10) === diaModal.fecha)
          .map((d) => d._id)

        for (const id of ids) {
          await eliminarDiaInhabilitado(id)
        }
      } else {
        await crearDiaInhabilitado(diaModal.fecha)
      }

      const data = await getDiasInhabilitados()

      setDiasInhabilitados(data)
      setDiaModal(null)
    } catch {
      setModalConfig({
        tipo: 'error',
        titulo: 'No se pudo actualizar el día',
        mensaje: 'No se pudo conectar con el backend. Inténtalo de nuevo.',
      })
    } finally {
      setGuardandoDia(false)
    }
  }, [diaModal, diasInhabilitados])

  // ==========================================
  // DATOS DISPONIBLES PARA EL ADMINISTRADOR
  // ==========================================

  return {
    autenticado,
    usuario,
    iniciarSesion,
    cerrarSesion,

    seccion,
    setSeccion,

    servicios,
    serviciosBackend,

    usuarios,
    cargandoUsuarios,
    errorUsuarios,
    cargarUsuarios,
    agregarUsuario,
    modificarUsuario,
    eliminarUsuario,
    monedas,
    clientes,
    citas,
    compras,
    diasInhabilitados,
    fechasInhabilitadas,

    cargandoDashboard,
    errorDashboard,
    datosCargados,
    revisar,

    agregarServicio,
    modificarServicio,
    eliminarServicio,

    agregarMoneda,
    modificarMoneda,
    eliminarMoneda,

    registrarCliente,
    modificarCliente,
    eliminarCliente,

    registrarCita,
    modificarCita,
    eliminarCita,

    realizarCita: realizarCitaAdmin,
    registrarPagoCita,

    diaModal,
    guardandoDia,
    abrirModalDia,
    confirmarModalDia,
    setDiaModal,

    modalConfig,
    setModalConfig,
  }
}
