import type { ReactNode } from 'react'

// Campo de texto con la etiqueta arriba, igual que los formularios del panel.
export function Campo({
  etiqueta,
  valor,
  onCambiar,
  tipo = 'text',
  placeholder,
  className = '',
}: {
  etiqueta: string
  valor: string
  onCambiar: (valor: string) => void
  tipo?: 'text' | 'number' | 'date'
  placeholder?: string
  className?: string
}) {
  return (
    <label className={`hc-campo ${className}`}>
      <span className="hc-campo-etiqueta">{etiqueta}</span>
      <input
        className="hc-input"
        type={tipo}
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  )
}

// Campo de texto compacto para tablas y rejillas (sin etiqueta visible).
export function CeldaInput({
  valor,
  onCambiar,
  etiqueta,
  tipo = 'text',
}: {
  valor: string
  onCambiar: (valor: string) => void
  etiqueta: string
  tipo?: 'text' | 'number'
}) {
  return (
    <input
      className="hc-input hc-input-celda"
      type={tipo}
      value={valor}
      onChange={(e) => onCambiar(e.target.value)}
      aria-label={etiqueta}
    />
  )
}

// Área de texto con etiqueta arriba.
export function CampoArea({
  etiqueta,
  valor,
  onCambiar,
  filas = 3,
  placeholder,
  ayuda,
  className = '',
}: {
  etiqueta: string
  valor: string
  onCambiar: (valor: string) => void
  filas?: number
  placeholder?: string
  ayuda?: string
  className?: string
}) {
  return (
    <label className={`hc-campo ${className}`}>
      <span className="hc-campo-etiqueta">{etiqueta}</span>
      {ayuda && <small className="hc-campo-ayuda">{ayuda}</small>}
      <textarea
        className="hc-input hc-textarea"
        rows={filas}
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  )
}

// Lista desplegable con etiqueta arriba.
export function CampoSelect({
  etiqueta,
  valor,
  onCambiar,
  opciones,
  placeholder = 'Selecciona una opción',
  className = '',
}: {
  etiqueta: string
  valor: string
  onCambiar: (valor: string) => void
  opciones: string[]
  placeholder?: string
  className?: string
}) {
  return (
    <label className={`hc-campo ${className}`}>
      <span className="hc-campo-etiqueta">{etiqueta}</span>
      <select className="hc-input hc-select" value={valor} onChange={(e) => onCambiar(e.target.value)}>
        <option value="">{placeholder}</option>
        {opciones.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </select>
    </label>
  )
}

// Grupo de opciones tipo botón circular (radio), con el azul del panel.
export function OpcionesRadio({
  leyenda,
  nombre,
  opciones,
  valor,
  onCambiar,
  className = '',
}: {
  leyenda: ReactNode
  nombre: string
  opciones: string[]
  valor: string
  onCambiar: (valor: string) => void
  className?: string
}) {
  return (
    <div className={`hc-campo ${className}`}>
      <span className="hc-campo-etiqueta">{leyenda}</span>
      <div className="hc-radio-grupo" role="radiogroup" aria-label={typeof leyenda === 'string' ? leyenda : nombre}>
        {opciones.map((opcion) => (
          <label
            key={opcion}
            className={`hc-radio-opcion ${valor === opcion ? 'activa' : ''}`}
          >
            <input
              type="radio"
              name={nombre}
              value={opcion}
              checked={valor === opcion}
              onChange={() => onCambiar(opcion)}
            />
            <span>{opcion}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

// Título de bloque dentro de la historia clínica.
export function SeccionHistoria({
  titulo,
  descripcion,
  children,
}: {
  titulo: string
  descripcion?: string
  children: ReactNode
}) {
  return (
    <section className="hc-seccion">
      <h4 className="hc-seccion-titulo">{titulo}</h4>
      {descripcion && <p className="hc-seccion-descripcion">{descripcion}</p>}
      {children}
    </section>
  )
}
