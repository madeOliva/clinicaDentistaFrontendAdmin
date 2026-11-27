import { useMemo } from 'react'

import type {
  CitaBackend,
  ClienteBackend,
  ServicioBackend,
} from '../api'
import { formatearFecha } from './admin'
import './NotificacionesView.css'

function claveLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function sumarDias(clave: string, dias: number): string {
  const [anio, mes, dia] = clave.split('-').map(Number)
  const fecha = new Date(anio, mes - 1, dia)
  fecha.setDate(fecha.getDate() + dias)

  return claveLocal(fecha)
}

function horaCita(fecha: string): string {
  const hora = fecha.slice(11, 16)

  return /^\d{2}:\d{2}$/.test(hora) ? hora : 'Sin hora'
}

function etiquetaDia(
  clave: string,
  hoy: string,
  manana: string,
): string {
  if (clave === hoy) return 'Hoy'
  if (clave === manana) return 'Mañana'

  return formatearFecha(clave)
}

interface CitaNotificable {
  cita: CitaBackend
  clave: string
  paciente: string
  servicio: string
  telefono: string
}

export default function NotificacionesView({
  citas,
  clientes,
  serviciosBackend,
  cargando,
  datosCargados,
  error,
  onReintentar,
  onIrACitas,
}: {
  citas: CitaBackend[]
  clientes: ClienteBackend[]
  serviciosBackend: ServicioBackend[]
  cargando: boolean
  datosCargados: boolean
  error: string
  onReintentar: () => void
  onIrACitas?: () => void
}) {
  const { notificaciones, proximas, hoy, manana } = useMemo(() => {
    const hoyActual = claveLocal(new Date())
    const mananaActual = sumarDias(hoyActual, 1)
    const limite = sumarDias(hoyActual, 7)

    const clientePorId = new Map(
      clientes.map((cliente) => [
        cliente._id,
        `${cliente.nombre} ${cliente.apellidos}`,
      ]),
    )

    const telefonoPorId = new Map(
      clientes.map((cliente) => [cliente._id, cliente.telefono]),
    )

    const servicioPorId = new Map(
      serviciosBackend.map((servicio) => [
        servicio._id,
        servicio.nombreServicio,
      ]),
    )

    const pendientes: CitaNotificable[] = citas
      .filter((cita) => {
        const estado = cita.estadoAtencion ?? 'pendiente'

        return (
          estado !== 'realizada' &&
          estado !== 'cancelada' &&
          typeof cita.fecha === 'string' &&
          cita.fecha.length >= 10
        )
      })
      .map((cita) => ({
        cita,
        clave: cita.fecha.slice(0, 10),
        paciente:
          clientePorId.get(cita.cliente) ?? 'Cliente no disponible',
        servicio:
          servicioPorId.get(cita.servicio) ??
          'Servicio no disponible',
        telefono: telefonoPorId.get(cita.cliente) ?? '',
      }))
      .sort((a, b) =>
        `${a.clave} ${horaCita(a.cita.fecha)}`.localeCompare(
          `${b.clave} ${horaCita(b.cita.fecha)}`,
        ),
      )

    return {
      notificaciones: pendientes.filter(
        (item) =>
          item.clave === hoyActual || item.clave === mananaActual,
      ),
      proximas: pendientes.filter(
        (item) =>
          item.clave > mananaActual && item.clave <= limite,
      ),
      hoy: hoyActual,
      manana: mananaActual,
    }
  }, [citas, clientes, serviciosBackend])

  const avisosManana = notificaciones.filter(
    (item) => item.clave === manana,
  ).length

  const citasHoy = notificaciones.filter(
    (item) => item.clave === hoy,
  ).length

  return (
    <div className="notif-seccion">
      <header className="notif-header">
        <div>
          <h2>Notificaciones</h2>

          <p>
            Avisos y recordatorios de las próximas citas
            agendadas.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline notif-actualizar"
          onClick={onReintentar}
          disabled={cargando}
          title="Actualizar notificaciones"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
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

      <section className="notif-indicadores">
        <article className="notif-indicador">
          <span>Avisos de mañana</span>
          <strong>{avisosManana}</strong>
          <small>Recordatorio enviado un día antes</small>
        </article>

        <article className="notif-indicador">
          <span>Citas de hoy</span>
          <strong>{citasHoy}</strong>
          <small>Pendientes de atención</small>
        </article>

        <article className="notif-indicador">
          <span>Próximas citas</span>
          <strong>{proximas.length}</strong>
          <small>En los siguientes 7 días</small>
        </article>
      </section>

      <div className="notif-aviso">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        <p>
          Los avisos se generan automáticamente un día antes de
          la fecha original de la cita y permanecen visibles el
          día de la atención.
        </p>
      </div>

      {error && (
        <div className="login-error" role="alert">
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-small btn-outline"
            onClick={onReintentar}
          >
            Reintentar
          </button>
        </div>
      )}

      {cargando && (
        <p className="notif-estado">
          Cargando notificaciones...
        </p>
      )}

      {!cargando && datosCargados && !error && (
        <>
          <section className="notif-panel">
            <div className="notif-panel-header">
              <div>
                <h3>Recordatorios</h3>

                <p>
                  Citas programadas para hoy y mañana.
                </p>
              </div>

              <span className="notif-contador">
                {notificaciones.length}
              </span>
            </div>

            {notificaciones.length === 0 ? (
              <p className="notif-vacio">
                No hay recordatorios por ahora. Las citas
                agendadas para mañana aparecerán aquí.
              </p>
            ) : (
              <div className="notif-lista">
                {notificaciones.map((item) => (
                  <article
                    className={`notif-tarjeta ${
                      item.clave === manana
                        ? 'notif-tarjeta-nueva'
                        : ''
                    }`}
                    key={item.cita._id}
                  >
                    <span className="notif-icono">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                        <path d="M10 21h4" />
                      </svg>
                    </span>

                    <div className="notif-cuerpo">
                      <div className="notif-titulo">
                        <h4>{item.paciente}</h4>

                        <span
                          className={`notif-etiqueta ${
                            item.clave === manana
                              ? 'notif-etiqueta-manana'
                              : 'notif-etiqueta-hoy'
                          }`}
                        >
                          {etiquetaDia(item.clave, hoy, manana)}
                        </span>
                      </div>

                      <p className="notif-servicio">
                        {item.servicio}
                      </p>

                      <div className="notif-detalles">
                        <span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect
                              x="3"
                              y="5"
                              width="18"
                              height="16"
                              rx="2"
                            />
                            <path d="M16 3v4M8 3v4M3 10h18" />
                          </svg>

                          {formatearFecha(item.clave)}
                        </span>

                        <span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>

                          {horaCita(item.cita.fecha)}
                        </span>

                        {item.telefono && (
                          <span>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
                            </svg>

                            {item.telefono}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="notif-panel">
            <div className="notif-panel-header">
              <div>
                <h3>Próximas citas</h3>

                <p>
                  Agendadas dentro de los siguientes 7 días.
                </p>
              </div>

              <span className="notif-contador">
                {proximas.length}
              </span>
            </div>

            {proximas.length === 0 ? (
              <p className="notif-vacio">
                No hay más citas agendadas en la próxima semana.
              </p>
            ) : (
              <div className="notif-lista">
                {proximas.map((item) => (
                  <article
                    className="notif-tarjeta notif-tarjeta-proxima"
                    key={item.cita._id}
                  >
                    <span className="notif-icono">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect
                          x="3"
                          y="5"
                          width="18"
                          height="16"
                          rx="2"
                        />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                      </svg>
                    </span>

                    <div className="notif-cuerpo">
                      <div className="notif-titulo">
                        <h4>{item.paciente}</h4>

                        <span className="notif-etiqueta notif-etiqueta-proxima">
                          {etiquetaDia(item.clave, hoy, manana)}
                        </span>
                      </div>

                      <p className="notif-servicio">
                        {item.servicio}
                      </p>

                      <div className="notif-detalles">
                        <span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>

                          {horaCita(item.cita.fecha)}
                        </span>

                        {item.telefono && (
                          <span>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
                            </svg>

                            {item.telefono}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {onIrACitas && (
            <div className="notif-acciones">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onIrACitas}
              >
                Ver todas las citas
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
