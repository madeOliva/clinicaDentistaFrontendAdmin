
import { useEffect, useState } from 'react'
import type {
  UsuarioBackend,
  UsuarioNuevo,
  UsuarioActualizacion,
} from '../api'
import DataTable from './productos/DataTable'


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

  async function guardarUsuario(e: React.FormEvent<HTMLFormElement>) {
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
    } catch (err: any) {
      const mensaje =
        err?.response?.data?.message ??
        err?.message ??
        'No se pudo guardar el usuario.'

      onMostrarModal(
        'error',
        'Error',
        Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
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
    } catch (err: any) {
      const mensaje =
        err?.response?.data?.message ??
        err?.message ??
        'No se pudo eliminar el usuario.'

      onMostrarModal(
        'error',
        'Error al eliminar',
        Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
      )
    } finally {
      setEliminando(false)
    }
  }

  const columnas = [
    {
      key: 'nombre' as const,
      label: 'Nombre',
    },
    {
      key: 'telefono' as const,
      label: 'Teléfono',
    },
    {
      key: 'role' as const,
      label: 'Rol',
      render: (usuario: UsuarioBackend) => (
        <span
          className={
            usuario.role === 'admin'
              ? 'usuario-rol usuario-rol-admin'
              : 'usuario-rol usuario-rol-user'
          }
        >
          {usuario.role === 'admin' ? 'Administrador' : 'Usuario'}
        </span>
      ),
    },
    {
      key: 'createdAt' as const,
      label: 'Fecha de registro',
      render: (usuario: UsuarioBackend) =>
        usuario.createdAt
          ? new Date(usuario.createdAt).toLocaleDateString()
          : '—',
    },
  ]

  return (
    <section className="page usuarios-view">
      <div className="inventario-header">
        <div>
          <h1>Usuarios</h1>
          <p>Administra las cuentas de acceso al sistema.</p>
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

      <div className="inventario-tabla-contenedor">
        <DataTable
          columns={columnas}
          data={usuarios}
          getRowId={(usuario) => usuario._id}
          loading={cargando}
          emptyMessage="Todavía no hay usuarios registrados."
          onEdit={abrirEdicion}
          onDelete={(usuario) => setUsuarioEliminar(usuario)}
        />
      </div>

      {mostrarFormulario && (
        <div className="modal-overlay">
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
              <div className="form-group">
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

              <div className="form-group">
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

              <div className="form-group">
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
                      ? 'Dejar vacío para conservar la actual'
                      : 'Contraseña'
                  }
                  required={!editando}
                  disabled={guardando}
                  autoComplete="new-password"
                />
              </div>

              {editando && (
                <div className="form-group">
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

      {usuarioEliminar && (
        <div className="modal-overlay">
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Eliminar usuario</h2>

              <button
                type="button"
                className="modal-close"
                onClick={() => setUsuarioEliminar(null)}
                disabled={eliminando}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <p className="modal-texto">
              ¿Estás seguro de que deseas eliminar al usuario{' '}
              <strong>{usuarioEliminar.nombre}</strong>?
              Esta acción no se puede deshacer.
            </p>

            <div className="form-buttons">
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmarEliminacion}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setUsuarioEliminar(null)}
                disabled={eliminando}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
