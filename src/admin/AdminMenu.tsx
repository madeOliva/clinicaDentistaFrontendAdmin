
import {
  OPCIONES_MENU,
  OPCIONES_SECUNDARIAS,
  NOMENCLADORES,
} from './admin'

import type { Seccion } from './admin'
import { Icono } from './iconos'
import type { NombreIcono } from './iconos'
import { useContacto } from '../contactConfig'
import type { UsuarioSesion } from '../api'

const ICONOS_MENU: Record<string, NombreIcono> = {
  dashboard: 'home',
  servicios: 'servicios',
  clientes: 'clientes',
  historias: 'historia',
  usuarios: 'usuarios',
  citas: 'citas',
  notificaciones: 'campana',
  inventario: 'inventario',
  productos: 'productos',
  compras: 'compras',
  movimientos: 'movimientos',
  stock: 'stock',
  finanzas: 'finanzas',
  nomenclador: 'nomenclador',
  monedas: 'monedas',
  configuracion: 'ajustes',
  categorias: 'categorias',
}

export default function AdminMenu({
  seccion,
  onSeleccionar,
  onVolverAlSitio,
  onCerrarSesion,
  cerrado,
  onToggle,
  usuario,
}: {
  seccion: Seccion
  onSeleccionar: (seccion: Seccion) => void
  onVolverAlSitio?: () => void
  onCerrarSesion: () => void
  cerrado: boolean
  onToggle: () => void
  usuario?: UsuarioSesion | null
}) {
  useContacto()
  const esAdmin = usuario?.role === 'admin'
  const permisos = usuario?.permisos ?? []
  const puedeVer = (id: string) => {
    if (esAdmin) return true
    if (id === 'notificaciones') return true
    if (id === 'usuarios') return false
    return permisos.includes(id as never)
  }

  const renderizarOpcion = (
    id: string,
    label: string,
    seleccion: string,
  ) => {
    const icono = ICONOS_MENU[id] ?? 'home'

    return (
      <button
        key={id}
        type="button"
        title={cerrado ? label : undefined}
        className={`sidebar-link ${String(seccion) === seleccion ? 'active' : ''}`}
        onClick={() => onSeleccionar(seleccion as Seccion)}
      >
        <Icono nombre={icono} />
        <span className="sidebar-texto">{label}</span>
      </button>
    )
  }

  return (
    <aside
      className={`admin-sidebar ${cerrado ? 'admin-sidebar-cerrado' : ''}`}
      onMouseEnter={() => {
        if (cerrado) onToggle()
      }}
      onMouseLeave={() => {
        if (!cerrado) onToggle()
      }}
    >
      <nav className="sidebar-menu">
        {OPCIONES_MENU.map((opcion: any) => {
          if (opcion.id === 'usuarios' && !esAdmin) return null

          if (opcion.id === 'inventario') {
            const subs = (opcion.submenu ?? []).filter((sub: any) => puedeVer(sub.id))
            if (subs.length === 0) return null
            return (
              <div key="inventario">
                {!cerrado && (
                  <div className="sidebar-section-title">
                    <span className="sidebar-texto">Inventario</span>
                  </div>
                )}
                {subs.map((sub: any) => renderizarOpcion(sub.id, sub.label, sub.id))}
              </div>
            )
          }

          if (!puedeVer(opcion.id)) return null
          return renderizarOpcion(opcion.id, opcion.label, opcion.id)
        })}

        {(() => {
          const noms = NOMENCLADORES.filter((n) => puedeVer(n.id))
          const secs = OPCIONES_SECUNDARIAS.filter((o) => o.id !== 'nomenclador' && puedeVer(o.id))
          if (noms.length === 0 && secs.length === 0) return null
          return (
            <>
              {noms.length > 0 && !cerrado && (
                <div className="sidebar-section-title">
                  <span className="sidebar-texto">Nomencladores</span>
                </div>
              )}
              {noms.map((nomenclador) => renderizarOpcion(nomenclador.id, nomenclador.label, nomenclador.id))}
              {secs.map((opcion) => renderizarOpcion(opcion.id, opcion.label, opcion.id))}
            </>
          )
        })()}
      </nav>

      <div className="sidebar-footer">
        {onVolverAlSitio && (
          <button
            type="button"
            className="sidebar-link sidebar-volver"
            title={cerrado ? 'Volver al sitio' : undefined}
            onClick={onVolverAlSitio}
          >
            <Icono nombre="home" />
            <span className="sidebar-texto">Volver al sitio</span>
          </button>
        )}

        <div className="admin-user">
          <span className="admin-avatar">
            {(usuario?.nombre ?? 'U').slice(0, 2).toUpperCase()}
          </span>
          <span className="admin-user-info">
            <span className="admin-user-name">{usuario?.nombre ?? 'Usuario'}</span>
            <span className="admin-user-cargo">{esAdmin ? 'Administrador' : 'Usuario'}</span>
          </span>
          <button
            type="button"
            className="sidebar-logout"
            onClick={onCerrarSesion}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <Icono nombre="logout" size={20} />
          </button>
        </div>
      </div>
    </aside>
  )
}
