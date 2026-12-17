
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  COMPRAS_ACTUALIZADAS_KEY,
  COMPRAS_CAMBIARON_EVENTO,
  getCitas,
  getCompras,
  getMonedas,
  type CitaBackend,
  type CompraBackend,
  type MonedaBackend,
} from '../api'
import './DashboardFinanciero.css'
import TablaAcciones from '../components/TablaAcciones'
import type { Seccion } from './admin'

function hoyClaveLocal(): string {
  const ahora = new Date()
  const local = new Date(
    ahora.getTime() - ahora.getTimezoneOffset() * 60000,
  )
  return local.toISOString().slice(0, 10)
}

function primerDiaMes(): string {
  return `${hoyClaveLocal().slice(0, 7)}-01`
}

function fechaLocalClave(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function obtenerPeriodosComparacion() {
  const ahora = new Date()

  const inicioActual = new Date(
    ahora.getFullYear(),
    ahora.getMonth(),
    1,
  )

  const inicioAnterior = new Date(
    ahora.getFullYear(),
    ahora.getMonth() - 1,
    1,
  )

  const ultimoDiaAnterior = new Date(
    inicioAnterior.getFullYear(),
    inicioAnterior.getMonth() + 1,
    0,
  ).getDate()

  const diaFinalAnterior = Math.min(
    ahora.getDate(),
    ultimoDiaAnterior,
  )

  const finAnterior = new Date(
    inicioAnterior.getFullYear(),
    inicioAnterior.getMonth(),
    diaFinalAnterior,
  )

  return {
    inicioActual: fechaLocalClave(inicioActual),
    finActual: fechaLocalClave(ahora),
    inicioAnterior: fechaLocalClave(inicioAnterior),
    finAnterior: fechaLocalClave(finAnterior),
  }
}

function calcularVariacion(
  actual: number,
  anterior: number,
): string {
  if (anterior === 0) {
    return actual === 0 ? '0 %' : 'Nuevo'
  }

  const porcentaje =
    ((actual - anterior) / Math.abs(anterior)) * 100

  return `${porcentaje > 0 ? '+' : ''}${porcentaje.toFixed(1)} %`
}

function claseVariacion(
  actual: number,
  anterior: number,
  esIngreso: boolean,
): string {
  if (actual === anterior) {
    return 'finanzas-variacion-igual'
  }

  const aumento = actual > anterior
  const favorable = esIngreso ? aumento : !aumento

  return favorable
    ? 'finanzas-variacion-positivo'
    : 'finanzas-variacion-negativo'
}

function formatearImporte(
  importe: number,
  moneda: string,
): string {
  const valor = new Intl.NumberFormat('es-CU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(importe)

  return `${valor} ${etiquetaMoneda(moneda)}`
}

function formatearFecha(fecha: string | null | undefined): string {
  if (!fecha) return '—'
  const clave = fecha.slice(0, 10)
  const [anio, mes, dia] = clave.split('-')
  if (!anio || !mes || !dia) return clave
  return `${dia}/${mes}/${anio}`
}

function etiquetaMoneda(moneda: string): string {
  return moneda === 'SIN MONEDA' ? 'Sin moneda definida' : moneda
}

function fechaDentroDelPeriodo(
  fecha: string | null | undefined,
  desde: string,
  hasta: string,
): boolean {
  if (!fecha) return false

  const clave = fecha.slice(0, 10)

  return clave >= desde && clave <= hasta
}

interface ResumenMoneda {
  moneda: string
  ingresos: number
  gastos: number
  cantidadPagos: number
  cantidadCompras: number
}

interface ComparacionMoneda {
  moneda: string
  ingresosActuales: number
  ingresosAnteriores: number
  gastosActuales: number
  gastosAnteriores: number
}

interface MovimientoFinanciero {
  id: string
  tipo: 'Ingreso' | 'Gasto'
  fecha: string
  descripcion: string
  moneda: string
  importe: number
}

export default function DashboardFinanciero({
  onNavegar,
}: {
  onNavegar: (seccion: Seccion) => void
}) {
  const [citas, setCitas] = useState<CitaBackend[]>([])
  const [compras, setCompras] = useState<CompraBackend[]>([])
  const [monedas, setMonedas] = useState<MonedaBackend[]>([])
  const tablaRef = useRef<HTMLTableElement>(null)

  const [desde, setDesde] = useState(primerDiaMes)
  const [hasta, setHasta] = useState(hoyClaveLocal)
  const [monedaSeleccionada, setMonedaSeleccionada] =
    useState('TODAS')

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargarDatos(silencioso: boolean) {
      if (!silencioso) {
        setCargando(true)
      }

      try {
        setError('')

        const [citasData, comprasData, monedasData] =
          await Promise.all([
            getCitas(),
            getCompras(),
            getMonedas(),
          ])

        if (!activo) return

        setCitas(citasData)
        setCompras(comprasData)
        setMonedas(monedasData)
      } catch (err: unknown) {
        if (!activo) return

        // En un refresco silencioso se conservan los datos ya
        // mostrados en lugar de romper la vista por un fallo puntual.
        if (silencioso) return

        if (
          typeof err === 'object' &&
          err !== null &&
          'response' in err
        ) {
          const errorAxios = err as {
            response?: {
              data?: {
                message?: string | string[]
              }
            }
          }

          const mensaje = errorAxios.response?.data?.message

          setError(
            Array.isArray(mensaje)
              ? mensaje.join(', ')
              : mensaje ||
              'No se pudieron cargar los datos financieros.',
          )
        } else {
          setError(
            'No se pudieron cargar los datos financieros.',
          )
        }
      } finally {
        if (activo && !silencioso) {
          setCargando(false)
        }
      }
    }

    void cargarDatos(recarga > 0)

    // Refresco silencioso periódico: mantiene el resumen al día con
    // las compras aunque se hayan editado o eliminado en otra pestaña.
    const intervalo = window.setInterval(() => {
      void cargarDatos(true)
    }, 10000)

    return () => {
      activo = false
      window.clearInterval(intervalo)
    }
  }, [recarga])

  // Mantiene el resumen sincronizado con el módulo de Compras:
  // se recarga al registrar, editar o eliminar una compra, al volver
  // a esta pestaña y cuando otra pestaña modifica las compras.
  useEffect(() => {
    function recargarResumen() {
      setRecarga((valor) => valor + 1)
    }

    function alCambiarVisibilidad() {
      if (document.visibilityState === 'visible') {
        recargarResumen()
      }
    }

    function alCambiarAlmacenamiento(evento: StorageEvent) {
      if (evento.key === COMPRAS_ACTUALIZADAS_KEY) {
        recargarResumen()
      }
    }

    window.addEventListener(
      COMPRAS_CAMBIARON_EVENTO,
      recargarResumen,
    )
    document.addEventListener(
      'visibilitychange',
      alCambiarVisibilidad,
    )
    window.addEventListener('storage', alCambiarAlmacenamiento)

    return () => {
      window.removeEventListener(
        COMPRAS_CAMBIARON_EVENTO,
        recargarResumen,
      )
      document.removeEventListener(
        'visibilitychange',
        alCambiarVisibilidad,
      )
      window.removeEventListener('storage', alCambiarAlmacenamiento)
    }
  }, [])

  const codigoMonedaPorId = useMemo(() => {
    return new Map(
      monedas.map((moneda) => [
        moneda._id,
        moneda.tipoMoneda,
      ]),
    )
  }, [monedas])

  // MOVIMIENTOS DEL PERÍODO SELECCIONADO
  const movimientos = useMemo<MovimientoFinanciero[]>(() => {
    if (desde && hasta && desde > hasta) {
      return []
    }

    const resultado: MovimientoFinanciero[] = []

    // INGRESOS: solamente citas realizadas y pagadas.
    for (const cita of citas) {
      if (
        cita.estadoAtencion !== 'realizada' ||
        cita.estadoPago !== 'pagado'
      ) {
        continue
      }

      const fecha = cita.fechaRealizacion || cita.fecha

      if (!fechaDentroDelPeriodo(fecha, desde, hasta)) {
        continue
      }

      const moneda = cita.monedaCobro
        ? codigoMonedaPorId.get(cita.monedaCobro) || 'SIN MONEDA'
        : 'SIN MONEDA'

      resultado.push({
        id: `cita-${cita._id}`,
        tipo: 'Ingreso',
        fecha,
        descripcion: `Pago de cita #${cita._id.slice(-6)}`,
        moneda,
        importe: Number(cita.precioCobrado) || 0,
      })
    }

    // GASTOS: compras registradas.
    for (const compra of compras) {
      if (
        !fechaDentroDelPeriodo(
          compra.fechaCompra,
          desde,
          hasta,
        )
      ) {
        continue
      }

      const moneda =
        compra.monedaCodigo ||
        compra.moneda?.tipoMoneda ||
        'SIN MONEDA'

      resultado.push({
        id: `compra-${compra._id}`,
        tipo: 'Gasto',
        fecha: compra.fechaCompra,
        descripcion: `Compra: ${compra.producto?.nombre || 'Producto'
          }`,
        moneda,
        importe: Number(compra.total) || 0,
      })
    }

    return resultado.sort(
      (a, b) =>
        new Date(b.fecha).getTime() -
        new Date(a.fecha).getTime(),
    )
  }, [citas, compras, desde, hasta, codigoMonedaPorId])

  // MONEDAS DISPONIBLES.
  // Se consideran todas las operaciones, no solamente las del
  // rango de fechas del historial, para que la comparación mensual
  // también pueda filtrarse por moneda.
  const monedasDisponibles = useMemo(() => {
    const conjunto = new Set<string>()

    monedas.forEach((moneda) => {
      if (moneda.tipoMoneda) {
        conjunto.add(moneda.tipoMoneda)
      }
    })

    citas.forEach((cita) => {
      if (
        cita.estadoAtencion === 'realizada' &&
        cita.estadoPago === 'pagado'
      ) {
        const codigo = cita.monedaCobro
          ? codigoMonedaPorId.get(cita.monedaCobro)
          : undefined

        conjunto.add(codigo || 'SIN MONEDA')
      }
    })

    compras.forEach((compra) => {
      const codigo =
        compra.monedaCodigo ||
        compra.moneda?.tipoMoneda ||
        'SIN MONEDA'

      conjunto.add(codigo)
    })

    return Array.from(conjunto).sort(
      (a, b) => a.localeCompare(b),
    )
  }, [monedas, citas, compras, codigoMonedaPorId])

  // FILTRO DE MONEDA PARA EL HISTORIAL Y EL RESUMEN.
  const movimientosFiltrados = useMemo(() => {
    if (monedaSeleccionada === 'TODAS') {
      return movimientos
    }

    return movimientos.filter(
      (movimiento) =>
        movimiento.moneda === monedaSeleccionada,
    )
  }, [movimientos, monedaSeleccionada])

  // RESUMEN POR MONEDA.
  const resumenPorMoneda = useMemo<ResumenMoneda[]>(() => {
    const resumen = new Map<string, ResumenMoneda>()

    for (const movimiento of movimientosFiltrados) {
      if (!resumen.has(movimiento.moneda)) {
        resumen.set(movimiento.moneda, {
          moneda: movimiento.moneda,
          ingresos: 0,
          gastos: 0,
          cantidadPagos: 0,
          cantidadCompras: 0,
        })
      }

      const actual = resumen.get(movimiento.moneda)!

      if (movimiento.tipo === 'Ingreso') {
        actual.ingresos += movimiento.importe
        actual.cantidadPagos++
      } else {
        actual.gastos += movimiento.importe
        actual.cantidadCompras++
      }
    }

    return Array.from(resumen.values()).sort(
      (a, b) => a.moneda.localeCompare(b.moneda),
    )
  }, [movimientosFiltrados])

  // COMPARACIÓN DEL MES ACTUAL CONTRA EL MES ANTERIOR.
  // Compara desde el día 1 hasta hoy contra los mismos días
  // del mes anterior. Si el mes anterior tiene menos días,
  // se utiliza su último día disponible.
  const comparacionPorMoneda = useMemo<
    ComparacionMoneda[]
  >(() => {
    const periodos = obtenerPeriodosComparacion()

    const resumen = new Map<string, ComparacionMoneda>()

    function obtenerResumen(
      moneda: string,
    ): ComparacionMoneda {
      if (!resumen.has(moneda)) {
        resumen.set(moneda, {
          moneda,
          ingresosActuales: 0,
          ingresosAnteriores: 0,
          gastosActuales: 0,
          gastosAnteriores: 0,
        })
      }

      return resumen.get(moneda)!
    }

    // COMPARAR INGRESOS.
    for (const cita of citas) {
      if (
        cita.estadoAtencion !== 'realizada' ||
        cita.estadoPago !== 'pagado'
      ) {
        continue
      }

      const fecha = cita.fechaRealizacion || cita.fecha

      const perteneceActual = fechaDentroDelPeriodo(
        fecha,
        periodos.inicioActual,
        periodos.finActual,
      )

      const perteneceAnterior = fechaDentroDelPeriodo(
        fecha,
        periodos.inicioAnterior,
        periodos.finAnterior,
      )

      // Evita crear tarjetas para monedas sin operaciones
      // en ninguno de los dos períodos.
      if (!perteneceActual && !perteneceAnterior) {
        continue
      }

      const moneda = cita.monedaCobro
        ? codigoMonedaPorId.get(cita.monedaCobro) ||
        'SIN MONEDA'
        : 'SIN MONEDA'

      if (
        monedaSeleccionada !== 'TODAS' &&
        moneda !== monedaSeleccionada
      ) {
        continue
      }

      const importe = Number(cita.precioCobrado) || 0
      const actual = obtenerResumen(moneda)

      if (perteneceActual) {
        actual.ingresosActuales += importe
      }

      if (perteneceAnterior) {
        actual.ingresosAnteriores += importe
      }
    }

    // COMPARAR GASTOS.
    for (const compra of compras) {
      const perteneceActual = fechaDentroDelPeriodo(
        compra.fechaCompra,
        periodos.inicioActual,
        periodos.finActual,
      )

      const perteneceAnterior = fechaDentroDelPeriodo(
        compra.fechaCompra,
        periodos.inicioAnterior,
        periodos.finAnterior,
      )

      if (!perteneceActual && !perteneceAnterior) {
        continue
      }

      const moneda =
        compra.monedaCodigo ||
        compra.moneda?.tipoMoneda ||
        'SIN MONEDA'

      if (
        monedaSeleccionada !== 'TODAS' &&
        moneda !== monedaSeleccionada
      ) {
        continue
      }

      const importe = Number(compra.total) || 0
      const actual = obtenerResumen(moneda)

      if (perteneceActual) {
        actual.gastosActuales += importe
      }

      if (perteneceAnterior) {
        actual.gastosAnteriores += importe
      }
    }

    return Array.from(resumen.values()).sort(
      (a, b) => a.moneda.localeCompare(b.moneda),
    )
  }, [
    citas,
    compras,
    codigoMonedaPorId,
    monedaSeleccionada,
  ])

  const rangoInvalido = Boolean(desde && hasta && desde > hasta)

  // CANTIDAD DE OPERACIONES, NO SUMAS MONETARIAS.
  const totalIngresos = movimientosFiltrados.filter(
    (movimiento) => movimiento.tipo === 'Ingreso',
  ).length

  const totalGastos = movimientosFiltrados.filter(
    (movimiento) => movimiento.tipo === 'Gasto',
  ).length

  const operacionesSinMoneda = movimientosFiltrados.filter(
    (movimiento) => movimiento.moneda === 'SIN MONEDA',
  ).length

  if (cargando) {
    return (
      <div className="finanzas-seccion">
        <p className="finanzas-estado">
          Cargando resumen financiero...
        </p>
      </div>
    )
  }

  return (
    <div className="finanzas-seccion">
      <header className="finanzas-header">
        <div>
          <h2>Resumen financiero</h2>
          <p>
            Control interno de ingresos y gastos por moneda, según las operaciones registradas.
          </p>
        </div>

        <button
          type="button"
          className="finanzas-btn-actualizar"
          onClick={() =>
            setRecarga((valor) => valor + 1)
          }
          title="Actualizar información"
          aria-label="Actualizar información"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 7v5h-5" />
            <path d="M4 17v-5h5" />
            <path d="M5.64 9A8 8 0 0 1 19 7l1 5" />
            <path d="M4 12l1 5a8 8 0 0 0 13.36-2" />
          </svg>

          <span>Actualizar</span>
        </button>
      </header>

      <section className="finanzas-filtros">
        <div>
          <label htmlFor="finanzas-desde">Desde</label>

          <input
            id="finanzas-desde"
            type="date"
            value={desde}
            max={hasta}
            onChange={(e) => setDesde(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="finanzas-hasta">Hasta</label>

          <input
            id="finanzas-hasta"
            type="date"
            value={hasta}
            min={desde}
            max={hoyClaveLocal()}
            onChange={(e) => setHasta(e.target.value)}
          />
        </div>

        <div className="finanzas-filtro-moneda">
          <label htmlFor="finanzas-moneda">Moneda</label>

          <select
            id="finanzas-moneda"
            value={monedaSeleccionada}
            onChange={(e) =>
              setMonedaSeleccionada(e.target.value)
            }
          >
            <option value="TODAS">
              Todas las monedas
            </option>

            {monedasDisponibles.map((moneda) => (
              <option key={moneda} value={moneda}>
                {etiquetaMoneda(moneda)}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p className="finanzas-nota-legal">
        Resumen informativo: no consolida monedas distintas ni sustituye los libros/registros contables exigidos por la legislación cubana.
      </p>

      {rangoInvalido && (
        <div className="finanzas-error" role="alert">
          El rango de fechas no es válido: la fecha "Desde" no puede ser posterior a "Hasta".
        </div>
      )}

      {error && (
        <div className="finanzas-error" role="alert">
          {error}

          <button
            type="button"
            onClick={() =>
              setRecarga((valor) => valor + 1)
            }
          >
            Reintentar
          </button>
        </div>
      )}

      {!error && !rangoInvalido && operacionesSinMoneda > 0 && (
        <div className="finanzas-alerta-incidencia" role="alert">
          <strong>{operacionesSinMoneda}</strong>{' '}
          {operacionesSinMoneda === 1
            ? 'operación sin moneda definida.'
            : 'operaciones sin moneda definida.'}{' '}
          Debe identificarse la moneda de cada operación (incidencia a corregir).
        </div>
      )}

      {!error && !rangoInvalido && (
        <>
          <section className="finanzas-indicadores">
            <button
              type="button"
              className="finanzas-indicador finanzas-indicador-link"
              onClick={() => onNavegar('citas')}
              title="Ir a Citas"
            >
              <span>Ingresos registrados</span>
              <strong>{totalIngresos}</strong>
              <small>Pagos de citas (operaciones)</small>
            </button>

            <button
              type="button"
              className="finanzas-indicador finanzas-indicador-link"
              onClick={() => onNavegar('compras')}
              title="Ir a Compras"
            >
              <span>Gastos registrados</span>
              <strong>{totalGastos}</strong>
              <small>Compras de productos (operaciones)</small>
            </button>

            <button
              type="button"
              className="finanzas-indicador finanzas-indicador-link"
              onClick={() => onNavegar('monedas')}
              title="Ir a Monedas"
            >
              <span>Monedas utilizadas</span>
              <strong>{resumenPorMoneda.length}</strong>
              <small>Sin conversiones entre monedas</small>
            </button>
          </section>

          {/* COMPARACIÓN MENSUAL */}
          <section className="finanzas-panel finanzas-comparacion">
            <div className="finanzas-comparacion-header">
              <div>
                <h3>Comparación mensual</h3>

                <p>
                  Mes actual (día 1 a hoy) frente al mismo período del mes anterior. No usa el filtro de fechas; cada moneda se compara por separado.
                </p>
              </div>
            </div>

            {comparacionPorMoneda.length === 0 ? (
              <p className="finanzas-vacio">
                No hay operaciones para comparar en estos
                períodos.
              </p>
            ) : (
              <div className="finanzas-comparacion-grid">
                {comparacionPorMoneda.map((item) => {
                  const balanceActual =
                    item.ingresosActuales -
                    item.gastosActuales

                  const balanceAnterior =
                    item.ingresosAnteriores -
                    item.gastosAnteriores

                  return (
                    <article
                      className="finanzas-comparacion-card"
                      key={item.moneda}
                    >
                      <h4>{etiquetaMoneda(item.moneda)}</h4>

                      <div className="finanzas-comparacion-columnas">
                        <div>
                          <span>Mes actual</span>

                          <strong>
                            {formatearImporte(
                              balanceActual,
                              item.moneda,
                            )}
                          </strong>
                        </div>

                        <div>
                          <span>Mes anterior</span>

                          <strong>
                            {formatearImporte(
                              balanceAnterior,
                              item.moneda,
                            )}
                          </strong>
                        </div>
                      </div>

                      <div className="finanzas-comparacion-detalle">
                        <div>
                          <div>
                            <span>Ingresos actuales</span>

                            <strong className="finanzas-verde">
                              {formatearImporte(
                                item.ingresosActuales,
                                item.moneda,
                              )}
                            </strong>
                          </div>

                          <span
                            className={`finanzas-variacion ${claseVariacion(
                              item.ingresosActuales,
                              item.ingresosAnteriores,
                              true,
                            )}`}
                          >
                            {calcularVariacion(
                              item.ingresosActuales,
                              item.ingresosAnteriores,
                            )}
                          </span>
                        </div>

                        <div>
                          <div>
                            <span>Gastos actuales</span>

                            <strong className="finanzas-rojo">
                              {formatearImporte(
                                item.gastosActuales,
                                item.moneda,
                              )}
                            </strong>
                          </div>

                          <span
                            className={`finanzas-variacion ${claseVariacion(
                              item.gastosActuales,
                              item.gastosAnteriores,
                              false,
                            )}`}
                          >
                            {calcularVariacion(
                              item.gastosActuales,
                              item.gastosAnteriores,
                            )}
                          </span>
                        </div>
                      </div>

                      <p className="finanzas-comparacion-nota">
                        Variación respecto al mismo período del mes anterior (mismo día de corte).
                      </p>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* BALANCE Y GRÁFICO */}
          <div className="finanzas-resumen-graficos">
            <section className="finanzas-panel">
              <h3>Balance por moneda</h3>

              {resumenPorMoneda.length === 0 ? (
                <p className="finanzas-vacio">
                  No hay ingresos ni gastos en este período.
                </p>
              ) : (
                <div className="finanzas-tarjetas">
                  {resumenPorMoneda.map((item) => {
                    const balance =
                      item.ingresos - item.gastos

                    return (
                      <article
                        className="finanzas-moneda-card"
                        key={item.moneda}
                      >
                                                <div className="finanzas-moneda-titulo">
                          <h4 className={item.moneda === 'SIN MONEDA' ? 'finanzas-moneda-incidencia' : undefined}>{etiquetaMoneda(item.moneda)}</h4>
                          <span>Balance del período</span>
                        </div>
                        {item.moneda === 'SIN MONEDA' && (
                          <p className="finanzas-incidencia-nota">Incidencia: defina la moneda.</p>
                        )}

                        <strong
                          className={
                            balance >= 0
                              ? 'finanzas-balance-positivo'
                              : 'finanzas-balance-negativo'
                          }
                        >
                          {formatearImporte(
                            balance,
                            item.moneda,
                          )}
                        </strong>

                        <div className="finanzas-linea">
                          <span>Ingresos</span>

                          <strong className="finanzas-verde">
                            {formatearImporte(
                              item.ingresos,
                              item.moneda,
                            )}
                          </strong>
                        </div>

                        <div className="finanzas-linea">
                          <span>Gastos</span>

                          <strong className="finanzas-rojo">
                            {formatearImporte(
                              item.gastos,
                              item.moneda,
                            )}
                          </strong>
                        </div>

                        <div className="finanzas-linea">
                          <span>Pagos</span>
                          <strong>{item.cantidadPagos}</strong>
                        </div>

                        <div className="finanzas-linea">
                          <span>Compras</span>
                          <strong>{item.cantidadCompras}</strong>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>

            <section className="finanzas-panel finanzas-panel-grafico">
              <div className="finanzas-grafico-header">
                <div>
                  <h3>Ingresos vs. gastos</h3>
                  <p>Comparación por moneda</p>
                </div>

                <span
                  className="finanzas-grafico-icono"
                  aria-hidden="true"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 3v18h18" />
                    <rect
                      x="7"
                      y="10"
                      width="3"
                      height="7"
                      rx="1"
                    />
                    <rect
                      x="14"
                      y="5"
                      width="3"
                      height="12"
                      rx="1"
                    />
                  </svg>
                </span>
              </div>

              <div className="finanzas-leyenda">
                <span>
                  <i className="finanzas-punto ingreso" />
                  Ingresos
                </span>

                <span>
                  <i className="finanzas-punto gasto" />
                  Gastos
                </span>
              </div>

              {resumenPorMoneda.length === 0 ? (
                <p className="finanzas-vacio">
                  No hay datos para mostrar en el gráfico.
                </p>
              ) : (
                <div className="finanzas-grafico">
                  {resumenPorMoneda.map((item) => {
                    const maximo = Math.max(
                      item.ingresos,
                      item.gastos,
                      1,
                    )

                    const porcentajeIngresos =
                      (item.ingresos / maximo) * 100

                    const porcentajeGastos =
                      (item.gastos / maximo) * 100

                    return (
                      <div
                        className="finanzas-grafico-grupo"
                        key={item.moneda}
                      >
                        <div className="finanzas-grafico-valores">
                          <span className="finanzas-valor-ingreso">
                            {formatearImporte(
                              item.ingresos,
                              item.moneda,
                            )}
                          </span>

                          <span className="finanzas-valor-gasto">
                            {formatearImporte(
                              item.gastos,
                              item.moneda,
                            )}
                          </span>
                        </div>

                        <div
                          className="finanzas-grafico-barras"
                          role="img"
                          aria-label={`${item.moneda}: ingresos ${formatearImporte(
                            item.ingresos,
                            item.moneda,
                          )}, gastos ${formatearImporte(
                            item.gastos,
                            item.moneda,
                          )}`}
                        >
                          <div className="finanzas-barra-contenedor">
                            <div
                              className="finanzas-barra ingreso"
                              style={{
                                height: `${porcentajeIngresos}%`,
                              }}
                              title={`Ingresos: ${formatearImporte(
                                item.ingresos,
                                item.moneda,
                              )}`}
                            />
                          </div>

                          <div className="finanzas-barra-contenedor">
                            <div
                              className="finanzas-barra gasto"
                              style={{
                                height: `${porcentajeGastos}%`,
                              }}
                              title={`Gastos: ${formatearImporte(
                                item.gastos,
                                item.moneda,
                              )}`}
                            />
                          </div>
                        </div>

                        <strong>{etiquetaMoneda(item.moneda)}</strong>
                      </div>
                    )
                  })}
                </div>
              )}

              <p className="finanzas-grafico-nota">
                Cada moneda usa su propia escala. No se suman ni convierten monedas distintas (p. ej. CUP y USD).
              </p>
            </section>
          </div>

          {/* HISTORIAL FINANCIERO */}
          <section className="finanzas-panel">
            <h3>Historial financiero</h3>

            {movimientosFiltrados.length === 0 ? (
              <p className="finanzas-vacio">
                No hay operaciones para las fechas y moneda
                seleccionadas.
              </p>
            ) : (
              <>
                <TablaAcciones
                  tablaRef={tablaRef}
                  nombre="Historial financiero"
                  permitirBorrar={false}
                />

                <div className="finanzas-tabla-contenedor">
                  <table className="finanzas-tabla" ref={tablaRef}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Descripción</th>
                      <th>Moneda</th>
                      <th>Importe</th>
                    </tr>
                  </thead>

                  <tbody>
                    {movimientosFiltrados.map((movimiento) => (
                      <tr key={movimiento.id}>
                        <td>
                          {formatearFecha(movimiento.fecha)}
                        </td>

                        <td>
                          <span
                            className={
                              movimiento.tipo === 'Ingreso'
                                ? 'finanzas-etiqueta-ingreso'
                                : 'finanzas-etiqueta-gasto'
                            }
                          >
                            {movimiento.tipo}
                          </span>
                        </td>

                        <td>{movimiento.descripcion}</td>
                        <td className={movimiento.moneda === 'SIN MONEDA' ? 'finanzas-moneda-incidencia' : undefined}>{etiquetaMoneda(movimiento.moneda)}</td>

                        <td
                          className={
                            movimiento.tipo === 'Ingreso'
                              ? 'finanzas-verde'
                              : 'finanzas-rojo'
                          }
                        >
                          {formatearImporte(
                            movimiento.importe,
                            movimiento.moneda,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
