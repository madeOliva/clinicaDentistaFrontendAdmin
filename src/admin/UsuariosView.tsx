
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  UsuarioBackend,
  UsuarioNuevo,
  UsuarioActualizacion,
} from '../api'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'


interface UsuariosViewProps {
  usuarios: UsuarioBackend[]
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

const formularioVacio = {
  nombre: '',
  telefono: '',
  password: '',
}

function mensajeDeError(err: unknown, porDefecto: string): string {
  const respuesta = err as {
    response?: { data?: { message?: string | string[] } }
    message?: string
  }

  const mensaje =
    respuesta?.response?.data?.message ??
    respuesta?.message ??
    porDefecto

  return Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
}

export default function UsuariosView({
  usuarios,
  cargando,
  error,
  onCargarUsuarios,
  onAgregarUsuario,
  onModificarUsuario,
  onEliminarUsuario,
  onMostrarModal,
}: UsuariosViewProps) {
  const [formulario, setFormulario] = useState(formularioVacio)
  const [editando, setEditando] = useState<UsuarioBackend | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [usuarioEliminar, setUsuarioEliminar] =
    useState<UsuarioBackend | null>(null)
  const [eliminando, setEliminando] = useState(false)

  useEffect(() => {
    void onCargarUsuarios()
  }, [onCargarUsuarios])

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
    })
    setEditando(usuario)
    setMostrarFormulario(true)
  }

  function actualizarCampo(
    campo: keyof typeof formulario,
    valor: string
  ) {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }))
  }

  async function guardarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nombre = formulario.nombre.trim()
    const telefono = formulario.telefono.trim()
    const password = formulario.password

    if (!nombre || !telefono) {
      onMostrarModal(
        'error',
        'Datos incompletos',
        'Debes completar el nombre y el teléfono.'
      )
      return
    }

    if (!editando && !password.trim()) {
      onMostrarModal(
        'error',
        'Contraseña requerida',
        'Debes introducir una contraseña para el nuevo usuario.'
      )
      return
    }

    setGuardando(true)

    try {
      if (editando) {
        const datos: UsuarioActualizacion = {
          nombre,
          telefono,
        }

        if (password.trim()) {
          datos.password = password
        }

        await onModificarUsuario(editando._id, datos)

        onMostrarModal(
          'exito',
          'Usuario actualizado',
          'Los datos del usuario se actualizaron correctamente.'
        )
      } else {
        const datos: UsuarioNuevo = {
          nombre,
          telefono,
          password,
        }

        await onAgregarUsuario(datos)

        onMostrarModal(
          'exito',
          'Usuario creado',
          'El usuario se registró correctamente.'
        )
      }

      limpiarFormulario()
    } catch (err) {
      onMostrarModal(
        'error',
        'Error',
        mensajeDeError(err, 'No se pudo guardar el usuario.')
      )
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

      onMostrarModal(
        'exito',
        'Usuario eliminado',
        'El usuario fue eliminado correctamente.'
      )
    } catch (err) {
      onMostrarModal(
        'error',
        'Error al eliminar',
        mensajeDeError(err, 'No se pudo eliminar el usuario.')
      )
    } finally {
      setEliminando(false)
    }
  }

  return (
    <div className="admin-seccion">
      <div className="admin-section-header">
        <div>
          <h2>Usuarios</h2>
          <p className="page-subtitle">
            Administra las cuentas de acceso al sistema.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={abrirNuevoUsuario}
        >
          + Nuevo usuario
        </button>
      </div>

      {error && (
        <div className="login-error">
          {error}
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => void onCargarUsuarios()}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="orders-table-wrap">
        <table className="orders-table">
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
                  {cargando
                    ? 'Cargando usuarios...'
                    : 'Todavía no hay usuarios registrados.'}
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario._id}>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.telefono}</td>
                  <td>
                    <span
                      className={
                        usuario.role === 'admin'
                          ? 'usuario-rol usuario-rol-admin'
                          : 'usuario-rol usuario-rol-user'
                      }
                    >
                      {usuario.role === 'admin'
                        ? 'Administrador'
                        : 'Usuario'}
                    </span>
                  </td>
                  <td>
                    {usuario.createdAt
                      ? new Date(usuario.createdAt).toLocaleDateString()
                      : '—'}
                  </td>
                  <td>
                    <div className="servicio-acciones">
                      <button
                        type="button"
                        className="btn btn-small btn-outline"
                        onClick={() => abrirEdicion(usuario)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => setUsuarioEliminar(usuario)}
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
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                {editando ? 'Editar usuario' : 'Nuevo usuario'}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={limpiarFormulario}
                disabled={guardando}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <form onSubmit={guardarUsuario}>
              <div className="campo">
                <label htmlFor="usuario-nombre">Nombre</label>
                <input
                  id="usuario-nombre"
                  type="text"
                  value={formulario.nombre}
                  onChange={(e) =>
                    actualizarCampo('nombre', e.target.value)
                  }
                  placeholder="Nombre de usuario"
                  required
                  disabled={guardando}
                />
              </div>

              <div className="campo-row">
                <div className="campo">
                  <label htmlFor="usuario-telefono">Teléfono</label>
                  <input
                    id="usuario-telefono"
                    type="tel"
                    value={formulario.telefono}
                    onChange={(e) =>
                      actualizarCampo('telefono', e.target.value)
                    }
                    placeholder="Teléfono"
                    required
                    disabled={guardando}
                  />
                </div>

                <div className="campo">
                  <label htmlFor="usuario-password">
                    Contraseña
                    {editando ? ' (opcional)' : ''}
                  </label>
                  <input
                    id="usuario-password"
                    type="password"
                    value={formulario.password}
                    onChange={(e) =>
                      actualizarCampo('password', e.target.value)
                    }
                    placeholder={
                      editando
                        ? 'Vacío para conservar la actual'
                        : 'Contraseña'
                    }
                    required={!editando}
                    disabled={guardando}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {editando && (
                <div className="campo">
                  <label>Rol</label>
                  <input
                    type="text"
                    value={
                      editando.role === 'admin'
                        ? 'Administrador'
                        : 'Usuario'
                    }
                    disabled
                  />
                </div>
              )}

              <div className="form-buttons">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : editando
                      ? 'Guardar cambios'
                      : 'Crear usuario'}
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={limpiarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>
              </div>
            </form>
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
          <p>
            ¿Estás seguro de que deseas eliminar al usuario{' '}
            <strong>{usuarioEliminar.nombre}</strong>?
          </p>
        )}
      </ConfirmarEliminacion>
    </div>
  )
}
