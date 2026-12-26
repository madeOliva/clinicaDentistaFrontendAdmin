import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'
import TablaAcciones from '../components/TablaAcciones'
import type { ClienteBackend } from '../api'

interface HistoriaClinica {
  id: string
  cliente: string
  tipo: string
}

const historiaVacia = {
  cliente: '',
  tipo: '',
}

const PASOS_ESTOMATOLOGIA = [
  'Página 1: Identificación',
  'Página 2: Oclusión (I)',
  'Página 3: Oclusión (II)',
  'Página 4: Cierre',
] as const

const estomatologiaVacia = {
  nombre: '',
  edad: '',
  sexo: '',
  telefono: '',
  direccion: '',
  motivoConsulta: '',
  anteroposterior: '',
  relacionCanina: '',
  planoTerminal: '',
  relacionMolar: '',
  transversal: '',
  vertical: '',
  firmaOrtodoncista: '',
  fechaAlta: '',
}

const HISTORIAS_POR_PAGINA = 8

function crearId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function HistoriasClinicasView({
  clientes,
  onMostrarModal,
}: {
  clientes: ClienteBackend[]
  onMostrarModal: (tipo: 'exito' | 'error', titulo: string, mensaje: string) => void
}) {
  const [historias, setHistorias] = useState<HistoriaClinica[]>([])
  const [form, setForm] = useState(historiaVacia)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<HistoriaClinica | null>(null)
  const [historiaAEliminar, setHistoriaAEliminar] = useState<HistoriaClinica | null>(null)
  const [pagina, setPagina] = useState(0)
  const [pasoEstomatologia, setPasoEstomatologia] = useState<number | null>(null)
  const [estomatologia, setEstomatologia] = useState(estomatologiaVacia)
  const tablaRef = useRef<HTMLTableElement>(null)

  function cerrarForm() {
    setMostrarForm(false)
    setEditando(null)
    setForm(historiaVacia)
    setPasoEstomatologia(null)
    setEstomatologia(estomatologiaVacia)
  }

  function abrirEditar(historia: HistoriaClinica) {
    setEditando(historia)
    setForm({
      cliente: historia.cliente,
      tipo: historia.tipo,
    })
    setPasoEstomatologia(null)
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

  function irSiguiente() {
    if (!form.cliente.trim() || !form.tipo) return
    if (form.tipo === 'Estomatología') {
      setPasoEstomatologia(0)
    }
  }

  function actualizarEstomatologia(campo: string, valor: string | boolean) {
    setEstomatologia((prev) => ({ ...prev, [campo]: valor }))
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
              <h2>
                {pasoEstomatologia === null
                  ? (editando ? 'Editar historia clínica' : 'Agregar historia clínica')
                  : `Estomatología - ${PASOS_ESTOMATOLOGIA[pasoEstomatologia]}`}
              </h2>
              <button className="modal-close" onClick={cerrarForm} aria-label="Cerrar">×</button>
            </div>

            {pasoEstomatologia === null && (
              <form onSubmit={manejarGuardar}>
                <div className="campo">
                  <label htmlFor="hc-cliente">Cliente</label>
                  <select
                    id="hc-cliente"
                    required
                    value={form.cliente}
                    onChange={(e) => setForm({ ...form, cliente: e.target.value })}
                  >
                    <option value="" disabled>
                      {clientes.length === 0
                        ? 'No hay clientes registrados'
                        : 'Selecciona un cliente'}
                    </option>
                    {editando &&
                      form.cliente &&
                      !clientes.some(
                        (c) => `${c.nombre} ${c.apellidos}`.trim() === form.cliente,
                      ) && (
                        <option value={form.cliente}>{form.cliente}</option>
                      )}
                    {clientes.map((c) => {
                      const nombre = `${c.nombre} ${c.apellidos}`.trim()
                      return (
                        <option key={c._id} value={nombre}>
                          {c.ci} – {nombre}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div className="campo">
                  <label htmlFor="hc-tipo">Historia clínica</label>
                  <select
                    id="hc-tipo"
                    required
                    value={form.tipo}
                    onChange={(e) => {
                      setForm({ ...form, tipo: e.target.value })
                      setPasoEstomatologia(null)
                    }}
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
                  <button type="button" className="btn btn-outline" onClick={irSiguiente}>
                    Siguiente
                  </button>
                </div>
              </form>
            )}

            {pasoEstomatologia !== null && (
              <form onSubmit={(e) => { e.preventDefault(); if (pasoEstomatologia < 3) setPasoEstomatologia(pasoEstomatologia + 1); else manejarGuardar(e); }}>
                <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
                  Registro único en 4 pasos secuenciales (1→2→3→4). Paso {pasoEstomatologia + 1} de 4.
                </p>

                {pasoEstomatologia === 0 && (
                  <>
                    <div className="campo" style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 8 }}>
                      <strong>Instrucciones (Estomatología)</strong>
                      <ul style={{ margin: '0.5rem 0 0 1rem' }}>
                        <li>Datos de identificación (Página 1): cabecera del registro; no se repiten en las demás páginas.</li>
                        <li>Encabezados institucionales solo en la página 1 (impresión en orden 1-4).</li>
                        <li>Sexo excluyente. Campos mm/Kg/Cm/Percentil/Edad: numéricos con sufijo.</li>
                      </ul>
                    </div>
                    <div className="campo">
                      <label htmlFor="est-nombre">Nombre (cabecera)</label>
                      <input id="est-nombre" type="text" value={estomatologia.nombre || form.cliente} onChange={(e) => actualizarEstomatologia('nombre', e.target.value)} placeholder="Nombre del paciente" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-edad">Edad</label>
                      <input id="est-edad" type="number" min="0" value={estomatologia.edad} onChange={(e) => actualizarEstomatologia('edad', e.target.value)} placeholder="Edad" />
                    </div>
                    <div className="campo">
                      <label>Sexo (excluyente)</label>
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <label><input type="radio" name="est-sexo" value="F" checked={estomatologia.sexo === 'F'} onChange={(e) => actualizarEstomatologia('sexo', e.target.value)} /> F</label>
                        <label><input type="radio" name="est-sexo" value="M" checked={estomatologia.sexo === 'M'} onChange={(e) => actualizarEstomatologia('sexo', e.target.value)} /> M</label>
                      </div>
                    </div>
                    <div className="campo">
                      <label htmlFor="est-telefono">Teléfono</label>
                      <input id="est-telefono" type="text" value={estomatologia.telefono} onChange={(e) => actualizarEstomatologia('telefono', e.target.value)} placeholder="Teléfono" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-direccion">Dirección</label>
                      <input id="est-direccion" type="text" value={estomatologia.direccion} onChange={(e) => actualizarEstomatologia('direccion', e.target.value)} placeholder="Dirección" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-motivo">Motivo de consulta</label>
                      <textarea id="est-motivo" value={estomatologia.motivoConsulta} onChange={(e) => actualizarEstomatologia('motivoConsulta', e.target.value)} placeholder="Motivo de consulta" />
                    </div>
                  </>
                )}

                {pasoEstomatologia === 1 && (
                  <>
                    <div className="campo" style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 8 }}>
                      <strong>Instrucciones (Página 2)</strong>
                      <ul style={{ margin: '0.5rem 0 0 1rem' }}>
                        <li>Sección Oclusión inicia aquí y continúa en Página 3 (una sola sección lógica).</li>
                        <li>Incluye: Anteroposterior, Relación Canina, Plano Terminal, Relación Molar.</li>
                        <li>Relación Canina y Relación Molar: una sola opción por fila (radio por fila).</li>
                      </ul>
                    </div>
                    <div className="campo">
                      <label htmlFor="est-antero">Anteroposterior</label>
                      <input id="est-antero" type="text" value={estomatologia.anteroposterior} onChange={(e) => actualizarEstomatologia('anteroposterior', e.target.value)} placeholder="Anteroposterior" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-canina">Relación Canina (una opción por fila)</label>
                      <input id="est-canina" type="text" value={estomatologia.relacionCanina} onChange={(e) => actualizarEstomatologia('relacionCanina', e.target.value)} placeholder="Relación Canina" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-plano">Plano Terminal</label>
                      <input id="est-plano" type="text" value={estomatologia.planoTerminal} onChange={(e) => actualizarEstomatologia('planoTerminal', e.target.value)} placeholder="Plano Terminal" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-molar">Relación Molar (una opción por fila)</label>
                      <input id="est-molar" type="text" value={estomatologia.relacionMolar} onChange={(e) => actualizarEstomatologia('relacionMolar', e.target.value)} placeholder="Relación Molar" />
                    </div>
                  </>
                )}

                {pasoEstomatologia === 2 && (
                  <>
                    <div className="campo" style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 8 }}>
                      <strong>Instrucciones (Página 3)</strong>
                      <ul style={{ margin: '0.5rem 0 0 1rem' }}>
                        <li>Continuación de Oclusión (sección lógica única con Página 2): Transversal y Vertical.</li>
                        <li>Campos con mm/Kg/Cm/Percentil/Edad: validar numérico y mostrar sufijo (ej. mm).</li>
                        <li>Tablas: respetar filas/columnas y etiquetas fijas; celdas vacías editables.</li>
                      </ul>
                    </div>
                    <div className="campo">
                      <label htmlFor="est-transversal">Transversal (mm)</label>
                      <input id="est-transversal" type="number" value={estomatologia.transversal} onChange={(e) => actualizarEstomatologia('transversal', e.target.value)} placeholder="mm" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-vertical">Vertical (mm)</label>
                      <input id="est-vertical" type="number" value={estomatologia.vertical} onChange={(e) => actualizarEstomatologia('vertical', e.target.value)} placeholder="mm" />
                    </div>
                  </>
                )}

                {pasoEstomatologia === 3 && (
                  <>
                    <div className="campo" style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 8 }}>
                      <strong>Instrucciones (Página 4)</strong>
                      <ul style={{ margin: '0.5rem 0 0 1rem' }}>
                        <li>Firma y fecha de alta: solo en Página 4.</li>
                        <li>Fecha: tipo fecha. Nombre del ortodoncista: texto libre.</li>
                        <li>Validaciones mínimas: Sexo excluyente; hábitos Anteriores/Actuales booleanos; radio por fila en Relación Canina/Molar; Tipo Facial un valor por grupo.</li>
                      </ul>
                    </div>
                    <div className="campo">
                      <label htmlFor="est-firma">Nombre del ortodoncista (firma)</label>
                      <input id="est-firma" type="text" value={estomatologia.firmaOrtodoncista} onChange={(e) => actualizarEstomatologia('firmaOrtodoncista', e.target.value)} placeholder="Nombre del ortodoncista" />
                    </div>
                    <div className="campo">
                      <label htmlFor="est-fecha-alta">Fecha de alta</label>
                      <input id="est-fecha-alta" type="date" value={estomatologia.fechaAlta} onChange={(e) => actualizarEstomatologia('fechaAlta', e.target.value)} />
                    </div>
                  </>
                )}

                <div className="form-buttons">
                  {pasoEstomatologia > 0 && (
                    <button type="button" className="btn btn-outline" onClick={() => setPasoEstomatologia(pasoEstomatologia - 1)}>
                      Anterior
                    </button>
                  )}
                  {pasoEstomatologia < 3 ? (
                    <button type="submit" className="btn btn-primary">Siguiente</button>
                  ) : (
                    <button type="submit" className="btn btn-primary">Guardar historia</button>
                  )}
                  <button type="button" className="btn btn-outline" onClick={cerrarForm}>
                    Cancelar
                  </button>
                </div>
              </form>
            )}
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
