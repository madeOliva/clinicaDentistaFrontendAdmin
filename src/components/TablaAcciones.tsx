import { useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import ConfirmarEliminacion from './ConfirmarEliminacion'
import { mensajeErrorApi } from '../admin/borrarEnLote'

interface TablaAccionesProps {
  tablaRef: RefObject<HTMLTableElement | null>
  nombre: string
  onBorrar?: () => Promise<void>
  permitirBorrar?: boolean
  accionPrincipal?: ReactNode
}

interface EscritorArchivo {
  write: (datos: Blob) => Promise<void>
  close: () => Promise<void>
}

interface SelectorArchivo {
  createWritable: () => Promise<EscritorArchivo>
}

interface VentanaConSelector extends Window {
  showSaveFilePicker?: (opciones: {
    suggestedName?: string
    types?: {
      description: string
      accept: Record<string, string[]>
    }[]
  }) => Promise<SelectorArchivo>
}

interface TablaExtraida {
  encabezados: string[]
  filas: string[][]
}

function extraerTabla(tabla: HTMLTableElement): TablaExtraida {
  const encabezadosCrudos: string[] = []
  const columnasAccion = new Set<number>()

  tabla.querySelectorAll('thead tr').forEach((fila, indiceFila) => {
    fila.querySelectorAll('th').forEach((th, indice) => {
      const texto = (th.textContent ?? '').trim()

      if (indiceFila === 0) {
        encabezadosCrudos.push(texto)
      }

      if (/^acciones$/i.test(texto)) {
        columnasAccion.add(indice)
      }
    })
  })

  const filas: string[][] = []

  tabla.querySelectorAll('tbody tr').forEach((fila) => {
    const celdas = Array.from(fila.querySelectorAll('td'))

    const esFilaVacia =
      celdas.length === 1 && (celdas[0].colSpan ?? 1) > 1

    if (esFilaVacia) return

    const valores = celdas
      .map((celda, indice) =>
        columnasAccion.has(indice)
          ? null
          : (celda.textContent ?? '').replace(/\s+/g, ' ').trim(),
      )
      .filter((valor): valor is string => valor !== null)

    if (valores.length > 0) {
      filas.push(valores)
    }
  })

  const encabezados = encabezadosCrudos.filter(
    (_, indice) => !columnasAccion.has(indice),
  )

  return { encabezados, filas }
}

function nombreArchivo(nombre: string): string {
  const fecha = new Date().toISOString().slice(0, 10)
  const base = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return `${base || 'tabla'}-${fecha}.pdf`
}

export default function TablaAcciones({
  tablaRef,
  nombre,
  onBorrar,
  permitirBorrar = true,
  accionPrincipal,
}: TablaAccionesProps) {
  const [confirmando, setConfirmando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [generandoPdf, setGenerandoPdf] = useState(false)
  const [error, setError] = useState('')

  async function confirmarBorrar() {
    if (!onBorrar) {
      setConfirmando(false)
      return
    }

    setBorrando(true)
    setError('')

    try {
      await onBorrar()
      setConfirmando(false)
    } catch (err) {
      // Se cierra el modal para que el usuario vea el resultado y el motivo
      // por el que algunos registros no se pudieron eliminar.
      setConfirmando(false)
      setError(mensajeErrorApi(err, 'No se pudieron borrar los datos.'))
    } finally {
      setBorrando(false)
    }
  }

  async function generarPdf() {
    const tabla = tablaRef.current

    if (!tabla) return

    const { encabezados, filas } = extraerTabla(tabla)

    if (filas.length === 0) {
      setError('No hay datos para exportar.')
      return
    }

    setGenerandoPdf(true)
    setError('')

    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      })

      doc.setFontSize(14)
      doc.text(nombre, 40, 40)

      autoTable(doc, {
        head: [encabezados],
        body: filas,
        startY: 60,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 4,
          overflow: 'linebreak',
        },
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
      })

      const archivo = nombreArchivo(nombre)
      const ventana = window as VentanaConSelector

      if (ventana.showSaveFilePicker) {
        try {
          const selector = await ventana.showSaveFilePicker({
            suggestedName: archivo,
            types: [
              {
                description: 'Documento PDF',
                accept: { 'application/pdf': ['.pdf'] },
              },
            ],
          })

          const escritor = await selector.createWritable()
          await escritor.write(doc.output('blob'))
          await escritor.close()
          return
        } catch (err) {
          if (
            err instanceof Error &&
            err.name === 'AbortError'
          ) {
            return
          }

          doc.save(archivo)
          return
        }
      }

      doc.save(archivo)
    } catch (err) {
      console.error('Error al generar el PDF:', err)
      setError('No se pudo generar el PDF.')
    } finally {
      setGenerandoPdf(false)
    }
  }

  return (
    <>
      <div className="tabla-acciones">
        {accionPrincipal}

        {permitirBorrar && onBorrar && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setError('')
              setConfirmando(true)
            }}
            disabled={borrando}
          >
            Borrar
          </button>
        )}

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void generarPdf()}
          disabled={generandoPdf}
        >
          {generandoPdf ? 'Generando PDF...' : 'PDF'}
        </button>

        {error && (
          <span className="tabla-acciones-error">{error}</span>
        )}
      </div>

      {permitirBorrar && onBorrar && (
        <ConfirmarEliminacion
          abierto={confirmando}
          titulo={`Borrar ${nombre}`}
          textoConfirmar="Sí, borrar todo"
          cargando={borrando}
          onCancelar={() => {
            if (!borrando) setConfirmando(false)
          }}
          onConfirmar={confirmarBorrar}
        >
          <p>
            ¿Seguro que deseas eliminar permanentemente todos
            los registros de <strong>{nombre}</strong>? Esta
            acción no se puede deshacer.
          </p>
        </ConfirmarEliminacion>
      )}
    </>
  )
}
