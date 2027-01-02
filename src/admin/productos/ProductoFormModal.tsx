
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Producto } from './productos.types'
import type { CategoriaBackend, MonedaBackend } from '../../api'
import {
  esUnidadEmpaque,
  formatearCantidadEnUnidades,
  formatearNumeroCantidad,
  obtenerUnidadesContenidas,
  pluralizarUnidadEmpaque,
} from './unidades'

interface ProductoFormModalProps {
  producto?: Producto | null
  productos: Producto[]
  categorias: CategoriaBackend[]
  monedas: MonedaBackend[]
  onGuardar: (
    producto: Omit<Producto, 'id'> & { monedaId?: string },
  ) => Promise<void>
  onCerrar: () => void
}

interface ProductoForm {
  codigo: string
  nombre: string
  descripcion: string
  categoria: string
  unidadMedida: string
  unidadesContenidas: string
  precioCompra: string
  precioVenta: string
  stock: string
  stockMinimo: string
  activo: boolean
  monedaId: string
}

export default function ProductoFormModal({
  producto,
  productos,
  categorias,
  monedas,
  onGuardar,
  onCerrar,
}: ProductoFormModalProps) {
  const editando = Boolean(producto)

  const [form, setForm] = useState<ProductoForm>(() => {
    if (!producto) {
      return {
        codigo: '',
        nombre: '',
        descripcion: '',
        categoria: '',
        unidadMedida: 'Unidad',
        unidadesContenidas: '1',
        precioCompra: '',
        precioVenta: '',
        stock: '0',
        stockMinimo: '0',
        activo: true,
        monedaId: monedas[0]?._id ?? '',
      }
    }

    return {
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      categoria: producto.categoria,
      unidadMedida: producto.unidadMedida,
      unidadesContenidas: String(
        obtenerUnidadesContenidas(producto),
      ),
      precioCompra: String(producto.precioCompra),
      precioVenta: String(producto.precioVenta),
      stock: String(producto.stock),
      stockMinimo: String(producto.stockMinimo),
      activo: producto.activo,
      monedaId: '',
    }
  })

  const [error, setError] = useState('')

  // Seleccionar automáticamente la primera moneda disponible si las
  // monedas terminan de cargarse con el modal abierto.
  useEffect(() => {
    if (editando || form.monedaId || monedas.length === 0) return

    setForm((actual) => ({
      ...actual,
      monedaId: monedas[0]._id,
    }))
  }, [editando, form.monedaId, monedas])

  const esEmpaque = esUnidadEmpaque(form.unidadMedida)
  const unidadEmpaque = form.unidadMedida.trim().toLowerCase()
  const pluralEmpaque = pluralizarUnidadEmpaque(form.unidadMedida, 2)
  const unidadesContenidasNumero = Number(form.unidadesContenidas)
  const unidadesContenidasValidas =
    !esEmpaque ||
    (form.unidadesContenidas.trim() !== '' &&
      Number.isInteger(unidadesContenidasNumero) &&
      unidadesContenidasNumero >= 1)

  const stockInicialNumero = Number(form.stock)
  const requiereCompra =
    !editando &&
    form.stock.trim() !== '' &&
    Number.isInteger(stockInicialNumero) &&
    stockInicialNumero > 0

  const stockInicialEnUnidades =
    esEmpaque &&
    unidadesContenidasValidas &&
    !editando &&
    form.stock.trim() !== '' &&
    Number.isInteger(stockInicialNumero) &&
    stockInicialNumero > 0
      ? stockInicialNumero * unidadesContenidasNumero
      : null

  const actualizarCampo = (
    campo: keyof ProductoForm,
    valor: string | boolean,
  ) => {
    setForm((actual) => ({
      ...actual,
      [campo]: valor,
    }))
  }

  const actualizarUnidadMedida = (valor: string) => {
    setForm((actual) => {
      const eraEmpaque = esUnidadEmpaque(actual.unidadMedida)
      const esEmpaqueNuevo = esUnidadEmpaque(valor)

      return {
        ...actual,
        unidadMedida: valor,
        unidadesContenidas: esEmpaqueNuevo
          ? eraEmpaque
            ? actual.unidadesContenidas
            : ''
          : '1',
      }
    })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const codigo = form.codigo.trim().toUpperCase()
    const nombre = form.nombre.trim()
    const categoria = form.categoria.trim()
    const unidadMedida = form.unidadMedida.trim()

    if (!codigo || !nombre || !categoria || !unidadMedida) {
      setError('Completa todos los campos obligatorios.')
      return
    }

    if (esEmpaque && !unidadesContenidasValidas) {
      setError(
        `Indica cuántas unidades trae cada ${unidadEmpaque}. Debe ser un entero mayor que cero.`,
      )
      return
    }

    const unidadesContenidas = esEmpaque ? unidadesContenidasNumero : 1

    const codigoExiste = productos.some(
      (p) =>
        p.codigo.trim().toUpperCase() === codigo &&
        p.id !== producto?.id,
    )

    if (codigoExiste) {
      setError('Ya existe un producto con ese código.')
      return
    }

    const precioCompra = Number(form.precioCompra)
    const precioVenta = Number(form.precioVenta)
    const stockMinimo = Number(form.stockMinimo)

    if (
      form.precioCompra.trim() === '' ||
      form.precioVenta.trim() === '' ||
      !Number.isFinite(precioCompra) ||
      !Number.isFinite(precioVenta) ||
      precioCompra < 0 ||
      precioVenta < 0
    ) {
      setError('Los precios deben ser números válidos y no negativos.')
      return
    }

    if (
      form.stockMinimo.trim() === '' ||
      !Number.isInteger(stockMinimo) ||
      stockMinimo < 0
    ) {
      setError('El stock mínimo debe ser un entero no negativo.')
      return
    }

    let stock = 0

    if (!editando) {
      stock = Number(form.stock)

      if (
        form.stock.trim() === '' ||
        !Number.isInteger(stock) ||
        stock < 0
      ) {
        setError('El stock inicial debe ser un entero no negativo.')
        return
      }
    } else if (producto) {
      // Al editar, el stock se conserva.
      stock = producto.stock
    }

    if (requiereCompra) {
      if (monedas.length === 0) {
        setError(
          'No hay monedas registradas. Crea una moneda antes de agregar stock inicial.',
        )
        return
      }

      if (!form.monedaId) {
        setError('Selecciona la moneda de compra para el stock inicial.')
        return
      }
    }

    try {
      await onGuardar({
        codigo,
        nombre,
        descripcion: form.descripcion.trim(),
        categoria,
        unidadMedida,
        unidadesContenidas,
        precioCompra,
        precioVenta,
        stock,
        stockMinimo,
        activo: form.activo,
        ...(requiereCompra ? { monedaId: form.monedaId } : {}),
      })
    } catch (error) {
      const mensaje = (
        error as {
          response?: {
            data?: {
              message?: string | string[]
            }
          }
        }
      )?.response?.data?.message

      setError(
        Array.isArray(mensaje)
          ? mensaje.join(', ')
          : mensaje || 'No se pudo guardar el producto.',
      )
    }
  }

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div
        className="modal-card producto-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{editando ? 'Editar producto' : 'Agregar producto'}</h2>

          <button
            type="button"
            className="modal-close"
            onClick={onCerrar}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="campo-row">
            <div className="campo">
              <label htmlFor="producto-codigo">Código *</label>
              <input
                id="producto-codigo"
                value={form.codigo}
                onChange={(e) => actualizarCampo('codigo', e.target.value)}
                placeholder="Ej. PROD-001"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="producto-nombre">Nombre *</label>
              <input
                id="producto-nombre"
                value={form.nombre}
                onChange={(e) => actualizarCampo('nombre', e.target.value)}
                placeholder="Nombre del producto"
                required
              />
            </div>
          </div>

          <div className="campo-row">
            <div className="campo">
              <label htmlFor="producto-categoria">Categoría *</label>
              <select
                id="producto-categoria"
                value={form.categoria}
                onChange={(e) => actualizarCampo('categoria', e.target.value)}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias
                  .filter((categoria) => categoria.activa)
                  .map((categoria) => (
                    <option key={categoria._id} value={categoria.nombre}>
                      {categoria.nombre}
                    </option>
                  ))}
                {producto?.categoria &&
                  !categorias.some(
                    (categoria) => categoria.nombre === producto.categoria,
                  ) && (
                    <option value={producto.categoria}>
                      {producto.categoria} (categoría actual)
                    </option>
                  )}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="producto-unidad">Unidad de medida *</label>
              <select
                id="producto-unidad"
                value={form.unidadMedida}
                onChange={(e) =>
                  actualizarUnidadMedida(e.target.value)
                }
                required
              >
                <option value="Unidad">Unidad</option>
                <option value="Kg">Kilogramo (Kg)</option>
                <option value="Gramo">Gramo</option>
                <option value="Litro">Litro</option>
                <option value="Mililitro">Mililitro</option>
                <option value="Paquete">Paquete</option>
                <option value="Caja">Caja</option>
                <option value="Frasco">Frasco</option>
                <option value="Metro">Metro</option>
              </select>
            </div>
          </div>

          {esEmpaque && (
            <div className="campo-row">
              <div className="campo">
                <label htmlFor="producto-unidades-contenidas">
                  Unidades por {unidadEmpaque} *
                </label>
                <input
                  id="producto-unidades-contenidas"
                  type="number"
                  min="1"
                  step="1"
                  value={form.unidadesContenidas}
                  onChange={(e) =>
                    actualizarCampo(
                      'unidadesContenidas',
                      e.target.value,
                    )
                  }
                  placeholder="Ej. 100"
                  required
                />
                <small>
                  Cantidad de unidades individuales que trae cada{' '}
                  {unidadEmpaque}.
                </small>
              </div>
            </div>
          )}

          <div className="campo-row">
            <div className="campo">
              <label htmlFor="producto-precio-compra">
                Precio de compra
                {esEmpaque ? ` (por ${unidadEmpaque})` : ''} *
              </label>
              <input
                id="producto-precio-compra"
                type="number"
                min="0"
                step="0.01"
                value={form.precioCompra}
                onChange={(e) =>
                  actualizarCampo('precioCompra', e.target.value)
                }
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="producto-precio-venta">Precio de venta *</label>
              <input
                id="producto-precio-venta"
                type="number"
                min="0"
                step="0.01"
                value={form.precioVenta}
                onChange={(e) =>
                  actualizarCampo('precioVenta', e.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="campo-row">
            <div className="campo">
              <label htmlFor="producto-stock-minimo">
                Stock mínimo{esEmpaque ? ' (unidades)' : ''} *
              </label>
              <input
                id="producto-stock-minimo"
                type="number"
                min="0"
                step="1"
                value={form.stockMinimo}
                onChange={(e) =>
                  actualizarCampo('stockMinimo', e.target.value)
                }
                required
              />
              {esEmpaque && (
                <small>Se expresa en unidades individuales.</small>
              )}
            </div>

            {!editando ? (
              <div className="campo">
                <label htmlFor="producto-stock-inicial">
                  {esEmpaque
                    ? `Cantidad inicial (${pluralEmpaque}) *`
                    : 'Cantidad inicial (stock) *'}
                </label>
                <input
                  id="producto-stock-inicial"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => actualizarCampo('stock', e.target.value)}
                  required
                />
                <small>
                  {esEmpaque ? (
                    <>
                      Si indicas una cantidad mayor que 0, se registrará
                      como una compra de {pluralEmpaque} por el precio de
                      compra.
                      {stockInicialEnUnidades !== null && (
                        <>
                          {' '}
                          Equivale a{' '}
                          {formatearNumeroCantidad(
                            stockInicialEnUnidades,
                          )}{' '}
                          unidades individuales.
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      Si indicas una cantidad mayor que 0, se registrará
                      como una compra por el precio de compra.
                    </>
                  )}
                </small>
              </div>
            ) : (
              <div className="campo">
                <label htmlFor="producto-stock-actual">
                  Stock actual{esEmpaque ? ' (unidades)' : ''}
                </label>
                <input
                  id="producto-stock-actual"
                  type="number"
                  value={producto?.stock ?? 0}
                  disabled
                />
                <small>
                  {producto && esEmpaque
                    ? `${formatearCantidadEnUnidades(
                        producto,
                        producto.stock,
                      )}. `
                    : ''}
                  El stock se modificará desde el módulo de movimientos.
                </small>
              </div>
            )}
          </div>

          {requiereCompra && (
            <div className="campo">
              <label htmlFor="producto-moneda-compra">
                Moneda de compra *
              </label>
              <select
                id="producto-moneda-compra"
                value={form.monedaId}
                onChange={(e) => actualizarCampo('monedaId', e.target.value)}
                required
              >
                <option value="">Selecciona una moneda</option>
                {monedas.map((moneda) => (
                  <option key={moneda._id} value={moneda._id}>
                    {moneda.tipoMoneda}
                  </option>
                ))}
              </select>
              {monedas.length === 0 && (
                <small>
                  No hay monedas registradas. Crea una moneda para poder
                  registrar la compra inicial.
                </small>
              )}
            </div>
          )}

          <div className="campo">
            <label htmlFor="producto-descripcion">Descripción</label>
            <textarea
              id="producto-descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) => actualizarCampo('descripcion', e.target.value)}
              placeholder="Descripción del producto..."
            />
          </div>

          <div className="campo">
            <label>
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => actualizarCampo('activo', e.target.checked)}
              />
              Producto activo
            </label>
          </div>

          {error && <div className="producto-form-error">{error}</div>}

          <div className="form-buttons">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCerrar}
            >
              Cancelar
            </button>

            <button type="submit" className="btn btn-primary">
              {editando ? 'Guardar cambios' : 'Agregar producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
