
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'


import './ComprasView.css'
import {
  type CompraBackend,
  type MonedaBackend,
  type CompraNueva,
  getCompras,
  getProductos,
  getMonedas,
  createCompra,
  updateCompra,
  deleteCompra,
  notificarComprasCambiaron,
} from '../../api'
import DataTable, { type DataTableColumn } from '../productos/DataTable'
import type { Producto } from '../productos/productos.types'
import ConfirmarEliminacion from '../../components/ConfirmarEliminacion'
import TablaAcciones from '../../components/TablaAcciones'
import { borrarEnLote, crearErrorBorradoLote } from '../borrarEnLote'
import {
  esUnidadEmpaque,
  formatearCantidadEnUnidades,
  formatearNumeroCantidad,
  obtenerUnidadesContenidas,
  pluralizarUnidadEmpaque,
  resumenEmpaqueProducto,
} from '../productos/unidades'

export default function ComprasView() {
  const [compras, setCompras] = useState<CompraBackend[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [monedas, setMonedas] = useState<MonedaBackend[]>([])

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const [productoSeleccionado, setProductoSeleccionado] = useState('')
  const [monedaSeleccionada, setMonedaSeleccionada] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [precioUnitario, setPrecioUnitario] = useState('')
  const [fechaCompra, setFechaCompra] = useState(
    new Date().toISOString().slice(0, 10),
  )
  const [proveedor, setProveedor] = useState('')
  const [observaciones, setObservaciones] = useState('')

  const [errorApi, setErrorApi] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const [compraEditando, setCompraEditando] =
    useState<CompraBackend | null>(null)
  const [compraEliminar, setCompraEliminar] =
    useState<CompraBackend | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const tablaRef = useRef<HTMLTableElement>(null)

  async function borrarTodasLasCompras() {
    const resultado = await borrarEnLote(
      compras,
      (compra) => compra._id,
      deleteCompra,
      (compra) => compra.producto?.nombre ?? compra._id,
    )

    if (resultado.eliminados > 0) {
      notificarComprasCambiaron()
    }

    await cargarDatos()
    const error = crearErrorBorradoLote(resultado, 'compras')
    if (error) throw error
  }

  // Cargar compras, productos y monedas.
  const cargarDatos = async () => {
    try {
      setCargando(true)
      setErrorApi('')

      const [
        comprasCargadas,
        productosCargados,
        monedasCargadas,
      ] = await Promise.all([
        getCompras(),
        getProductos(),
        getMonedas(),
      ])

      setCompras(comprasCargadas)
      setProductos(productosCargados)
      setMonedas(monedasCargadas)
    } catch (error) {
      console.error('Error al cargar compras:', error)

      setErrorApi(
        'No se pudieron cargar las compras. Verifica la conexión con el servidor.',
      )
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargarDatos()
  }, [])

  // Productos activos para el formulario. Al editar se incluye el
  // producto de la compra aunque esté inactivo.
  const productosActivos = productos.filter(
    (producto) =>
      producto.activo || producto.id === productoSeleccionado,
  )

  // Producto seleccionado.
  const productoActual = productos.find(
    (producto) => producto.id === productoSeleccionado,
  )

  const unidadMedidaCompra =
    productoActual?.unidadMedida ??
    compraEditando?.producto?.unidadMedida ??
    ''
  const esEmpaqueCompra = esUnidadEmpaque(unidadMedidaCompra)
  const unidadEmpaqueCompra = unidadMedidaCompra.trim().toLowerCase()
  const pluralEmpaqueCompra = pluralizarUnidadEmpaque(
    unidadMedidaCompra,
    2,
  )
  const unidadesContenidasCompra = productoActual
    ? obtenerUnidadesContenidas(productoActual)
    : obtenerUnidadesContenidas({
        unidadesContenidas:
          compraEditando?.unidadesContenidas ??
          compraEditando?.producto?.unidadesContenidas,
      })

  // Vista previa del total.
  const cantidadNumerica = Number(cantidad)
  const precioNumerico = Number(precioUnitario)

  const totalCalculado =
    cantidadNumerica > 0 &&
    precioNumerico >= 0 &&
    Number.isFinite(cantidadNumerica) &&
    Number.isFinite(precioNumerico)
      ? cantidadNumerica * precioNumerico
      : 0

  // Limpiar formulario.
  const limpiarFormulario = () => {
    setProductoSeleccionado('')
    setMonedaSeleccionada('')
    setCantidad('')
    setPrecioUnitario('')
    setFechaCompra(new Date().toISOString().slice(0, 10))
    setProveedor('')
    setObservaciones('')
    setCompraEditando(null)
  }

  // Abrir el formulario para registrar una compra nueva.
  const abrirFormularioNuevo = () => {
    limpiarFormulario()
    setErrorApi('')
    setMensajeExito('')
    setMostrarFormulario(true)
  }

  // Abrir el formulario con los datos de una compra existente.
  const abrirEdicion = (compra: CompraBackend) => {
    setErrorApi('')
    setMensajeExito('')
    setCompraEditando(compra)
    setProductoSeleccionado(compra.producto?._id ?? '')
    setMonedaSeleccionada(compra.moneda?._id ?? '')
    setCantidad(String(compra.cantidad))
    setPrecioUnitario(String(compra.precioUnitario))
    setFechaCompra(
      compra.fechaCompra
        ? compra.fechaCompra.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    )
    setProveedor(compra.proveedor ?? '')
    setObservaciones(compra.observaciones ?? '')
    setMostrarFormulario(true)
  }

  // Registrar compra.
  const registrarCompra = async (
    e: FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault()

    setErrorApi('')
    setMensajeExito('')

    if (!productoSeleccionado) {
      setErrorApi('Debes seleccionar un producto.')
      return
    }

    if (!monedaSeleccionada) {
      setErrorApi('Debes seleccionar una moneda.')
      return
    }

    if (
      !Number.isInteger(cantidadNumerica) ||
      cantidadNumerica < 1
    ) {
      setErrorApi(
        'La cantidad debe ser un número entero mayor que cero.',
      )
      return
    }

    if (
      !Number.isFinite(precioNumerico) ||
      precioNumerico < 0
    ) {
      setErrorApi('El precio unitario no es válido.')
      return
    }

    const datosCompra: CompraNueva = {
      productoId: productoSeleccionado,
      cantidad: cantidadNumerica,
      precioUnitario: precioNumerico,
      monedaId: monedaSeleccionada,
      proveedor: proveedor.trim(),
      fechaCompra: new Date(
        `${fechaCompra}T12:00:00`,
      ).toISOString(),
      observaciones: observaciones.trim(),
    }

    try {
      setGuardando(true)

      if (compraEditando) {
        await updateCompra(compraEditando._id, datosCompra)

        setMensajeExito('La compra se actualizó correctamente.')
      } else {
        await createCompra(datosCompra)

        setMensajeExito(
          'La compra se registró correctamente y el stock fue actualizado.',
        )
      }

      limpiarFormulario()
      setMostrarFormulario(false)

      notificarComprasCambiaron()

      await cargarDatos()
    } catch (error: unknown) {
      console.error('Error al registrar compra:', error)

      const errorAxios = error as {
        response?: {
          data?: {
            message?: string | string[]
          }
        }
      }

      const mensaje = errorAxios.response?.data?.message

      setErrorApi(
        Array.isArray(mensaje)
          ? mensaje.join(', ')
          : mensaje ??
              'No se pudo guardar la compra. Verifica los datos.',
      )
    } finally {
      setGuardando(false)
    }
  }

  // Eliminar una compra.
  const confirmarEliminacion = async () => {
    if (!compraEliminar) return

    setEliminando(true)
    setErrorApi('')

    try {
      await deleteCompra(compraEliminar._id)

      setCompraEliminar(null)
      setMensajeExito('La compra se eliminó correctamente.')

      notificarComprasCambiaron()

      await cargarDatos()
    } catch (error: unknown) {
      console.error('Error al eliminar compra:', error)

      const errorAxios = error as {
        response?: { data?: { message?: string | string[] } }
      }
      const mensaje = errorAxios.response?.data?.message

      setErrorApi(
        Array.isArray(mensaje)
          ? mensaje.join(', ')
          : mensaje ?? 'No se pudo eliminar la compra.',
      )
    } finally {
      setEliminando(false)
    }
  }

  // Columnas de la tabla.
  const columnas: DataTableColumn<CompraBackend>[] = [
    {
      key: 'producto',
      label: 'Producto',
      render: (compra) =>
        compra.producto?.nombre ?? 'Producto no disponible',
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
      render: (compra) => {
        const unidad = compra.producto?.unidadMedida ?? ''
        const esEmpaque = esUnidadEmpaque(unidad)
        const unidadesContenidas = obtenerUnidadesContenidas({
          unidadesContenidas:
            compra.unidadesContenidas ??
            compra.producto?.unidadesContenidas,
        })
        const totalUnidades = compra.cantidad * unidadesContenidas

        return (
          <div>
            <div>
              {compra.cantidad} {unidad}
            </div>

            {esEmpaque && (
              <span className="inventario-producto-descripcion">
                {formatearNumeroCantidad(totalUnidades)} unidades
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: 'precioUnitario',
      label: 'Precio',
      render: (compra) =>
        `${Number(compra.precioUnitario).toFixed(2)} ${
          compra.monedaCodigo ?? compra.moneda?.tipoMoneda ?? ''
        }`,
    },
    {
      key: 'total',
      label: 'Total',
      render: (compra) =>
        `${Number(compra.total).toFixed(2)} ${
          compra.monedaCodigo ?? compra.moneda?.tipoMoneda ?? ''
        }`,
    },
    {
      key: 'monedaCodigo',
      label: 'Moneda',
      render: (compra) =>
        compra.monedaCodigo ?? compra.moneda?.tipoMoneda ?? '',
    },
    {
      key: 'fechaCompra',
      label: 'Fecha',
      render: (compra) =>
        compra.fechaCompra
          ? new Date(compra.fechaCompra).toLocaleDateString()
          : '',
    },
    {
      key: 'proveedor',
      label: 'Proveedor',
      render: (compra) => compra.proveedor || '—',
    },
  ]

  const cerrarFormulario = () => {
    limpiarFormulario()
    setMostrarFormulario(false)
    setErrorApi('')
  }

  return (
    <section className="admin-seccion inventario-seccion">
      <div className="admin-section-header">
        <div>
          <h2>Compras</h2>

          <p className="page-subtitle">
            Registra las compras de materiales e insumos de la clínica.
          </p>
        </div>
        <TablaAcciones
          tablaRef={tablaRef}
          nombre="Compras"
          onBorrar={borrarTodasLasCompras}
          accionPrincipal={
            <button
              type="button"
              className="btn btn-primary"
              onClick={abrirFormularioNuevo}
            >
              + Registrar compra
            </button>
          }
        />
      </div>

      {errorApi && !mostrarFormulario && (
        <div className="producto-form-error">
          {errorApi}
        </div>
      )}

      {mensajeExito && (
        <div className="success-box">
          {mensajeExito}
        </div>
      )}

      {mostrarFormulario && (
        <div className="modal-overlay" onClick={cerrarFormulario}>
          <div
            className="modal-card producto-form-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                {compraEditando
                  ? 'Editar compra'
                  : 'Registrar nueva compra'}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={cerrarFormulario}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <form onSubmit={registrarCompra}>
              <div className="campo-row">
                <div className="campo">
                  <label htmlFor="productoCompra">Producto *</label>

                  <select
                    id="productoCompra"
                    value={productoSeleccionado}
                    onChange={(e) =>
                      setProductoSeleccionado(e.target.value)
                    }
                    required
                  >
                    <option value="">Selecciona un producto</option>

                    {productosActivos.map((producto) => {
                      const resumen = resumenEmpaqueProducto(producto)

                      return (
                        <option key={producto.id} value={producto.id}>
                          {producto.codigo} - {producto.nombre}
                          {resumen ? ` (${resumen})` : ''}
                        </option>
                      )
                    })}
                  </select>

                  {productoActual && (
                    <small>
                      Stock actual:{' '}
                      {formatearCantidadEnUnidades(
                        productoActual,
                        productoActual.stock,
                      )}
                    </small>
                  )}
                </div>

                <div className="campo">
                  <label htmlFor="monedaCompra">Moneda *</label>

                  <select
                    id="monedaCompra"
                    value={monedaSeleccionada}
                    onChange={(e) =>
                      setMonedaSeleccionada(e.target.value)
                    }
                    required
                  >
                    <option value="">Selecciona una moneda</option>

                    {monedas.map((moneda) => (
                      <option key={moneda._id} value={moneda._id}>
                        {moneda.tipoMoneda}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="campo-row">
                <div className="campo">
                  <label htmlFor="cantidadCompra">
                    Cantidad
                    {esEmpaqueCompra
                      ? ` (${pluralEmpaqueCompra})`
                      : ''}{' '}
                    *
                  </label>

                  <input
                    id="cantidadCompra"
                    type="number"
                    min="1"
                    step="1"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    required
                  />

                  {esEmpaqueCompra && (
                    <small>
                      Cada {unidadEmpaqueCompra} trae{' '}
                      {formatearNumeroCantidad(unidadesContenidasCompra)}{' '}
                      unidades
                      {Number.isInteger(cantidadNumerica) &&
                      cantidadNumerica > 0
                        ? `. Total: ${formatearNumeroCantidad(
                            cantidadNumerica * unidadesContenidasCompra,
                          )} unidades.`
                        : '.'}
                    </small>
                  )}
                </div>

                <div className="campo">
                  <label htmlFor="precioCompra">
                    Precio{' '}
                    {esEmpaqueCompra
                      ? `por ${unidadEmpaqueCompra}`
                      : 'unitario'}{' '}
                    *
                  </label>

                  <input
                    id="precioCompra"
                    type="number"
                    min="0"
                    step="0.01"
                    value={precioUnitario}
                    onChange={(e) => setPrecioUnitario(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="campo-row">
                <div className="campo">
                  <label htmlFor="fechaCompra">Fecha de compra *</label>

                  <input
                    id="fechaCompra"
                    type="date"
                    value={fechaCompra}
                    onChange={(e) => setFechaCompra(e.target.value)}
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="proveedorCompra">Proveedor</label>

                  <input
                    id="proveedorCompra"
                    type="text"
                    value={proveedor}
                    onChange={(e) => setProveedor(e.target.value)}
                    placeholder="Nombre del proveedor"
                  />
                </div>
              </div>

              <div className="campo">
                <label htmlFor="observacionesCompra">Observaciones</label>

                <textarea
                  id="observacionesCompra"
                  rows={3}
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Detalles adicionales de la compra"
                />
              </div>

              <div className="compras-total">
                <span>Total de la compra</span>

                <strong>
                  {totalCalculado.toFixed(2)}{' '}
                  {monedas.find(
                    (moneda) => moneda._id === monedaSeleccionada,
                  )?.tipoMoneda ?? ''}
                </strong>
              </div>

              {errorApi && (
                <div className="producto-form-error">
                  {errorApi}
                </div>
              )}

              <div className="form-buttons">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={cerrarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : compraEditando
                      ? 'Guardar cambios'
                      : 'Registrar compra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="inventario-tabla-contenedor">
        <div className="inventario-tabla-header">
          <div>
            <h3>Historial de compras</h3>

            <p>
              {compras.length}{' '}
              {compras.length === 1
                ? 'compra registrada'
                : 'compras registradas'}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => void cargarDatos()}
            disabled={cargando}
          >
            {cargando ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>

        <DataTable
          columns={columnas}
          data={compras}
          loading={cargando}
          getRowId={(compra) => compra._id}
          tableRef={tablaRef}
          emptyMessage="Todavía no hay compras registradas."
          onEdit={abrirEdicion}
          onDelete={(compra) => setCompraEliminar(compra)}
        />
      </div>

      <ConfirmarEliminacion
        abierto={!!compraEliminar}
        titulo="Eliminar compra"
        textoConfirmar="Sí, eliminar"
        cargando={eliminando}
        onCancelar={() => setCompraEliminar(null)}
        onConfirmar={confirmarEliminacion}
      >
        {compraEliminar && (
          <p>
            ¿Estás seguro de que deseas eliminar la compra de{' '}
            <strong>
              {compraEliminar.producto?.nombre ??
                'producto no disponible'}
            </strong>{' '}
            ({compraEliminar.cantidad}{' '}
            {compraEliminar.producto?.unidadMedida ?? ''}
            {esUnidadEmpaque(compraEliminar.producto?.unidadMedida) &&
              ` — ${formatearNumeroCantidad(
                compraEliminar.cantidad *
                  obtenerUnidadesContenidas({
                    unidadesContenidas:
                      compraEliminar.unidadesContenidas ??
                      compraEliminar.producto?.unidadesContenidas,
                  }),
              )} unidades`}
            )?
          </p>
        )}
      </ConfirmarEliminacion>
    </section>
  )
}
