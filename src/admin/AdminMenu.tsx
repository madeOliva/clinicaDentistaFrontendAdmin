
import {
  OPCIONES_MENU,
  OPCIONES_SECUNDARIAS,
  NOMENCLADORES,
} from './admin'

import type { Seccion } from './admin'
import { Icono } from './iconos'
import type { NombreIcono } from './iconos'
import { useContacto } from '../contactConfig'

const ICONOS_MENU: Record<string, NombreIcono> = {
  dashboard: 'home',
  servicios: 'servicios',
  clientes: 'clientes',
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
}: {
  seccion: Seccion
  onSeleccionar: (seccion: Seccion) => void
  onVolverAlSitio?: () => void
  onCerrarSesion: () => void
  cerrado: boolean
  onToggle: () => void
}) {
  useContacto()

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
        className={`sidebar-link ${String(seccion) === seleccion ? 'active' : ''
          }`}
        onClick={() => onSeleccionar(seleccion as Seccion)}
      >
        <Icono nombre={icono} />

        <span className="sidebar-texto">
          {label}
        </span>
      </button>
    )
  }

  return (
    <aside
      className={`admin-sidebar ${cerrado ? 'admin-sidebar-cerrado' : ''
        }`}
      onMouseEnter={() => {
        if (cerrado) onToggle()
      }}
      onMouseLeave={() => {
        if (!cerrado) onToggle()
      }}
    >
      <nav className="sidebar-menu">

        {/* OPCIONES PRINCIPALES */}
        {OPCIONES_MENU.map((opcion: any) => {

          // INVENTARIO ES UN TÍTULO, NO UN BOTÓN
          if (opcion.id === 'inventario') {
            return (
              <div key="inventario">

                {!cerrado && (
                  <div className="sidebar-section-title">
                    <span className="sidebar-texto">
                      Inventario
                    </span>
                  </div>
                )}

                {opcion.submenu?.map((sub: any) =>
                  renderizarOpcion(
                    sub.id,
                    sub.label,
                    sub.id,
                  ),
                )}
              </div>
            )
          }

          return renderizarOpcion(
            opcion.id,
            opcion.label,
            opcion.id,
          )
        })}

        {/* NOMENCLADORES ES UN TÍTULO */}
        <div className="sidebar-section-title">
          {!cerrado && (
            <span className="sidebar-texto">
              Nomencladores
            </span>
          )}
        </div>

        {/* OPCIONES DE NOMENCLADORES */}
        {NOMENCLADORES.map((nomenclador) =>
          renderizarOpcion(
            nomenclador.id,
            nomenclador.label,
            nomenclador.id,
          ),
        )}

        {/* OPCIONES SECUNDARIAS */}
        {OPCIONES_SECUNDARIAS
          .filter((opcion) => opcion.id !== 'nomenclador')
          .map((opcion) =>
            renderizarOpcion(
              opcion.id,
              opcion.label,
              opcion.id,
            ),
          )}
      </nav>

      {/* PIE DEL MENÚ */}
      <div className="sidebar-footer">

        {onVolverAlSitio && (
          <button
            type="button"
            className="sidebar-link sidebar-volver"
            title={cerrado ? 'Volver al sitio' : undefined}
            onClick={onVolverAlSitio}
          >
            <Icono nombre="home" />

            <span className="sidebar-texto">
              Volver al sitio
            </span>
          </button>
        )}

        <div className="admin-user">

          <span className="admin-avatar">
            ADM
          </span>

          <span className="admin-user-info">
            <span className="admin-user-name">
              Admin
            </span>

            <span className="admin-user-cargo">
              Administrador
            </span>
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
