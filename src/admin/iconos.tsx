import type { ReactElement } from 'react'

export type NombreIcono =
  | 'home'
  | 'servicios'
  | 'clientes'
  | 'usuarios'
  | 'citas'
  | 'campana'
  | 'inventario'
  | 'productos'
  | 'compras'
  | 'movimientos'
  | 'stock'
  | 'finanzas'
  | 'nomenclador'
  | 'monedas'
  | 'ajustes'
  | 'logout'
  | 'menu'
  | 'muela'
  | 'lista'
  | 'historia'
  | 'categorias'
  | 'perfil'

export function Icono({ nombre, size = 18 }: { nombre: NombreIcono; size?: number }) {
  const caminos: Record<NombreIcono, ReactElement> = {
    home: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="5" rx="1" />
        <rect x="13" y="10" width="8" height="11" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
      </>
    ),

    servicios: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M3 12h18" />
        <path d="M10 12v2h4v-2" />
      </>
    ),

    lista: (
      <>
        <path d="M9 6h11" />
        <path d="M9 12h11" />
        <path d="M9 18h11" />
        <path d="M4 6h.01" />
        <path d="M4 12h.01" />
        <path d="M4 18h.01" />
      </>
    ),

    historia: (
      <>
        <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z" />
        <path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2" />
        <path d="M12 11v6" />
        <path d="M9 14h6" />
      </>
    ),

    clientes: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),

    usuarios: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
        <path d="M19 8v6" />
        <path d="M22 11h-6" />
      </>
    ),

    categorias: (
      <>
        <path d="M20.59 13.41 12 22l-9-9V3h10l7.59 7.59a2 2 0 0 1 0 2.82Z" />
        <circle cx="7.5" cy="7.5" r="1.5" />
      </>
    ),

    citas: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),

    campana: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),

    inventario: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 8 9 5 9-5" />
        <path d="M3 8v9l9 5 9-5V8" />
        <path d="M12 13v9" />
      </>
    ),

    productos: (
      <>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
        <path d="m7.5 4.27 9 5.15" />
      </>
    ),

    compras: (
      <>
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </>
    ),

    movimientos: (
      <>
        <path d="M7 7h14l-4-4" />
        <path d="m21 7-4 4" />
        <path d="M17 17H3l4 4" />
        <path d="m3 17 4-4" />
      </>
    ),

    stock: (
      <>
        <path d="M3 21h18" />
        <path d="M5 21V8h14v13" />
        <path d="M3 8h18l-2-5H5L3 8Z" />
        <path d="M9 12v3M15 12v3" />
      </>
    ),

    finanzas: (
      <>
        <path d="M3 3v18h18" />
        <rect x="7" y="12" width="3" height="6" />
        <rect x="12" y="8" width="3" height="10" />
        <rect x="17" y="4" width="3" height="14" />
      </>
    ),

    nomenclador: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        <path d="M8 7h8M8 11h8" />
      </>
    ),

    monedas: (
      <>
        <ellipse cx="9" cy="7" rx="6" ry="3" />
        <path d="M3 7v5c0 1.66 2.69 3 6 3 1.2 0 2.32-.17 3.27-.47" />
        <path d="M3 12v5c0 1.66 2.69 3 6 3 1.66 0 3.16-.43 4.5-1.1" />
        <ellipse cx="16" cy="15" rx="5" ry="2.5" />
        <path d="M11 15v4c0 1.38 2.24 2.5 5 2.5s5-1.12 5-2.5v-4" />
      </>
    ),

    ajustes: (
      <>
        <path d="M4 21v-7" />
        <path d="M4 10V3" />
        <path d="M12 21v-9" />
        <path d="M12 8V3" />
        <path d="M20 21v-5" />
        <path d="M20 12V3" />
        <path d="M1 14h6" />
        <path d="M9 8h6" />
        <path d="M17 16h6" />
      </>
    ),

    logout: (
      <>
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
      </>
    ),

    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),

    muela: (
      <>
        <path d="M7 3c-2 0-4 2-4 5 0 4 2 5 3 10 .5 2 1.5 3 3 3 2 0 2-5 3-5s1 5 3 5c1.5 0 2.5-1 3-3 1-5 3-6 3-10 0-3-2-5-4-5-2 0-3 1-5 1S9 3 7 3Z" />
      </>
    ),

    perfil: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {caminos[nombre]}
    </svg>
  )
}