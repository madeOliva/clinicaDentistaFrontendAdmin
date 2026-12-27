import { Campo, CampoArea, CampoSelect, CeldaInput, OpcionesRadio, SeccionHistoria } from './campos'
import type { EstomatologiaDatos } from './tipos'

const OPCIONES_SEXO = ['Femenino', 'Masculino']

const OPCIONES_ESCOLARIDAD = [
  'Ninguno',
  'Primaria',
  'Secundaria básica',
  'Obrero calificado',
  'Pre-universitario',
  'Técnico medio',
  'Universitario',
  'Ignorado',
]

const FILAS_DENTIGRAMA: { titulo: string; dientes: string[] }[] = [
  {
    titulo: 'Superior · Permanentes',
    dientes: ['18', '17', '16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26', '27', '28'],
  },
  {
    titulo: 'Superior · Temporales',
    dientes: ['55', '54', '53', '52', '51', '61', '62', '63', '64', '65'],
  },
  {
    titulo: 'Inferior · Temporales',
    dientes: ['85', '84', '83', '82', '81', '71', '72', '73', '74', '75'],
  },
  {
    titulo: 'Inferior · Permanentes',
    dientes: ['48', '47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37', '38'],
  },
]

export default function HistoriaEstomatologia({
  datos,
  onCambiar,
}: {
  datos: EstomatologiaDatos
  onCambiar: <K extends keyof EstomatologiaDatos>(campo: K, valor: EstomatologiaDatos[K]) => void
}) {
  const set = (campo: keyof EstomatologiaDatos) => (valor: string) => {
    if (campo === 'dentigrama') return
    onCambiar(campo as Exclude<keyof EstomatologiaDatos, 'dentigrama'>, valor)
  }

  function cambiarDiente(diente: string, valor: string) {
    onCambiar('dentigrama', { ...datos.dentigrama, [diente]: valor })
  }

  return (
    <div className="hc-form">
      <SeccionHistoria titulo="Historia Clínica Estomatológica · Datos generales">
        <div className="hc-grid hc-grid-5">
          <Campo etiqueta="Unidad" valor={datos.unidad} onCambiar={set('unidad')} />
          <Campo etiqueta="Consultorio" valor={datos.consultorio} onCambiar={set('consultorio')} />
          <Campo etiqueta="Fecha · Día" valor={datos.fechaDia} onCambiar={set('fechaDia')} />
          <Campo etiqueta="Fecha · Mes" valor={datos.fechaMes} onCambiar={set('fechaMes')} />
          <Campo etiqueta="Fecha · Año" valor={datos.fechaAnio} onCambiar={set('fechaAnio')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="1er Apellido" valor={datos.primerApellido} onCambiar={set('primerApellido')} />
          <Campo etiqueta="2do Apellido" valor={datos.segundoApellido} onCambiar={set('segundoApellido')} />
          <Campo etiqueta="Nombre(s)" valor={datos.nombres} onCambiar={set('nombres')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Edad (años cumplidos)" valor={datos.edad} onCambiar={set('edad')} tipo="number" />
          <OpcionesRadio
            leyenda="Sexo"
            nombre="est-sexo"
            opciones={OPCIONES_SEXO}
            valor={datos.sexo}
            onCambiar={set('sexo')}
          />
          <CampoSelect
            etiqueta="Escolaridad"
            valor={datos.escolaridad}
            onCambiar={set('escolaridad')}
            opciones={OPCIONES_ESCOLARIDAD}
          />
        </div>

        <div className="hc-grid hc-grid-4">
          <Campo
            etiqueta="Residencia habitual (calle, carretera, finca, etc.)"
            valor={datos.residencia}
            onCambiar={set('residencia')}
            className="hc-col-span-2"
          />
          <Campo etiqueta="No. o km" valor={datos.noKm} onCambiar={set('noKm')} />
          <Campo etiqueta="Edificio" valor={datos.edificio} onCambiar={set('edificio')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Apartamento" valor={datos.apartamento} onCambiar={set('apartamento')} />
          <Campo
            etiqueta="Entre calles, bloque, zona, reparto"
            valor={datos.entreCalles}
            onCambiar={set('entreCalles')}
            className="hc-col-span-2"
          />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Localidad" valor={datos.localidad} onCambiar={set('localidad')} />
          <Campo etiqueta="Municipio" valor={datos.municipio} onCambiar={set('municipio')} />
          <Campo etiqueta="Provincia" valor={datos.provincia} onCambiar={set('provincia')} />
        </div>

        <Campo etiqueta="Alergia(s)" valor={datos.alergias} onCambiar={set('alergias')} />
      </SeccionHistoria>

      <SeccionHistoria titulo="Motivo de consulta">
        <CampoArea
          etiqueta="Motivo de consulta"
          valor={datos.motivoConsulta}
          onCambiar={set('motivoConsulta')}
          filas={2}
        />
      </SeccionHistoria>

      <SeccionHistoria titulo="Historia de la enfermedad actual">
        <CampoArea
          etiqueta="Historia de la enfermedad actual"
          valor={datos.historiaEnfermedadActual}
          onCambiar={set('historiaEnfermedadActual')}
          filas={5}
        />
      </SeccionHistoria>

      <SeccionHistoria titulo="Antecedentes patológicos">
        <CampoArea
          etiqueta="Antecedentes patológicos"
          ayuda="(Personal, familiar) hemorrágicas; reacción a medicamentos, enfermedades sistémicas..."
          valor={datos.antecedentesPatologicos}
          onCambiar={set('antecedentesPatologicos')}
          filas={3}
        />
      </SeccionHistoria>

      <SeccionHistoria titulo="Hábitos">
        <CampoArea
          etiqueta="Hábitos"
          ayuda="Cepillado, succión digital, onicofagia, lengua protráctil, bruxismo, tabaquismo, alcohol, café, otros..."
          valor={datos.habitos}
          onCambiar={set('habitos')}
          filas={3}
        />
      </SeccionHistoria>

      <SeccionHistoria titulo="Examen físico general">
        <CampoArea
          etiqueta="Examen físico general"
          ayuda="Piel, mucosas, hábito externo..."
          valor={datos.examenFisicoGeneral}
          onCambiar={set('examenFisicoGeneral')}
          filas={3}
        />
      </SeccionHistoria>

      <SeccionHistoria titulo="Examen del PDC">
        <CampoArea
          etiqueta="Examen del PDC"
          valor={datos.examenPdc}
          onCambiar={set('examenPdc')}
          filas={3}
        />
      </SeccionHistoria>

      <SeccionHistoria
        titulo="Dentigrama"
        descripcion="Anota los hallazgos por diente (vestibular-labial / palatal-lingual)."
      >
        {FILAS_DENTIGRAMA.map((fila) => (
          <div className="hc-dentigrama-bloque" key={fila.titulo}>
            <span className="hc-subtitulo">{fila.titulo}</span>
            <div className="hc-dientes">
              {fila.dientes.map((diente) => (
                <label className="hc-diente" key={diente}>
                  <span>{diente}</span>
                  <CeldaInput
                    valor={datos.dentigrama[diente] ?? ''}
                    onCambiar={(valor) => cambiarDiente(diente, valor)}
                    etiqueta={`Diente ${diente}`}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </SeccionHistoria>

      <SeccionHistoria titulo="Diagnóstico y plan de tratamiento">
        <Campo
          etiqueta="Clasificación epidemiológica"
          valor={datos.clasificacionEpidemiologica}
          onCambiar={set('clasificacionEpidemiologica')}
        />
        <CampoArea
          etiqueta="Diagnóstico"
          valor={datos.diagnostico}
          onCambiar={set('diagnostico')}
          filas={4}
        />
        <CampoArea
          etiqueta="Plan de tratamiento"
          valor={datos.planTratamiento}
          onCambiar={set('planTratamiento')}
          filas={6}
        />
      </SeccionHistoria>
    </div>
  )
}
