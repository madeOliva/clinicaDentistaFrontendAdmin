import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'
import TablaAcciones from '../components/TablaAcciones'

interface HistoriaClinica {
  id: string
  cliente: string
  tipo: string
}

const historiaVacia = {
  cliente: '',
  tipo: '',
}

const HISTORIAS_POR_PAGINA = 8

function crearId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function HistoriasClinicasView({
  onMostrarModal,
}: {
  onMostrarModal: (tipo: 'exito' | 'error', titulo: string, mensaje: string) => void
}) {
  const [historias, setHistorias] = useState<HistoriaClinica[]>([])
  const [form, setForm] = useState(historiaVacia)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<HistoriaClinica | null>(null)
  const [historiaAEliminar, setHistoriaAEliminar] = useState<HistoriaClinica | null>(null)
  const [pagina, setPagina] = useState(0)
  const tablaRef = useRef<HTMLTableElement>(null)

  function cerrarForm() {
    setMostrarForm(false)
    setEditando(null)
    setForm(historiaVacia)
  }

  function abrirEditar(historia: HistoriaClinica) {
    setEditando(historia)
    setForm({
      cliente: historia.cliente,
      tipo: historia.tipo,
    })
    setMostrarForm(true)
  }

  function manejarGuardar(e: FormEvent) {
    e.preventDefault()
    if (!form.cliente.trim() || !form.tipo) return

    if (editando) {
      setHistorias((prev) =>
        prev.map((h) => (h.id === editando.id ? { ...h, ...form } : h)),
      )
      onMostrarModal('exito', 'Historia actualizada', 'La historia clínica se actualizó correctamente.')
    } else {
      setHistorias((prev) => [{ id: crearId(), ...form }, ...prev])
      onMostrarModal('exito', 'Historia registrada', 'La historia clínica se guardó correctamente.')
    }
    cerrarForm()
  }

  function confirmarEliminar() {
    if (!historiaAEliminar) return
    setHistorias((prev) => prev.filter((h) => h.id !== historiaAEliminar.id))
    setHistoriaAEliminar(null)
    onMostrarModal('exito', 'Historia eliminada', 'La historia clínica se eliminó correctamente.')
  }

  useEffect(() => {
    setPagina(0)
  }, [historias.length])

  const totalPaginas = Math.max(1, Math.ceil(historias.length / HISTORIAS_POR_PAGINA))
  const paginaSegura = Math.min(pagina, totalPaginas - 1)
  const inicio = paginaSegura * HISTORIAS_POR_PAGINA
  const visibles = historias.slice(inicio, inicio + HISTORIAS_POR_PAGINA)

  return (
    <div className="admin-seccion">
      <div className="admin-section-header">
        <div>
          <h2>Historias Clínicas</h2>
          <p className="page-subtitle">Administra las historias clínicas de los pacientes.</p>
        </div>
        <TablaAcciones
          tablaRef={tablaRef}
          nombre="Historias Clínicas"
          accionPrincipal={
            <button className="btn btn-primary" onClick={() => { setEditando(null); setForm(historiaVacia); setMostrarForm(true) }}>
              + Agregar historia
            </button>
          }
        />
      </div>

      {mostrarForm && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editando ? 'Editar historia clínica' : 'Agregar historia clínica'}</h2>
              <button className="modal-close" onClick={cerrarForm} aria-label="Cerrar">×</button>
            </div>

            <form onSubmit={manejarGuardar}>
              <div className="campo">
                <label htmlFor="hc-cliente">Cliente</label>
                <input
                  id="hc-cliente"
                  type="text"
                  required
                  value={form.cliente}
                  onChange={(e) => setForm({ ...form, cliente: e.target.value })}
                  placeholder="Nombre del cliente"
                />
              </div>

              <div className="campo">
                <label htmlFor="hc-tipo">Historia clínica</label>
                <select
                  id="hc-tipo"
                  required
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  <option value="">Selecciona un tipo</option>
                  <option value="Estomatología">Estomatología</option>
                  <option value="Ortodoncia">Ortodoncia</option>
                </select>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn btn-primary">
                  {editando ? 'Guardar cambios' : 'Agregar historia'}
                </button>
                <button type="button" className="btn btn-outline">
                  Siguiente
                </button>
                <button type="button" className="btn btn-outline" onClick={cerrarForm}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="orders-table-wrap">
        <table className="orders-table" ref={tablaRef}>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Historia clínica</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {historias.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={3}>No hay historias clínicas registradas.</td>
              </tr>
            ) : (
              visibles.map((h) => (
                <tr key={h.id}>
                  <td>{h.cliente}</td>
                  <td>{h.tipo || '—'}</td>
                  <td>
                    <div className="servicio-acciones">
                      <button className="btn btn-small btn-outline" onClick={() => abrirEditar(h)}>Editar</button>
                      <button className="btn btn-small btn-danger" onClick={() => setHistoriaAEliminar(h)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {historias.length > HISTORIAS_POR_PAGINA && (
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
              {inicio + 1}-{Math.min(inicio + HISTORIAS_POR_PAGINA, historias.length)} de {historias.length}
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
        onCancelar={() => setHistoriaAEliminar(null)}
        onConfirmar={confirmarEliminar}
      >
        {historiaAEliminar && (
          <p>
            ¿Estás seguro de que deseas borrar la historia clínica de{' '}
            <strong>{historiaAEliminar.cliente}</strong> ({historiaAEliminar.tipo})?
          </p>
        )}
      </ConfirmarEliminacion>
    </div>
  )
}
