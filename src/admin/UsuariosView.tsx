import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  UsuarioBackend,
  UsuarioNuevo,
  UsuarioActualizacion,
  RolUsuario,
  ModuloUsuario,
} from '../api'
import { MODULOS_DISPONIBLES } from '../api'
import { deleteUsuario } from '../api'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'
import CampoPassword from '../components/CampoPassword'
import TablaAcciones from '../components/TablaAcciones'
import { borrarEnLote, crearErrorBorradoLote } from './borrarEnLote'

interface UsuariosViewProps {
  usuarios: UsuarioBackend[]
  usuarioActualId?: string
  cargando: boolean
  error: string
  onCargarUsuarios: () => Promise<void>
  onAgregarUsuario: (datos: UsuarioNuevo) => Promise<void>
  onModificarUsuario: (
    id: string,
    datos: UsuarioActualizacion
  ) => Promise<void>
  onEliminarUsuario: (id: string) => Promise<void>
  onMostrarModal: (
    tipo: 'exito' | 'error',
    titulo: string,
    mensaje: string
  ) => void
}

type FormularioUsuario = {
  nombre: string
  telefono: string
  password: string
  role: RolUsuario
  permisos: ModuloUsuario[]
}

const formularioVacio: FormularioUsuario = {
  nombre: '',
  telefono: '',
  password: '',
  role: 'user',
  permisos: [],
}

function mensajeDeError(err: unknown, porDefecto: string): string {
  const respuesta = err as {
    response?: { data?: { message?: string | string[] } }
    message?: string
  }
  const mensaje = respuesta?.response?.data?.message ?? respuesta?.message ?? porDefecto
  return Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
}

export default function UsuariosView({
  usuarios,
  usuarioActualId,
  cargando,
  error,
  onCargarUsuarios,
  onAgregarUsuario,
  onModificarUsuario,
  onEliminarUsuario,
  onMostrarModal,
}: UsuariosViewProps) {
  const [formulario, setFormulario] = useState<FormularioUsuario>(formularioVacio)
  const [editando, setEditando] = useState<UsuarioBackend | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [usuarioEliminar, setUsuarioEliminar] = useState<UsuarioBackend | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const [usuarioPermisos, setUsuarioPermisos] = useState<UsuarioBackend | null>(null)
  const [permisosEdit, setPermisosEdit] = useState<ModuloUsuario[]>([])
  const [guardandoPermisos, setGuardandoPermisos] = useState(false)
  const tablaRef = useRef<HTMLTableElement>(null)

  useEffect(() => {
    void onCargarUsuarios()
  }, [onCargarUsuarios])

  async function borrarTodosLosUsuarios() {
    const usuariosAEliminar = usuarios.filter(
      (usuario) => usuario._id !== usuarioActualId,
    )

    if (usuariosAEliminar.length === 0) {
      throw new Error(
        'No hay otros usuarios que se puedan eliminar. Tu cuenta de administrador no se elimina desde el panel.',
      )
    }

    const resultado = await borrarEnLote(
      usuariosAEliminar,
      (usuario) => usuario._id,
      deleteUsuario,
      (usuario) => usuario.nombre,
    )
    await onCargarUsuarios()
    const error = crearErrorBorradoLote(resultado, 'usuarios')
    if (error) throw error
  }

  function limpiarFormulario() {
    setFormulario(formularioVacio)
    setEditando(null)
    setMostrarFormulario(false)
  }

  function abrirNuevoUsuario() {
    setFormulario(formularioVacio)
    setEditando(null)
    setMostrarFormulario(true)
  }

  function abrirEdicion(usuario: UsuarioBackend) {
    setFormulario({
      nombre: usuario.nombre,
      telefono: usuario.telefono,
      password: '',
      role: usuario.role,
      permisos: usuario.permisos ?? [],
    })
    setEditando(usuario)
    setMostrarFormulario(true)
  }

  function actualizarCampo<K extends keyof FormularioUsuario>(campo: K, valor: FormularioUsuario[K]) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  function togglePermiso(modulo: ModuloUsuario) {
    setFormulario((actual) => {
      const tiene = actual.permisos.includes(modulo)
      return {
        ...actual,
        permisos: tiene ? actual.permisos.filter((m) => m !== modulo) : [...actual.permisos, modulo],
      }
    })
  }

  function togglePermisoEdit(modulo: ModuloUsuario) {
    setPermisosEdit((actual) =>
      actual.includes(modulo) ? actual.filter((m) => m !== modulo) : [...actual, modulo],
    )
  }

  async function guardarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nombre = formulario.nombre.trim()
    const telefono = formulario.telefono.trim()
    const password = formulario.password

    if (!nombre || !telefono) {
      onMostrarModal('error', 'Datos incompletos', 'Debes completar el nombre y el teléfono.')
      return
    }
    if (!editando && !password.trim()) {
      onMostrarModal('error', 'Contraseña requerida', 'Debes introducir una contraseña para el nuevo usuario.')
      return
    }

    setGuardando(true)
    try {
      if (editando) {
        const datos: UsuarioActualizacion = { nombre, telefono, role: formulario.role, permisos: formulario.permisos }
        if (password.trim()) datos.password = password
        await onModificarUsuario(editando._id, datos)
        onMostrarModal('exito', 'Usuario actualizado', 'Los datos del usuario se actualizaron correctamente.')
      } else {
        const datos: UsuarioNuevo = { nombre, telefono, password, role: formulario.role, permisos: formulario.permisos }
        await onAgregarUsuario(datos)
        onMostrarModal('exito', 'Usuario creado', 'El usuario se registró correctamente.')
      }
      limpiarFormulario()
    } catch (err) {
      onMostrarModal('error', 'Error', mensajeDeError(err, 'No se pudo guardar el usuario.'))
    } finally {
      setGuardando(false)
    }
  }

  async function confirmarEliminacion() {
    if (!usuarioEliminar) return
    setEliminando(true)
    try {
      await onEliminarUsuario(usuarioEliminar._id)
      setUsuarioEliminar(null)
      onMostrarModal('exito', 'Usuario eliminado', 'El usuario fue eliminado correctamente.')
    } catch (err) {
      onMostrarModal('error', 'Error al eliminar', mensajeDeError(err, 'No se pudo eliminar el usuario.'))
    } finally {
      setEliminando(false)
    }
  }

  function abrirPermisos(usuario: UsuarioBackend) {
    setUsuarioPermisos(usuario)
    setPermisosEdit(usuario.permisos ?? [])
  }

  async function guardarPermisos() {
    if (!usuarioPermisos) return
    setGuardandoPermisos(true)
    try {
      await onModificarUsuario(usuarioPermisos._id, { permisos: permisosEdit })
      onMostrarModal('exito', 'Accesos actualizados', `Se actualizaron los accesos de ${usuarioPermisos.nombre}.`)
      setUsuarioPermisos(null)
    } catch (err) {
      onMostrarModal('error', 'Error', mensajeDeError(err, 'No se pudieron guardar los accesos.'))
    } finally {
      setGuardandoPermisos(false)
    }
  }

  return (
    <div className="admin-seccion">
      <div className="admin-section-header">
        <div>
          <h2>Usuarios</h2>
          <p className="page-subtitle">Administra las cuentas de acceso al sistema.</p>
        </div>
        <TablaAcciones
          tablaRef={tablaRef}
          nombre="Usuarios"
          onBorrar={borrarTodosLosUsuarios}
          accionPrincipal={
            <button type="button" className="btn btn-primary" onClick={abrirNuevoUsuario}>
              + Nuevo usuario
            </button>
          }
        />
      </div>

      {error && (
        <div className="login-error">
          {error}{' '}
          <button type="button" className="btn btn-outline" onClick={() => void onCargarUsuarios()}>
            Reintentar
          </button>
        </div>
      )}

      <div className="orders-table-wrap">
        <table className="orders-table" ref={tablaRef}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th>Fecha de registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={5}>
                  {cargando ? 'Cargando usuarios...' : 'Todavía no hay usuarios registrados.'}
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario._id}>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.telefono}</td>
                  <td>
                    <span className={usuario.role === 'admin' ? 'usuario-rol usuario-rol-admin' : 'usuario-rol usuario-rol-user'}>
                      {usuario.role === 'admin' ? 'Administrador' : 'Usuario'}
                    </span>
                  </td>
                  <td>{usuario.createdAt ? new Date(usuario.createdAt).toLocaleDateString() : '?'}</td>
                  <td>
                    <div className="servicio-acciones">
                      {usuario.role !== 'admin' && (
                        <button type="button" className="btn btn-small btn-outline" onClick={() => abrirPermisos(usuario)}>
                          Accesos
                        </button>
                      )}
                      <button type="button" className="btn btn-small btn-outline" onClick={() => abrirEdicion(usuario)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => setUsuarioEliminar(usuario)}
                        disabled={usuario._id === usuarioActualId}
                        title={usuario._id === usuarioActualId ? 'No puedes eliminar tu propia cuenta' : undefined}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {mostrarFormulario && (
        <div className="modal-overlay" onClick={limpiarFormulario}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editando ? 'Editar usuario' : 'Nuevo usuario'}</h2>
              <button type="button" className="modal-close" onClick={limpiarFormulario} disabled={guardando} aria-label="Cerrar">✕</button>
            </div>
            <form onSubmit={guardarUsuario}>
              <div className="campo">
                <label htmlFor="usuario-nombre">Nombre</label>
                <input id="usuario-nombre" type="text" value={formulario.nombre} onChange={(e) => actualizarCampo('nombre', e.target.value)} placeholder="Nombre de usuario" required disabled={guardando} />
              </div>
              <div className="campo-row">
                <div className="campo">
                  <label htmlFor="usuario-telefono">Teléfono</label>
                  <input id="usuario-telefono" type="tel" value={formulario.telefono} onChange={(e) => actualizarCampo('telefono', e.target.value)} placeholder="Teléfono" required disabled={guardando} />
                </div>
                <div className="campo">
                  <label htmlFor="usuario-password">Contraseña{editando ? ' (opcional)' : ''}</label>
                  <CampoPassword id="usuario-password" value={formulario.password} onChange={(e) => actualizarCampo('password', e.target.value)} placeholder={editando ? 'Vacío para conservar la actual' : 'Contraseña'} required={!editando} disabled={guardando} autoComplete="new-password" />
                </div>
              </div>
              <div className="campo">
                <label htmlFor="usuario-rol">Rol</label>
                <select id="usuario-rol" value={formulario.role} onChange={(e) => actualizarCampo('role', e.target.value as RolUsuario)} disabled={guardando}>
                  <option value="user">Usuario</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              {formulario.role !== 'admin' && (
                <div className="campo">
                  <label>Acceso a vistas</label>
                  <div className="permisos-grid">
                    {MODULOS_DISPONIBLES.filter((m) => m.id !== 'usuarios').map((m) => (
                      <label key={m.id} className="permiso-item">
                        <input
                          type="checkbox"
                          checked={formulario.permisos.includes(m.id)}
                          onChange={() => togglePermiso(m.id)}
                          disabled={guardando}
                        />
                        <span>{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-buttons">
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                  {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear usuario'}
                </button>
                <button type="button" className="btn btn-outline" onClick={limpiarFormulario} disabled={guardando}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {usuarioPermisos && (
        <div className="modal-overlay" onClick={() => !guardandoPermisos && setUsuarioPermisos(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Accesos de {usuarioPermisos.nombre}</h2>
              <button type="button" className="modal-close" onClick={() => setUsuarioPermisos(null)} disabled={guardandoPermisos} aria-label="Cerrar">✕</button>
            </div>
            <p className="page-subtitle">Selecciona las vistas a las que este usuario puede acceder.</p>
            <div className="permisos-grid">
              {MODULOS_DISPONIBLES.filter((m) => m.id !== 'usuarios').map((m) => (
                <label key={m.id} className="permiso-item">
                  <input type="checkbox" checked={permisosEdit.includes(m.id)} onChange={() => togglePermisoEdit(m.id)} disabled={guardandoPermisos} />
                  <span>{m.label}</span>
                </label>
              ))}
            </div>
            <div className="form-buttons">
              <button type="button" className="btn btn-primary" onClick={guardarPermisos} disabled={guardandoPermisos}>
                {guardandoPermisos ? 'Guardando...' : 'Guardar accesos'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setUsuarioPermisos(null)} disabled={guardandoPermisos}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmarEliminacion
        abierto={!!usuarioEliminar}
        titulo="Eliminar usuario"
        textoConfirmar="Sí, eliminar"
        cargando={eliminando}
        onCancelar={() => setUsuarioEliminar(null)}
        onConfirmar={confirmarEliminacion}
      >
        {usuarioEliminar && (
          <p>¿Estás seguro de que deseas eliminar al usuario <strong>{usuarioEliminar.nombre}</strong>?</p>
        )}
      </ConfirmarEliminacion>
    </div>
  )
}
