
import { useState } from 'react'
import type { FormEvent } from 'react'

import fondoLogin from '../pictures/Fondo.jpeg'
import iconoLogin from '../pictures/iconob.png'
import CampoPassword from '../components/CampoPassword'

interface LoginViewProps {
  onLogin: (nombre: string, contraseña: string) => Promise<void>
  onVolverAlSitio?: () => void
}

export default function LoginView({
  onLogin,
  onVolverAlSitio,
}: LoginViewProps) {
  const [nombre, setNombre] = useState('')
  const [contraseña, setContraseña] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!nombre.trim() || !contraseña) {
      setError('Completa el nombre de usuario y la contraseña.')
      return
    }

    try {
      setCargando(true)
      setError('')

      await onLogin(nombre.trim(), contraseña)

      setNombre('')
      setContraseña('')
    } catch (error: unknown) {
      const respuesta = error as {
        response?: {
          data?: {
            message?: string | string[]
          }
        }
      }

      const mensaje = respuesta.response?.data?.message

      setError(
        Array.isArray(mensaje)
          ? mensaje.join(', ')
          : mensaje || 'No se pudo iniciar sesión. Verifica tus datos.'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <section
      className="page administrador login-page"
      style={{
        backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3)), url(${fondoLogin})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <form
        className="servicio-form login-form"
        onSubmit={manejarLogin}
      >
        <img
          className="login-icono"
          src={iconoLogin}
          alt=""
        />

        <h2>Iniciar sesión</h2>

        <div className="campo">
          <label htmlFor="login-nombre">
            Nombre de usuario
          </label>

          <input
            id="login-nombre"
            type="text"
            required
            autoComplete="username"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ingresa tu nombre de usuario"
            disabled={cargando}
          />
        </div>

        <div className="campo">
          <label htmlFor="login-contraseña">
            Contraseña
          </label>

          <CampoPassword
            id="login-contraseña"
            required
            autoComplete="current-password"
            value={contraseña}
            onChange={(e) => setContraseña(e.target.value)}
            placeholder="Ingresa tu contraseña"
            disabled={cargando}
          />
        </div>

        {error && (
          <p className="login-error">
            {error}
          </p>
        )}

        <div className="form-buttons">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={cargando}
          >
            {cargando ? 'Iniciando sesión...' : 'Entrar'}
          </button>

          {onVolverAlSitio && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onVolverAlSitio}
              disabled={cargando}
            >
              ← Volver al sitio
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
