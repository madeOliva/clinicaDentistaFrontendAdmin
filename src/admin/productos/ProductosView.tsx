import { useEffect, useMemo, useRef, useState } from 'react'
import type { Producto, EstadoStock } from './productos.types'

import {
  getProductos,
  getCategorias,
  getMonedas,
  createProducto,
  updateProducto,
  deleteProducto,
  notificarComprasCambiaron,
} from '../../api'

import type { CategoriaBackend, MonedaBackend } from '../../api'

import ProductoFormModal from './ProductoFormModal'
import ConfirmacionEliminarModal from './ConfirmacionEliminarModal'
import {
  esUnidadEmpaque,
  formatearCantidadEnUnidades,
  formatearNumeroCantidad,
  obtenerUnidadesContenidas,
} from './unidades'
import TablaAcciones from '../../components/TablaAcciones'
import { borrarEnLote, crearErrorBorradoLote } from '../borrarEnLote'

import DataTable, {
  type DataTableColumn,
} from './DataTable'

export default function ProductosView() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [categoriasBackend, setCategoriasBackend] =
    useState<CategoriaBackend[]>([])
  const [monedas, setMonedas] = useState<MonedaBackend[]>([])

  const [cargando, setCargando] = useState(true)
  const [errorApi, setErrorApi] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [mostrarModal, setMostrarModal] = useState(false)
  const [productoEditando, setProductoEditando] =
    useState<Producto | null>(null)

  const [mostrarModalEliminar, setMostrarModalEliminar] =
    useState(false)

  const [productoEliminar, setProductoEliminar] =
    useState<Producto | null>(null)

  const [busqueda, setBusqueda] = useState('')

  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState('Todas')

  const [estadoSeleccionado, setEstadoSeleccionado] =
    useState('Todos')

  const tablaRef = useRef<HTMLTableElement>(null)

  // Cargar productos desde el backend.
  const cargarProductos = async () => {
    try {
      setCargando(true)
      setErrorApi('')

      const datos = await getProductos()
      setProductos(datos)
    } catch (error) {
      console.error('Error al cargar productos:', error)

      setErrorApi(
        'No se pudieron cargar los productos. Verifica la conexión con el servidor.',
      )
    } finally {
      setCargando(false)
    }
  }

  // Cargar categorías reales desde el backend.
  const cargarCategorias = async () => {
    try {
      const datos = await getCategorias()
      setCategoriasBackend(datos)
    } catch (error) {
      console.error('Error al cargar categorías:', error)
      setCategoriasBackend([])
    }
  }

  // Cargar monedas disponibles para la compra inicial del producto.
  const cargarMonedas = async () => {
    try {
      const datos = await getMonedas()
      setMonedas(datos)
    } catch (error) {
      console.error('Error al cargar monedas:', error)
      setMonedas([])
    }
  }

  useEffect(() => {
    void cargarProductos()
    void cargarCategorias()
    void cargarMonedas()
  }, [])

  async function borrarTodosLosProductos() {
    const resultado = await borrarEnLote(
      productos,
      (producto) => producto.id,
      deleteProducto,
      (producto) => producto.nombre,
    )
    await cargarProductos()
    const error = crearErrorBorradoLote(resultado, 'productos')
    if (error) throw error
  }

  // Categorías del filtro: únicamente las categorías activas.
  const categorias = useMemo(() => {
    const categoriasActivas = categoriasBackend
      .filter((categoria) => categoria.activa)
      .map((categoria) => categoria.nombre.trim())
      .filter(Boolean)

    return [
      'Todas',
      ...Array.from(new Set(categoriasActivas)),
    ]
  }, [categoriasBackend])

  // Determinar el estado del stock.
  const obtenerEstadoStock = (
    producto: Producto,
  ): EstadoStock => {
    if (producto.stock <= 0) {
      return 'Agotado'
    }

    if (producto.stock <= producto.stockMinimo) {
      return 'Stock bajo'
    }

    return 'Disponible'
  }

  // Resumen del inventario.
  const totalProductos = productos.length

  const totalCategorias = categoriasBackend.filter(
    (categoria) => categoria.activa,
  ).length

  const productosStockBajo = productos.filter(
    (producto) =>
      producto.stock > 0 &&
      producto.stock <= producto.stockMinimo,
  ).length

  const productosAgotados = productos.filter(
    (producto) => producto.stock <= 0,
  ).length

  // Filtrar productos.
  const productosFiltrados = productos.filter((producto) => {
    const textoBusqueda = busqueda.toLowerCase().trim()

    const coincideBusqueda =
      producto.nombre.toLowerCase().includes(textoBusqueda) ||
      producto.codigo.toLowerCase().includes(textoBusqueda)

    const coincideCategoria =
      categoriaSeleccionada === 'Todas' ||
      producto.categoria === categoriaSeleccionada

    const estadoProducto = obtenerEstadoStock(producto)

    const coincideEstado =
      estadoSeleccionado === 'Todos' ||
      estadoProducto === estadoSeleccionado

    return (
      coincideBusqueda &&
      coincideCategoria &&
      coincideEstado
    )
  })

  // Columnas de la tabla reutilizable.
  const columnas: DataTableColumn<Producto>[] = [
    {
      key: 'codigo',
      label: 'Código',
    },
    {
      key: 'nombre',
      label: 'Producto',
      render: (producto) => (
        <div>
          <div className="inventario-producto-nombre">
            {producto.nombre}
          </div>

          <span className="inventario-producto-descripcion">
            {producto.descripcion}
          </span>
        </div>
      ),
    },
    {
      key: 'categoria',
      label: 'Categoría',
    },
    {
      key: 'unidadMedida',
      label: 'Unidad',
      render: (producto) => (
        <div>
          <div>{producto.unidadMedida}</div>

          {esUnidadEmpaque(producto.unidadMedida) && (
            <span className="inventario-producto-descripcion">
              {formatearNumeroCantidad(
                obtenerUnidadesContenidas(producto),
              )}{' '}
              unidades por{' '}
              {producto.unidadMedida.toLowerCase()}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'precioCompra',
      label: 'Precio compra',
      render: (producto) =>
        producto.precioCompra.toLocaleString(),
    },
    {
      key: 'precioVenta',
      label: 'Precio venta',
      render: (producto) =>
        producto.precioVenta.toLocaleString(),
    },
    {
      key: 'stock',
      label: 'Stock total',
      render: (producto) => (
        <span className="inventario-stock">
          {formatearCantidadEnUnidades(producto, producto.stock)}
        </span>
      ),
    },
    {
      key: 'stockMinimo',
      label: 'Stock mínimo',
      render: (producto) =>
        esUnidadEmpaque(producto.unidadMedida)
          ? `${formatearNumeroCantidad(producto.stockMinimo)} unidades`
          : formatearNumeroCantidad(producto.stockMinimo),
    },
    {
      key: 'activo',
      label: 'Estado del stock',
      render: (producto) => {
        const estado = obtenerEstadoStock(producto)

        return (
          <span
            className={`inventario-estado inventario-estado-${estado
              .toLowerCase()
              .replace(' ', '-')}`}
          >
            {estado}
          </span>
        )
      },
    },
  ]

  // Abrir modal para agregar.
  const abrirModalAgregar = () => {
    setProductoEditando(null)
    setMostrarModal(true)
  }

  // Abrir modal para editar.
  const abrirModalEditar = (producto: Producto) => {
    setProductoEditando(producto)
    setMostrarModal(true)
  }

  // Cerrar modal.
  const cerrarModal = () => {
    setMostrarModal(false)
    setProductoEditando(null)
  }

  // Crear o actualizar producto en el backend.
  const guardarProducto = async (
    datos: Omit<Producto, 'id'> & { monedaId?: string },
  ): Promise<void> => {
    try {
      setGuardando(true)
      setErrorApi('')

      if (productoEditando) {
        const productoActualizado = await updateProducto(
          productoEditando.id,
          {
            codigo: datos.codigo,
            nombre: datos.nombre,
            descripcion: datos.descripcion,
            categoria: datos.categoria,
            unidadMedida: datos.unidadMedida,
            unidadesContenidas: datos.unidadesContenidas,
            precioCompra: datos.precioCompra,
            precioVenta: datos.precioVenta,
            stockMinimo: datos.stockMinimo,
            activo: datos.activo,
          },
        )

        setProductos((actuales) =>
          actuales.map((producto) =>
            producto.id === productoEditando.id
              ? productoActualizado
              : producto,
          ),
        )
      } else {
        const nuevoProducto = await createProducto(datos)

        setProductos((actuales) => [
          ...actuales,
          nuevoProducto,
        ])

        // Si se indicó stock inicial, el backend registró una compra.
        if (datos.stock > 0) {
          notificarComprasCambiaron()
        }
      }

      cerrarModal()
    } catch (error) {
      console.error('Error al guardar producto:', error)
      throw error
    } finally {
      setGuardando(false)
    }
  }

  // Abrir modal de eliminación.
  const abrirModalEliminar = (producto: Producto) => {
    setProductoEliminar(producto)
    setMostrarModalEliminar(true)
  }

  // Cerrar modal de eliminación.
  const cerrarModalEliminar = () => {
    setMostrarModalEliminar(false)
    setProductoEliminar(null)
  }

  // Eliminar producto desde el backend.
  const eliminarProducto = async (): Promise<void> => {
    if (!productoEliminar) return

    try {
      setErrorApi('')

      await deleteProducto(productoEliminar.id)

      setProductos((actuales) =>
        actuales.filter(
          (producto) => producto.id !== productoEliminar.id,
        ),
      )
    } catch (error) {
      console.error('Error al eliminar producto:', error)

      setErrorApi(
        'No se pudo eliminar el producto. Verifica si está relacionado con otros registros.',
      )

      throw error
    }
  }

  return (
    <div className="admin-seccion inventario-seccion">
      {/* Encabezado */}
      <div className="admin-section-header">
        <div>
          <h2>Productos</h2>

          <p className="page-subtitle">
            Gestiona los productos y consulta el estado de las existencias.
          </p>
        </div>
        <TablaAcciones
          tablaRef={tablaRef}
          nombre="Productos"
          onBorrar={borrarTodosLosProductos}
          accionPrincipal={
            <button
              type="button"
              className="btn btn-primary"
              onClick={abrirModalAgregar}
              disabled={cargando || guardando}
            >
              + Agregar producto
            </button>
          }
        />
      </div>

      {/* Error de conexión */}
      {errorApi && (
        <div className="producto-form-error">
          {errorApi}

          {cargando === false && productos.length === 0 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => void cargarProductos()}
              style={{ marginLeft: '1rem' }}
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {/* Tarjetas de resumen */}
      <div className="inventario-resumen">
        <div className="resumen-card inventario-card">
          <span className="resumen-label">
            Total de productos
          </span>

          <span className="resumen-valor">
            {totalProductos}
          </span>

          <span className="inventario-card-descripcion">
            Productos registrados
          </span>
        </div>

        <div className="resumen-card inventario-card">
          <span className="resumen-label">
            Categorías
          </span>

          <span className="resumen-valor">
            {totalCategorias}
          </span>

          <span className="inventario-card-descripcion">
            Categorías diferentes
          </span>
        </div>

        <div className="resumen-card inventario-card inventario-card-alerta">
          <span className="resumen-label">
            Stock bajo
          </span>

          <span className="resumen-valor">
            {productosStockBajo}
          </span>

          <span className="inventario-card-descripcion">
            Necesitan reposición
          </span>
        </div>

        <div className="resumen-card inventario-card inventario-card-agotado">
          <span className="resumen-label">
            Agotados
          </span>

          <span className="resumen-valor">
            {productosAgotados}
          </span>

          <span className="inventario-card-descripcion">
            Sin existencias
          </span>
        </div>
      </div>

      {/* Filtros */}
      <div className="inventario-filtros">
        <div className="inventario-busqueda">
          <label htmlFor="buscar-producto">
            Buscar producto
          </label>

          <input
            id="buscar-producto"
            type="text"
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="inventario-filtro">
          <label htmlFor="filtro-categoria">
            Categoría
          </label>

          <select
            id="filtro-categoria"
            value={categoriaSeleccionada}
            onChange={(e) =>
              setCategoriaSeleccionada(e.target.value)
            }
          >
            {categorias.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        <div className="inventario-filtro">
          <label htmlFor="filtro-estado">
            Estado del stock
          </label>

          <select
            id="filtro-estado"
            value={estadoSeleccionado}
            onChange={(e) =>
              setEstadoSeleccionado(e.target.value)
            }
          >
            <option value="Todos">Todos</option>
            <option value="Disponible">Disponible</option>
            <option value="Stock bajo">Stock bajo</option>
            <option value="Agotado">Agotado</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-outline inventario-limpiar"
          onClick={() => {
            setBusqueda('')
            setCategoriaSeleccionada('Todas')
            setEstadoSeleccionado('Todos')
          }}
        >
          Limpiar filtros
        </button>
      </div>

      {/* Tabla de productos */}
      <div className="inventario-tabla-contenedor">
        <div className="inventario-tabla-header">
          <div>
            <h3>Listado de productos</h3>

            <p>
              {productosFiltrados.length}{' '}
              {productosFiltrados.length === 1
                ? 'producto encontrado'
                : 'productos encontrados'}
            </p>
          </div>
        </div>

        <DataTable
          columns={columnas}
          data={productosFiltrados}
          loading={cargando}
          getRowId={(producto) => producto.id}
          tableRef={tablaRef}
          emptyMessage={
            errorApi
              ? 'No se pudieron mostrar los productos.'
              : 'No se encontraron productos con los filtros seleccionados.'
          }
          onEdit={abrirModalEditar}
          onDelete={abrirModalEliminar}
        />
      </div>

      {/* Modal agregar / editar */}
      {mostrarModal && (
        <ProductoFormModal
          key={productoEditando?.id ?? 'nuevo-producto'}
          producto={productoEditando}
          productos={productos}
          categorias={categoriasBackend}
          monedas={monedas}
          onGuardar={guardarProducto}
          onCerrar={cerrarModal}
        />
      )}

      {/* Modal de confirmación de eliminación */}
      {mostrarModalEliminar && productoEliminar && (
        <ConfirmacionEliminarModal
          nombreElemento={productoEliminar.nombre}
          onConfirmar={eliminarProducto}
          onCerrar={cerrarModalEliminar}
        />
      )}
    </div>
  )
}