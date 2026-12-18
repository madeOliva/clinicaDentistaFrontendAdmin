
import { useEffect, useRef, useState } from 'react'

import { useContacto } from '../contactConfig'
import iconoLogin from '../pictures/iconob.png'
import type { UsuarioSesion } from '../api'
import { Icono } from './iconos'
import './AdminNavbar.css'

export default function AdminNavbar({
  usuario,
  onNotificaciones,
  onPerfil,
  onCerrarSesion,
}: {
  usuario?: UsuarioSesion | null
  onNotificaciones?: () => void
  onPerfil?: () => void
  onCerrarSesion?: () => void
}) {
  const { contacto } = useContacto()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuAbierto) return

    function manejarClicFuera(evento: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(evento.target as Node)
      ) {
        setMenuAbierto(false)
      }
    }

    document.addEventListener('mousedown', manejarClicFuera)

    return () => {
      document.removeEventListener('mousedown', manejarClicFuera)
    }
  }, [menuAbierto])

  const nombreUsuario = usuario?.nombre || 'Administrador'

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-marca">
        <img className="admin-topbar-logo" src={iconoLogin} alt="" />
        <span className="admin-topbar-clinica">
          {contacto.name}
        </span>
      </div>

      <div className="admin-topbar-acciones">
        <button
          type="button"
          className="admin-topbar-notificaciones"
          aria-label="Notificaciones"
          onClick={onNotificaciones}
        >
          <svg viewBox="0 0 24 24">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          <span className="admin-notificacion-punto" />
        </button>

        <div className="admin-topbar-perfil-wrap" ref={menuRef}>
          <button
            type="button"
            className="admin-topbar-perfil"
            aria-haspopup="menu"
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <span className="admin-topbar-avatar">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>
            </span>

            <span className="admin-topbar-nombre">
              {nombreUsuario}
            </span>

            <svg
              className={`admin-topbar-flecha ${menuAbierto ? 'abierta' : ''
                }`}
              viewBox="0 0 24 24"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {menuAbierto && (
            <div className="admin-topbar-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAbierto(false)
                  onPerfil?.()
                }}
              >
                <Icono nombre="perfil" size={16} />
                <span>Perfil</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="admin-topbar-menu-salir"
                onClick={() => {
                  setMenuAbierto(false)
                  onCerrarSesion?.()
                }}
              >
                <Icono nombre="logout" size={16} />
                <span>Salir</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
