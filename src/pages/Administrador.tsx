
import { useState } from 'react'

import AdminMenu from '../admin/AdminMenu'
import AdminNavbar from '../admin/AdminNavbar'
import CitasView from '../admin/CitasView'
import ClientesView from '../admin/ClientesView'
import ConfiguracionView from '../admin/ConfiguracionView'
import DashboardView from '../admin/DashboardView'
import LoginView from '../admin/LoginView'
import Nomenclador from '../admin/Moneda'
import ServiciosView from '../admin/ServiciosView'
import ProductosView from '../admin/productos/ProductosView'
import { useAdminDatos } from '../admin/useAdminDatos'
import { NOMENCLADORES, formatearFecha } from '../admin/admin'
import type { Seccion } from '../admin/admin'
import { useContacto } from '../contactConfig'
import CategoriasView from '../admin/nomencladores/CategoriasView'
import MovimientosView from '../admin/movimientos/MovimientosView'
import ComprasView from '../admin/compras/ComprasView'
import DashboardFinanciero from '../admin/DashboardFinanciero'
import UsuariosView from '../admin/UsuariosView'
import NotificacionesView from '../admin/NotificacionesView'
import HistoriasClinicasView from '../admin/HistoriasClinicasView'

export default function Administrador({
  onVolverAlSitio,
}: {
  onVolverAlSitio?: () => void
}) {
  const admin = useAdminDatos()
  const { recargarContacto } = useContacto()
  const [menuCerrado, setMenuCerrado] = useState(false)

  if (!admin.autenticado) {
    return (
      <LoginView
        onLogin={async (nombre, contraseña) => {
          await admin.iniciarSesion(nombre, contraseña)
          // Refresca la configuración para mostrar el nombre guardado
          // de la clínica ya con la sesión iniciada.
          await recargarContacto()
        }}
        onVolverAlSitio={onVolverAlSitio}
      />
    )
  }

  function mostrarModal(
    tipo: 'exito' | 'error',
    titulo: string,
    mensaje: string
  ) {
    admin.setModalConfig({ tipo, titulo, mensaje })
  }

  function navegarASeccion(seccion: Seccion) {
    const esAdmin = admin.usuario?.role === 'admin'

    if (
      esAdmin ||
      seccion === 'notificaciones' ||
      (seccion !== 'usuarios' &&
        admin.usuario?.permisos?.includes(seccion as never))
    ) {
      admin.setSeccion(seccion)
    }
  }

  return (
    <section className="page administrador">
      <div
        className={`admin-layout ${menuCerrado ? 'admin-layout-cerrado' : ''
          }`}
      >
        <AdminMenu
          seccion={admin.seccion}
          onSeleccionar={admin.setSeccion}
          onVolverAlSitio={onVolverAlSitio}
          onCerrarSesion={admin.cerrarSesion}
          cerrado={menuCerrado}
          onToggle={() => setMenuCerrado((v) => !v)}
          usuario={admin.usuario}
        />

        <div
          className="admin-contenido"
          onClick={() => setMenuCerrado(true)}
        >
          <AdminNavbar
            usuario={admin.usuario}
            onNotificaciones={() =>
              admin.setSeccion('notificaciones')
            }
            onPerfil={() => admin.setSeccion(admin.usuario?.role === 'admin' ? 'usuarios' : (admin.usuario?.permisos?.[0] as any) ?? 'notificaciones')}
            onCerrarSesion={admin.cerrarSesion}
          />

          <div className="admin-pagina">
            {admin.seccion === 'dashboard' && (
              <DashboardView
                servicios={admin.servicios}
                serviciosBackend={admin.serviciosBackend}
                clientes={admin.clientes}
                citas={admin.citas}
                totalCompras={admin.compras.length}
                totalNomencladores={NOMENCLADORES.length}
                fechasInhabilitadas={admin.fechasInhabilitadas}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                error={admin.errorDashboard}
                onReintentar={admin.revisar}
                onSeleccionarDia={admin.abrirModalDia}
                onNavegar={navegarASeccion}
                nombreUsuario={admin.usuario?.nombre}
              />
            )}

            {admin.seccion === 'finanzas' && (
              <DashboardFinanciero onNavegar={navegarASeccion} />
            )}

            {admin.seccion === 'servicios' && (
              <ServiciosView
                servicios={admin.servicios}
                monedas={admin.monedas}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                onAgregarServicio={admin.agregarServicio}
                onModificarServicio={admin.modificarServicio}
                onEliminarServicio={admin.eliminarServicio}
                onRevision={admin.revisar}
                onMostrarModal={mostrarModal}
              />
            )}

            {admin.seccion === 'clientes' && (
              <ClientesView
                clientes={admin.clientes}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                onRegistrarCliente={admin.registrarCliente}
                onEliminarCliente={admin.eliminarCliente}
                onModificarCliente={admin.modificarCliente}
                onRevision={admin.revisar}
                onMostrarModal={mostrarModal}
              />
            )}

            {admin.seccion === 'historias' && (
              <HistoriasClinicasView clientes={admin.clientes} onMostrarModal={mostrarModal} />
            )}

            {admin.seccion === 'usuarios' && admin.usuario?.role === 'admin' && (
              <UsuariosView
                usuarios={admin.usuarios}
                usuarioActualId={admin.usuario?._id}
                cargando={admin.cargandoUsuarios}
                error={admin.errorUsuarios}
                onCargarUsuarios={admin.cargarUsuarios}
                onAgregarUsuario={admin.agregarUsuario}
                onModificarUsuario={admin.modificarUsuario}
                onEliminarUsuario={admin.eliminarUsuario}
                onMostrarModal={mostrarModal}
              />
            )}

            {admin.seccion === 'citas' && (
              <CitasView
                clientes={admin.clientes}
                serviciosBackend={admin.serviciosBackend}
                citas={admin.citas}
                fechasInhabilitadas={admin.fechasInhabilitadas}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                onRegistrarCita={admin.registrarCita}
                onEliminarCita={admin.eliminarCita}
                onModificarCita={admin.modificarCita}
                onRealizarCita={admin.realizarCita}
                onRegistrarPago={admin.registrarPagoCita}
                onRevision={admin.revisar}
                onMostrarModal={mostrarModal}
              />
            )}

            {admin.seccion === 'notificaciones' && (
              <NotificacionesView
                citas={admin.citas}
                clientes={admin.clientes}
                serviciosBackend={admin.serviciosBackend}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                error={admin.errorDashboard}
                onReintentar={admin.revisar}
                onIrACitas={() => admin.setSeccion('citas')}
              />
            )}

            {admin.seccion === 'monedas' && (
              <Nomenclador
                monedas={admin.monedas}
                cargando={admin.cargandoDashboard}
                datosCargados={admin.datosCargados}
                onAgregarMoneda={admin.agregarMoneda}
                onModificarMoneda={admin.modificarMoneda}
                onEliminarMoneda={admin.eliminarMoneda}
                onRevision={admin.revisar}
                onMostrarModal={mostrarModal}
              />
            )}

            {admin.seccion === 'categorias' && <CategoriasView />}

            {admin.seccion === 'productos' && <ProductosView />}

            {admin.seccion === 'compras' && <ComprasView />}

            {admin.seccion === 'movimientos' && <MovimientosView />}

            {admin.seccion === 'configuracion' && (
              <ConfiguracionView onMostrarModal={mostrarModal} />
            )}
          </div>
        </div>
      </div>

      {admin.diaModal && (
        <div
          className="modal-overlay"
          onClick={() =>
            !admin.guardandoDia && admin.setDiaModal(null)
          }
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                {admin.diaModal.inhabilitado
                  ? 'Habilitar día'
                  : 'Inhabilitar día'}
              </h2>

              <button
                className="modal-close"
                onClick={() => admin.setDiaModal(null)}
                aria-label="Cerrar"
                disabled={admin.guardandoDia}
              >
                ✕
              </button>
            </div>

            <p className="modal-texto">
              {admin.diaModal.inhabilitado
                ? `¿Deseas habilitar el día ${formatearFecha(
                  admin.diaModal.fecha
                )}? Se podrán agendar citas nuevamente.`
                : `¿Deseas inhabilitar el día ${formatearFecha(
                  admin.diaModal.fecha
                )}? No se podrán agendar citas en esa fecha.`}
            </p>

            <div className="form-buttons">
              <button
                type="button"
                className="btn btn-primary"
                disabled={admin.guardandoDia}
                onClick={admin.confirmarModalDia}
              >
                {admin.guardandoDia
                  ? 'Guardando...'
                  : admin.diaModal.inhabilitado
                    ? 'Sí, habilitar'
                    : 'Sí, inhabilitar'}
              </button>

              <button
                type="button"
                className="btn btn-outline"
                disabled={admin.guardandoDia}
                onClick={() => admin.setDiaModal(null)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {admin.modalConfig && (
        <div
          className="modal-overlay"
          onClick={() => admin.setModalConfig(null)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{admin.modalConfig.titulo}</h2>

              <button
                className="modal-close"
                onClick={() => admin.setModalConfig(null)}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <p
              className={
                admin.modalConfig.tipo === 'exito'
                  ? 'success-box'
                  : 'login-error'
              }
            >
              {admin.modalConfig.mensaje}
            </p>

            <div className="form-buttons">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => admin.setModalConfig(null)}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
