import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'
import TablaAcciones from '../components/TablaAcciones'
import {
  createHistoria as crearHistoriaApi,
  deleteHistoria as eliminarHistoriaApi,
  getHistorias,
  updateHistoria as actualizarHistoriaApi,
} from '../api'
import type { ClienteBackend, HistoriaClinicaBackend } from '../api'
import { mensajeErrorApi } from './borrarEnLote'
import HistoriaEstomatologia from './historias/HistoriaEstomatologia'
import HistoriaOrtodoncia from './historias/HistoriaOrtodoncia'
import {
  TIPOS_HISTORIA,
  estomatologiaVacia,
  ortodonciaVacia,
} from './historias/tipos'
import type {
  EstomatologiaDatos,
  HistoriaClinica,
  OrtodonciaDatos,
  TipoHistoria,
} from './historias/tipos'
import {
  datosConCliente,
  nombreCliente,
  normalizarDatos,
} from './historias/cliente'
import './historias/historias.css'

const HISTORIAS_POR_PAGINA = 8

// Convierte la historia que devuelve el backend al modelo que usa el formulario.
function convertirHistoria(h: HistoriaClinicaBackend): HistoriaClinica | null {
  const clienteDatos =
    h.cliente && typeof h.cliente === 'object' ? h.cliente : null
  const clienteId =
    clienteDatos?._id ?? (typeof h.cliente === 'string' ? h.cliente : '')

  const base = {
    id: h._id,
    clienteId,
    cliente: clienteDatos ? nombreCliente(clienteDatos) : '',
    clienteDatos,
    creadaEn: h.createdAt ?? new Date().toISOString(),
    actualizadaEn: h.updatedAt,
  }

  if (h.tipo === 'Estomatología') {
    return {
      ...base,
      tipo: 'Estomatología',
      datos: normalizarDatos('Estomatología', h.datos),
    }
  }

  if (h.tipo === 'Ortodoncia') {
    return {
      ...base,
      tipo: 'Ortodoncia',
      datos: normalizarDatos('Ortodoncia', h.datos),
    }
  }

  return null
}

// Agrega al formulario los datos del cliente que aún no estén guardados en la historia.
function hidratarHistoria(
  h: HistoriaClinica,
  cliente: ClienteBackend | null,
): HistoriaClinica {
  if (h.tipo === 'Estomatología') {
    return { ...h, datos: datosConCliente('Estomatología', h.datos, cliente) }
  }

  return { ...h, datos: datosConCliente('Ortodoncia', h.datos, cliente) }
}

function clienteDeHistoria(
  h: HistoriaClinica,
  clientesPorId: Map<string, ClienteBackend>,
): ClienteBackend | null {
  return clientesPorId.get(h.clienteId) ?? h.clienteDatos ?? null
}

function nombreDeHistoria(
  h: HistoriaClinica,
  clientesPorId: Map<string, ClienteBackend>,
): string {
  const cliente = clienteDeHistoria(h, clientesPorId)
  return cliente ? nombreCliente(cliente) : h.cliente || 'Cliente no disponible'
}

interface FilaCliente {
  clave: string
  clienteId: string
  nombre: string
  ci: string
  estomatologia: HistoriaClinica | null
  ortodoncia: HistoriaClinica | null
}

interface SeleccionNueva {
  clienteId: string
  tipo: '' | TipoHistoria
}

export default function HistoriasClinicasView({
  clientes,
  onMostrarModal,
}: {
  clientes: ClienteBackend[]
  onMostrarModal: (tipo: 'exito' | 'error', titulo: string, mensaje: string) => void
}) {
  const [historias, setHistorias] = useState<HistoriaClinica[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [mostrarSeleccion, setMostrarSeleccion] = useState(false)
  const [seleccion, setSeleccion] = useState<SeleccionNueva>({ clienteId: '', tipo: '' })
  const [creando, setCreando] = useState(false)
  const [historiaAbierta, setHistoriaAbierta] = useState<HistoriaClinica | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [hayCambios, setHayCambios] = useState(false)
  const [historiaAEliminar, setHistoriaAEliminar] = useState<HistoriaClinica | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const [pagina, setPagina] = useState(0)
  const tablaRef = useRef<HTMLTableElement>(null)
  const historiaAbiertaRef = useRef<HistoriaClinica | null>(null)
  const clientesPorIdRef = useRef<Map<string, ClienteBackend>>(new Map())
  const guardandoRef = useRef(false)

  const cargarHistorias = useCallback(async () => {
    setCargando(true)
    setErrorCarga('')

    try {
      const data = await getHistorias()
      const convertidas = data
        .map(convertirHistoria)
        .filter((h): h is HistoriaClinica => h !== null)

      setHistorias(convertidas)
    } catch (error) {
      setErrorCarga(
        mensajeErrorApi(error, 'No se pudieron cargar las historias clínicas.'),
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargarHistorias()
  }, [cargarHistorias])

  const clientesPorId = useMemo(
    () => new Map(clientes.map((c) => [c._id, c])),
    [clientes],
  )

  useEffect(() => {
    clientesPorIdRef.current = clientesPorId
  }, [clientesPorId])

  const abrirEnModal = useCallback((hidratada: HistoriaClinica) => {
    historiaAbiertaRef.current = hidratada
    setHistoriaAbierta(hidratada)
    setHayCambios(false)
  }, [])

  const cerrarModal = useCallback(() => {
    historiaAbiertaRef.current = null
    setHistoriaAbierta(null)
    setHayCambios(false)
  }, [])

  // Avisa antes de cerrar o recargar la pestaña si hay cambios sin guardar.
  useEffect(() => {
    if (!hayCambios) return

    function advertirSalida(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = ''
    }

    window.addEventListener('beforeunload', advertirSalida)
    return () => window.removeEventListener('beforeunload', advertirSalida)
  }, [hayCambios])

  // Tipos de historia que ya tiene cada cliente (máximo una de cada tipo).
  const historiasPorCliente = useMemo(() => {
    const mapa = new Map<string, Set<TipoHistoria>>()

    for (const h of historias) {
      if (!h.clienteId) continue

      let tipos = mapa.get(h.clienteId)
      if (!tipos) {
        tipos = new Set<TipoHistoria>()
        mapa.set(h.clienteId, tipos)
      }
      tipos.add(h.tipo)
    }

    return mapa
  }, [historias])

  // Una fila por cliente con sus historias de Estomatología y Ortodoncia.
  const filas = useMemo<FilaCliente[]>(() => {
    const mapa = new Map<string, FilaCliente>()

    for (const h of historias) {
      const cliente = clienteDeHistoria(h, clientesPorId)
      const clave = h.clienteId || h.id
      let fila = mapa.get(clave)

      if (!fila) {
        fila = {
          clave,
          clienteId: h.clienteId,
          nombre: cliente
            ? nombreCliente(cliente)
            : h.cliente || 'Cliente no disponible',
          ci: cliente?.ci ?? '',
          estomatologia: null,
          ortodoncia: null,
        }
        mapa.set(clave, fila)
      }

      if (h.tipo === 'Estomatología' && !fila.estomatologia) fila.estomatologia = h
      if (h.tipo === 'Ortodoncia' && !fila.ortodoncia) fila.ortodoncia = h
    }

    return [...mapa.values()].sort(
      (a, b) =>
        a.nombre.localeCompare(b.nombre, 'es') || a.ci.localeCompare(b.ci),
    )
  }, [historias, clientesPorId])

  useEffect(() => {
    setPagina(0)
  }, [filas.length])

  const totalPaginas = Math.max(1, Math.ceil(filas.length / HISTORIAS_POR_PAGINA))
  const paginaSegura = Math.min(pagina, totalPaginas - 1)
  const inicio = paginaSegura * HISTORIAS_POR_PAGINA
  const filasVisibles = filas.slice(inicio, inicio + HISTORIAS_POR_PAGINA)

  const clientesOrdenados = useMemo(
    () =>
      [...clientes].sort(
        (a, b) =>
          nombreCliente(a).localeCompare(nombreCliente(b), 'es') ||
          a.ci.localeCompare(b.ci),
      ),
    [clientes],
  )

  const clientesDisponibles = useMemo(
    () =>
      clientesOrdenados.filter(
        (c) => (historiasPorCliente.get(c._id)?.size ?? 0) < TIPOS_HISTORIA.length,
      ),
    [clientesOrdenados, historiasPorCliente],
  )

  const existentesSeleccion = seleccion.clienteId
    ? historiasPorCliente.get(seleccion.clienteId)
    : undefined
  const tiposDisponibles = TIPOS_HISTORIA.filter(
    (tipo) => !existentesSeleccion?.has(tipo),
  )

  const clienteAbierto = historiaAbierta
    ? clienteDeHistoria(historiaAbierta, clientesPorId)
    : null
  const nombreAbierto = historiaAbierta
    ? clienteAbierto
      ? nombreCliente(clienteAbierto)
      : historiaAbierta.cliente || 'Cliente no disponible'
    : ''
  const ciAbierto = clienteAbierto?.ci ?? ''

  function abrirSeleccion() {
    setSeleccion({ clienteId: '', tipo: '' })
    setMostrarSeleccion(true)
  }

  function cerrarSeleccion() {
    if (creando) return
    setMostrarSeleccion(false)
    setSeleccion({ clienteId: '', tipo: '' })
  }

  function cambiarClienteSeleccion(clienteId: string) {
    const existentes = historiasPorCliente.get(clienteId)
    setSeleccion((prev) => ({
      clienteId,
      tipo: prev.tipo && !existentes?.has(prev.tipo) ? prev.tipo : '',
    }))
  }

  async function crearHistoriaPara(clienteId: string, tipo: TipoHistoria) {
    if (creando) return

    const cliente = clientesPorId.get(clienteId) ?? null

    if (!cliente) {
      onMostrarModal(
        'error',
        'No se pudo crear la historia clínica',
        'El cliente seleccionado ya no está disponible.',
      )
      return
    }

    let datos: EstomatologiaDatos | OrtodonciaDatos

    if (tipo === 'Estomatología') {
      datos = datosConCliente('Estomatología', estomatologiaVacia(), cliente)
    } else {
      datos = datosConCliente('Ortodoncia', ortodonciaVacia(), cliente)
    }

    setCreando(true)

    try {
      const creada = await crearHistoriaApi({
        cliente: clienteId,
        tipo,
        datos: { ...datos },
      })
      const convertida = convertirHistoria(creada)

      if (!convertida) {
        throw new Error('La respuesta del servidor no es una historia clínica válida.')
      }

      setHistorias((prev) => [
        convertida,
        ...prev.filter((h) => h.id !== convertida.id),
      ])
      setMostrarSeleccion(false)
      setSeleccion({ clienteId: '', tipo: '' })
      abrirEnModal(hidratarHistoria(convertida, cliente))
    } catch (error) {
      onMostrarModal(
        'error',
        'No se pudo crear la historia clínica',
        mensajeErrorApi(error, 'Ocurrió un error al crear la historia clínica.'),
      )
      setSeleccion((prev) => ({ ...prev, tipo: '' }))
      void cargarHistorias()
    } finally {
      setCreando(false)
    }
  }

  function enviarSeleccion(e: FormEvent) {
    e.preventDefault()
    if (!seleccion.clienteId || !seleccion.tipo) return
    void crearHistoriaPara(seleccion.clienteId, seleccion.tipo)
  }

  function abrirHistoria(h: HistoriaClinica) {
    const cliente = clienteDeHistoria(h, clientesPorId)
    abrirEnModal(hidratarHistoria(h, cliente))
  }

  function actualizarDatos(datos: EstomatologiaDatos | OrtodonciaDatos) {
    const prev = historiaAbiertaRef.current
    if (!prev) return

    const siguiente = { ...prev, datos } as HistoriaClinica
    historiaAbiertaRef.current = siguiente
    setHistoriaAbierta(siguiente)
    setHayCambios(true)
  }

  // Cierra el modal descartando los cambios que no se hayan guardado.
  function descartarYCerrar() {
    if (guardandoRef.current) return
    cerrarModal()
  }

  // Único punto de guardado: el botón «Guardar historia».
  async function guardarHistoria() {
    if (guardandoRef.current) return

    const h = historiaAbiertaRef.current
    if (!h) return

    guardandoRef.current = true
    setGuardando(true)

    try {
      const guardada = await actualizarHistoriaApi(
        h.id,
        h.datos as unknown as Record<string, unknown>,
      )
      const convertida = convertirHistoria(guardada)
      const cliente = clienteDeHistoria(h, clientesPorIdRef.current)
      const actualizada = convertida ? hidratarHistoria(convertida, cliente) : h

      setHistorias((prev) =>
        prev.map((item) => (item.id === h.id ? actualizada : item)),
      )

      const nombre = nombreDeHistoria(h, clientesPorIdRef.current)
      cerrarModal()
      onMostrarModal(
        'exito',
        'Historia guardada',
        `La historia clínica de ${nombre} se guardó correctamente.`,
      )
    } catch (error) {
      onMostrarModal(
        'error',
        'No se pudo guardar la historia',
        mensajeErrorApi(
          error,
          'Ocurrió un error al guardar la historia clínica. Los cambios siguen abiertos.',
        ),
      )
    } finally {
      guardandoRef.current = false
      setGuardando(false)
    }
  }

  async function confirmarEliminar() {
    const h = historiaAEliminar
    if (!h || eliminando) return

    setEliminando(true)

    try {
      await eliminarHistoriaApi(h.id)
      setHistorias((prev) => prev.filter((item) => item.id !== h.id))
      setHistoriaAEliminar(null)
      onMostrarModal(
        'exito',
        'Historia eliminada',
        'La historia clínica se eliminó correctamente.',
      )
    } catch (error) {
      onMostrarModal(
        'error',
        'No se pudo eliminar la historia',
        mensajeErrorApi(error, 'Ocurrió un error al eliminar la historia clínica.'),
      )
    } finally {
      setEliminando(false)
    }
  }

  return (
    <div className="admin-seccion">
      <div className="admin-section-header">
        <div>
          <h2>Historias Clínicas</h2>
          <p className="page-subtitle">
            Administra las historias clínicas de Estomatología y Ortodoncia de cada paciente.
          </p>
        </div>
        <TablaAcciones
          tablaRef={tablaRef}
          nombre="Historias Clínicas"
          accionPrincipal={
            <button className="btn btn-primary" onClick={abrirSeleccion}>
              + Agregar historia
            </button>
          }
        />
      </div>

      {/* Modal para elegir cliente y tipo de historia */}
      {mostrarSeleccion && (
        <div className="modal-overlay" onClick={cerrarSeleccion}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Agregar historia clínica</h2>
              <button
                type="button"
                className="modal-close"
                onClick={cerrarSeleccion}
                disabled={creando}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={enviarSeleccion}>
              <div className="campo">
                <label htmlFor="hc-cliente">Cliente</label>
                <select
                  id="hc-cliente"
                  required
                  value={seleccion.clienteId}
                  disabled={creando}
                  onChange={(e) => cambiarClienteSeleccion(e.target.value)}
                >
                  <option value="" disabled>
                    {clientes.length === 0
                      ? 'No hay clientes registrados'
                      : clientesDisponibles.length === 0
                        ? 'Todos los clientes ya tienen ambas historias'
                        : 'Selecciona un cliente'}
                  </option>
                  {clientesDisponibles.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.ci} – {nombreCliente(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label htmlFor="hc-tipo">Historia clínica</label>
                <select
                  id="hc-tipo"
                  required
                  value={seleccion.tipo}
                  disabled={!seleccion.clienteId || tiposDisponibles.length === 0 || creando}
                  onChange={(e) =>
                    setSeleccion({
                      ...seleccion,
                      tipo: e.target.value as '' | TipoHistoria,
                    })
                  }
                >
                  <option value="" disabled>
                    {!seleccion.clienteId
                      ? 'Selecciona primero un cliente'
                      : tiposDisponibles.length === 0
                        ? 'Este cliente ya tiene ambas historias'
                        : 'Selecciona un tipo'}
                  </option>
                  {seleccion.clienteId &&
                    tiposDisponibles.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-buttons">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!seleccion.clienteId || !seleccion.tipo || creando}
                >
                  {creando ? 'Agregando…' : 'Agregar'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={cerrarSeleccion}
                  disabled={creando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal con la historia clínica completa en un solo formulario */}
      {historiaAbierta && (
        <div className="modal-overlay">
          <div
            className="hc-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Historia clínica de ${nombreAbierto}`}
          >
            <div className="hc-modal-header">
              <div>
                <h2>Historia Clínica de {historiaAbierta.tipo}</h2>
                <p className="hc-modal-cliente">
                  {nombreAbierto}
                  {ciAbierto ? ` · CI ${ciAbierto}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={descartarYCerrar}
                disabled={guardando}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <div className="hc-modal-scroll">
              {historiaAbierta.tipo === 'Estomatología' ? (
                <HistoriaEstomatologia
                  datos={historiaAbierta.datos}
                  onCambiar={(campo, valor) =>
                    actualizarDatos({
                      ...historiaAbierta.datos,
                      [campo]: valor,
                    })
                  }
                />
              ) : (
                <HistoriaOrtodoncia
                  datos={historiaAbierta.datos}
                  onCambiar={(campo, valor) =>
                    actualizarDatos({
                      ...historiaAbierta.datos,
                      [campo]: valor,
                    })
                  }
                />
              )}
            </div>

            <div className="hc-modal-footer">
              <div className="hc-modal-guardado" role="status" aria-live="polite">
                {hayCambios ? (
                  <span className="hc-guardado-texto hc-guardado-pendiente">
                    Cambios sin guardar
                  </span>
                ) : (
                  <span className="hc-modal-ayuda">
                    Los cambios se guardan con «Guardar historia».
                  </span>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void guardarHistoria()}
                disabled={guardando}
              >
                {guardando ? 'Guardando…' : 'Guardar historia'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={descartarYCerrar}
                disabled={guardando}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="orders-table-wrap">
        <table className="orders-table historias-tabla" ref={tablaRef}>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Estomatología</th>
              <th>Ortodoncia</th>
            </tr>
          </thead>
          <tbody>
            {cargando && historias.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={3}>
                  Cargando historias clínicas…
                </td>
              </tr>
            ) : errorCarga && historias.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={3}>
                  <div className="historias-error">
                    <span>{errorCarga}</span>
                    <button
                      type="button"
                      className="btn btn-small btn-outline"
                      onClick={() => void cargarHistorias()}
                    >
                      Reintentar
                    </button>
                  </div>
                </td>
              </tr>
            ) : filas.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={3}>
                  No hay historias clínicas registradas.
                </td>
              </tr>
            ) : (
              filasVisibles.map((fila) => (
                <tr key={fila.clave}>
                  <td>
                    <div className="historias-cliente">
                      <strong>{fila.nombre}</strong>
                      {fila.ci && <span>CI {fila.ci}</span>}
                    </div>
                  </td>

                  {[
                    { tipo: 'Estomatología' as const, historia: fila.estomatologia },
                    { tipo: 'Ortodoncia' as const, historia: fila.ortodoncia },
                  ].map(({ tipo, historia }) => (
                    <td key={tipo}>
                      <div className="historias-celda">
                        {historia ? (
                          <>
                            <span className="hc-etiqueta hc-etiqueta-registrada">
                              Registrada
                            </span>
                            <div className="historias-acciones">
                              <button
                                type="button"
                                className="btn btn-small btn-outline"
                                onClick={() => abrirHistoria(historia)}
                                disabled={creando || guardando}
                              >
                                Abrir
                              </button>
                              <button
                                type="button"
                                className="btn btn-small btn-danger"
                                onClick={() => setHistoriaAEliminar(historia)}
                                disabled={creando || guardando || eliminando}
                              >
                                Eliminar
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="hc-etiqueta hc-etiqueta-vacia">
                              Sin historia
                            </span>
                            <div className="historias-acciones">
                              <button
                                type="button"
                                className="btn btn-small btn-primary"
                                onClick={() => void crearHistoriaPara(fila.clienteId, tipo)}
                                disabled={creando || !fila.clienteId}
                                title={
                                  fila.clienteId
                                    ? `Crear historia de ${tipo}`
                                    : 'El cliente ya no está disponible'
                                }
                              >
                                {creando ? 'Agregando…' : 'Agregar'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>

        {filas.length > HISTORIAS_POR_PAGINA && (
          <div className="grafico-paginacion">
            <button
              type="button"
              className="btn btn-small btn-outline"
              disabled={paginaSegura === 0}
              onClick={() => setPagina((p) => Math.max(0, p - 1))}
              aria-label="Anterior"
            >
              ←
            </button>
            <span className="grafico-pagina-info">
              {inicio + 1}-{Math.min(inicio + HISTORIAS_POR_PAGINA, filas.length)} de{' '}
              {filas.length}
            </span>
            <button
              type="button"
              className="btn btn-small btn-outline"
              disabled={paginaSegura >= totalPaginas - 1}
              onClick={() => setPagina((p) => p + 1)}
              aria-label="Siguiente"
            >
              →
            </button>
          </div>
        )}
      </div>

      <ConfirmarEliminacion
        abierto={!!historiaAEliminar}
        titulo="Eliminar historia clínica"
        textoConfirmar="Sí, eliminar"
        cargando={eliminando}
        onCancelar={() => setHistoriaAEliminar(null)}
        onConfirmar={confirmarEliminar}
      >
        {historiaAEliminar && (
          <p>
            ¿Estás seguro de que deseas borrar la historia clínica de{' '}
            <strong>{nombreDeHistoria(historiaAEliminar, clientesPorId)}</strong> (
            {historiaAEliminar.tipo})?
          </p>
        )}
      </ConfirmarEliminacion>
    </div>
  )
}
