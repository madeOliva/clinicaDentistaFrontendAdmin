import { Campo, CampoArea, CeldaInput, SeccionHistoria } from './campos'
import type { OrtodonciaDatos } from './tipos'

const HABITOS = [
  { etiqueta: 'Succión digital', ant: 'succionDigitalAnt', act: 'succionDigitalAct' },
  { etiqueta: 'Biberón', ant: 'biberonAnt', act: 'biberonAct' },
  { etiqueta: 'Empuje lingual', ant: 'empujeLingualAnt', act: 'empujeLingualAct' },
  { etiqueta: 'Resp. bucal', ant: 'respBucalAnt', act: 'respBucalAct' },
  { etiqueta: 'Tete', ant: 'teteAnt', act: 'teteAct' },
  { etiqueta: 'Onicofagia', ant: 'onicofagiaAnt', act: 'onicofagiaAct' },
  { etiqueta: 'Queilofagia', ant: 'queilofagiaAnt', act: 'queilofagiaAct' },
  { etiqueta: 'Bruxismo', ant: 'bruxismoAnt', act: 'bruxismoAct' },
  { etiqueta: 'Otros', ant: 'otrosAnt', act: 'otrosAct' },
] as const

const DIENTES_MODELOS = ['6', '5', '4', '3', '2', '1', '1', '2', '3', '5', '6']

export default function HistoriaOrtodoncia({
  datos,
  onCambiar,
}: {
  datos: OrtodonciaDatos
  onCambiar: (campo: keyof OrtodonciaDatos, valor: OrtodonciaDatos[keyof OrtodonciaDatos]) => void
}) {
  const set = (campo: Exclude<keyof OrtodonciaDatos, 'diametros'>) => (valor: string) => {
    onCambiar(campo, valor)
  }

  function cambiarDiametro(fila: 'sup' | 'inf', indice: number, valor: string) {
    onCambiar('diametros', { ...datos.diametros, [`${fila}-${indice}`]: valor })
  }

  return (
    <div className="hc-form">
      {/* Página 1: cabecera e interrogatorio */}
      <SeccionHistoria titulo="Ortodoncia · Datos generales">
        <div className="hc-grid hc-grid-4">
          <Campo etiqueta="Historia clínica No." valor={datos.hcNo} onCambiar={set('hcNo')} />
          <Campo etiqueta="Unidad" valor={datos.unidad} onCambiar={set('unidad')} />
          <Campo etiqueta="Fecha de ingreso" valor={datos.fechaIngreso} onCambiar={set('fechaIngreso')} />
          <Campo etiqueta="Fecha de nacimiento" valor={datos.fechaNacimiento} onCambiar={set('fechaNacimiento')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="1er Apellido" valor={datos.primerApellido} onCambiar={set('primerApellido')} />
          <Campo etiqueta="2do Apellido" valor={datos.segundoApellido} onCambiar={set('segundoApellido')} />
          <Campo etiqueta="Nombre" valor={datos.nombre} onCambiar={set('nombre')} />
        </div>

        <div className="hc-grid hc-grid-5">
          <Campo etiqueta="Edad" valor={datos.edad} onCambiar={set('edad')} tipo="number" />
          <Campo etiqueta="Grado" valor={datos.grado} onCambiar={set('grado')} />
          <Campo etiqueta="Peso (Kg)" valor={datos.peso} onCambiar={set('peso')} />
          <Campo etiqueta="Talla (Cm)" valor={datos.talla} onCambiar={set('talla')} />
          <Campo etiqueta="Percentil" valor={datos.percentil} onCambiar={set('percentil')} />
        </div>

        <div className="hc-grid hc-grid-6">
          <Campo etiqueta="Sexo F" valor={datos.sexoF} onCambiar={set('sexoF')} />
          <Campo etiqueta="Sexo M" valor={datos.sexoM} onCambiar={set('sexoM')} />
          <Campo etiqueta="Grupo étnico · Europoide" valor={datos.grupoEtnicoEuropoide} onCambiar={set('grupoEtnicoEuropoide')} />
          <Campo etiqueta="Grupo étnico · Negroide" valor={datos.grupoEtnicoNegroide} onCambiar={set('grupoEtnicoNegroide')} />
          <Campo etiqueta="Grupo étnico · Mongoloide" valor={datos.grupoEtnicoMongoloide} onCambiar={set('grupoEtnicoMongoloide')} />
          <Campo etiqueta="Grupo étnico · Mestizo" valor={datos.grupoEtnicoMestizo} onCambiar={set('grupoEtnicoMestizo')} />
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="Interrogatorio">
        <CampoArea etiqueta="Motivo de consulta" valor={datos.motivoConsulta} onCambiar={set('motivoConsulta')} filas={2} />
        <CampoArea etiqueta="Historia de la disgnatia" valor={datos.historiaDisgnatia} onCambiar={set('historiaDisgnatia')} filas={2} />
      </SeccionHistoria>

      <SeccionHistoria titulo="Antecedentes generales">
        <div className="hc-grid hc-grid-4">
          <Campo etiqueta="Herencia" valor={datos.herencia} onCambiar={set('herencia')} />
          <Campo etiqueta="Gestación" valor={datos.gestacion} onCambiar={set('gestacion')} />
          <Campo etiqueta="Parto distócico" valor={datos.partoDistocico} onCambiar={set('partoDistocico')} />
          <Campo etiqueta="Enfermedades sistémicas" valor={datos.enfermedadesSistemicas} onCambiar={set('enfermedadesSistemicas')} />
          <Campo etiqueta="Enf. endocrinas" valor={datos.enfEndocrinas} onCambiar={set('enfEndocrinas')} />
          <Campo etiqueta="Enfermedades respiratorias" valor={datos.enfermedadesRespiratorias} onCambiar={set('enfermedadesRespiratorias')} />
          <Campo etiqueta="Alergia" valor={datos.alergia} onCambiar={set('alergia')} />
          <Campo
            etiqueta="Enfermedades gingivales y periodontales"
            valor={datos.enfermedadesGingivales}
            onCambiar={set('enfermedadesGingivales')}
          />
        </div>
        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Lactancia materna · Sí" valor={datos.lactanciaSi} onCambiar={set('lactanciaSi')} />
          <Campo etiqueta="Lactancia materna · No" valor={datos.lactanciaNo} onCambiar={set('lactanciaNo')} />
          <Campo etiqueta="Lactancia materna · Tiempo" valor={datos.lactanciaTiempo} onCambiar={set('lactanciaTiempo')} />
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="Antecedentes bucales">
        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th>Cronología</th>
                <th>Temporales</th>
                <th>Permanentes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cronología</td>
                <td><CeldaInput etiqueta="Cronología temporales" valor={datos.cronologiaTemporales} onCambiar={set('cronologiaTemporales')} /></td>
                <td><CeldaInput etiqueta="Cronología permanentes" valor={datos.cronologiaPermanentes} onCambiar={set('cronologiaPermanentes')} /></td>
              </tr>
              <tr>
                <td>Retardada</td>
                <td><CeldaInput etiqueta="Retardada temporales" valor={datos.retardadaTemporales} onCambiar={set('retardadaTemporales')} /></td>
                <td><CeldaInput etiqueta="Retardada permanentes" valor={datos.retardadaPermanentes} onCambiar={set('retardadaPermanentes')} /></td>
              </tr>
              <tr>
                <td>Acelerada</td>
                <td><CeldaInput etiqueta="Acelerada temporales" valor={datos.aceleradaTemporales} onCambiar={set('aceleradaTemporales')} /></td>
                <td><CeldaInput etiqueta="Acelerada permanentes" valor={datos.aceleradaPermanentes} onCambiar={set('aceleradaPermanentes')} /></td>
              </tr>
              <tr>
                <td>Alterada</td>
                <td><CeldaInput etiqueta="Alterada temporales" valor={datos.alteradaTemporales} onCambiar={set('alteradaTemporales')} /></td>
                <td><CeldaInput etiqueta="Alterada permanentes" valor={datos.alteradaPermanentes} onCambiar={set('alteradaPermanentes')} /></td>
              </tr>
              <tr>
                <td>Secuencia alterada</td>
                <td><CeldaInput etiqueta="Secuencia alterada temporales" valor={datos.secuenciaAlteradaTemporales} onCambiar={set('secuenciaAlteradaTemporales')} /></td>
                <td><CeldaInput etiqueta="Secuencia alterada permanentes" valor={datos.secuenciaAlteradaPermanentes} onCambiar={set('secuenciaAlteradaPermanentes')} /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Traumatismo · Edad" valor={datos.traumatismoEdad} onCambiar={set('traumatismoEdad')} />
          <Campo etiqueta="Tejido afectado" valor={datos.tejidoAfectado} onCambiar={set('tejidoAfectado')} />
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="Hábitos deformantes">
        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th>Hábito</th>
                <th>Anteriores</th>
                <th>Actuales</th>
              </tr>
            </thead>
            <tbody>
              {HABITOS.map((habito) => (
                <tr key={habito.etiqueta}>
                  <td>{habito.etiqueta}</td>
                  <td>
                    <CeldaInput
                      etiqueta={`${habito.etiqueta} anteriores`}
                      valor={datos[habito.ant]}
                      onCambiar={set(habito.ant)}
                    />
                  </td>
                  <td>
                    <CeldaInput
                      etiqueta={`${habito.etiqueta} actuales`}
                      valor={datos[habito.act]}
                      onCambiar={set(habito.act)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="Examen físico de las funciones">
        <div className="hc-grid hc-grid-3">
          <Campo
            etiqueta="Función deglutoria · No interposición"
            valor={datos.deglutoriaNoInterposicion}
            onCambiar={set('deglutoriaNoInterposicion')}
          />
          <Campo
            etiqueta="Función deglutoria · Interposición sin fuerza"
            valor={datos.deglutoriaSinFuerza}
            onCambiar={set('deglutoriaSinFuerza')}
          />
          <Campo
            etiqueta="Función deglutoria · Interposición con fuerza"
            valor={datos.deglutoriaConFuerza}
            onCambiar={set('deglutoriaConFuerza')}
          />
        </div>
        <div className="hc-grid hc-grid-2">
          <Campo
            etiqueta="Función respiratoria · Respiración bucal"
            valor={datos.respiracionBucal}
            onCambiar={set('respiracionBucal')}
          />
          <Campo
            etiqueta="Función respiratoria · Conclusiones"
            valor={datos.respiracionConclusiones}
            onCambiar={set('respiracionConclusiones')}
          />
        </div>
        <CampoArea
          etiqueta="Función masticatoria"
          valor={datos.funcionMasticatoria}
          onCambiar={set('funcionMasticatoria')}
          filas={2}
        />
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Fonación · Función afectada Sí" valor={datos.fonacionSi} onCambiar={set('fonacionSi')} />
          <Campo etiqueta="Fonación · Función afectada No" valor={datos.fonacionNo} onCambiar={set('fonacionNo')} />
        </div>
      </SeccionHistoria>

      {/* Página 2: examen físico de la cara e intrabucal */}
      <SeccionHistoria titulo="Examen físico de la cara">
        <div className="hc-grupo-columnas">
          <div className="hc-subbloque">
            <span className="hc-subtitulo">1. Tipo facial</span>
            <Campo etiqueta="Leptoprosopo" valor={datos.tipoLeptoprosopo} onCambiar={set('tipoLeptoprosopo')} />
            <Campo etiqueta="Euriprosopo" valor={datos.tipoEuriprosopo} onCambiar={set('tipoEuriprosopo')} />
            <Campo etiqueta="Mesoprosopo" valor={datos.tipoMesoprosopo} onCambiar={set('tipoMesoprosopo')} />
          </div>
          <div className="hc-subbloque">
            <span className="hc-subtitulo">De frente</span>
            <Campo etiqueta="Triangular" valor={datos.frenteTriangular} onCambiar={set('frenteTriangular')} />
            <Campo etiqueta="Cuadrada" valor={datos.frenteCuadrada} onCambiar={set('frenteCuadrada')} />
            <Campo etiqueta="Ovoide" valor={datos.frenteOvoide} onCambiar={set('frenteOvoide')} />
          </div>
          <div className="hc-subbloque">
            <span className="hc-subtitulo">De perfil</span>
            <Campo etiqueta="Recto" valor={datos.perfilRecto} onCambiar={set('perfilRecto')} />
            <Campo etiqueta="Cóncavo" valor={datos.perfilConcavo} onCambiar={set('perfilConcavo')} />
            <Campo etiqueta="Convexo" valor={datos.perfilConvexo} onCambiar={set('perfilConvexo')} />
          </div>
        </div>

        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="2. Asimetría" valor={datos.asimetria} onCambiar={set('asimetria')} />
          <Campo etiqueta="3. Desproporcionalidad" valor={datos.desproporcionalidad} onCambiar={set('desproporcionalidad')} />
        </div>

        <div className="hc-subbloque">
          <span className="hc-subtitulo">4. Labios</span>
          <div className="hc-tabla-scroll">
            <table className="hc-tabla">
              <thead>
                <tr>
                  <th>Labios</th>
                  <th>Sup</th>
                  <th>Inf.</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Proquelia</td>
                  <td><CeldaInput etiqueta="Proquelia superior" valor={datos.proqueliaSup} onCambiar={set('proqueliaSup')} /></td>
                  <td><CeldaInput etiqueta="Proquelia inferior" valor={datos.proqueliaInf} onCambiar={set('proqueliaInf')} /></td>
                </tr>
                <tr>
                  <td>Hipotónico</td>
                  <td><CeldaInput etiqueta="Hipotónico superior" valor={datos.hipotonicoSup} onCambiar={set('hipotonicoSup')} /></td>
                  <td><CeldaInput etiqueta="Hipotónico inferior" valor={datos.hipotonicoInf} onCambiar={set('hipotonicoInf')} /></td>
                </tr>
                <tr>
                  <td>Hipertónico</td>
                  <td><CeldaInput etiqueta="Hipertónico superior" valor={datos.hipertonicoSup} onCambiar={set('hipertonicoSup')} /></td>
                  <td><CeldaInput etiqueta="Hipertónico inferior" valor={datos.hipertonicoInf} onCambiar={set('hipertonicoInf')} /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="hc-grid hc-grid-2">
            <Campo etiqueta="Cierre labial · Competente Sí" valor={datos.cierreCompetenteSi} onCambiar={set('cierreCompetenteSi')} />
            <Campo etiqueta="Cierre labial · Competente No" valor={datos.cierreCompetenteNo} onCambiar={set('cierreCompetenteNo')} />
          </div>
        </div>

        <div className="hc-subbloque">
          <span className="hc-subtitulo">5. Ángulo naso labial</span>
          <div className="hc-grid hc-grid-3">
            <Campo etiqueta="Recto" valor={datos.anguloRecto} onCambiar={set('anguloRecto')} />
            <Campo etiqueta="Agudo" valor={datos.anguloAgudo} onCambiar={set('anguloAgudo')} />
            <Campo etiqueta="Obtuso" valor={datos.anguloObtuso} onCambiar={set('anguloObtuso')} />
          </div>
        </div>

        <div className="hc-grid hc-grid-4">
          <Campo etiqueta="6. Surco naso geniano · Marcado" valor={datos.surcoNasoMarcado} onCambiar={set('surcoNasoMarcado')} />
          <Campo etiqueta="6. Surco naso geniano · Borrado" valor={datos.surcoNasoBorrado} onCambiar={set('surcoNasoBorrado')} />
          <Campo etiqueta="7. Surco labio mentoniano · Marcado" valor={datos.surcoLabioMarcado} onCambiar={set('surcoLabioMarcado')} />
          <Campo etiqueta="7. Surco labio mentoniano · Borrado" valor={datos.surcoLabioBorrado} onCambiar={set('surcoLabioBorrado')} />
        </div>

        <Campo etiqueta="8. Estética afectada" valor={datos.esteticaAfectada} onCambiar={set('esteticaAfectada')} />
      </SeccionHistoria>

      <SeccionHistoria titulo="Examen intrabucal">
        <Campo
          etiqueta="1. Tejidos blandos"
          valor={datos.tejidosBlandos}
          onCambiar={set('tejidosBlandos')}
        />

        <div className="hc-subbloque">
          <span className="hc-subtitulo">2. Tejidos duros · Maxilar superior</span>
          <Campo etiqueta="Bóveda palatina" valor={datos.bovedaPalatina} onCambiar={set('bovedaPalatina')} />
          <div className="hc-grid hc-grid-4">
            <Campo etiqueta="Forma de arcada · Ovoide" valor={datos.formaArcadaSupOvoide} onCambiar={set('formaArcadaSupOvoide')} />
            <Campo etiqueta="Forma de arcada · Triangular" valor={datos.formaArcadaSupTriangular} onCambiar={set('formaArcadaSupTriangular')} />
            <Campo etiqueta="Forma de arcada · Cuadrada" valor={datos.formaArcadaSupCuadrada} onCambiar={set('formaArcadaSupCuadrada')} />
            <Campo etiqueta="Forma de arcada · Combinada" valor={datos.formaArcadaSupCombinada} onCambiar={set('formaArcadaSupCombinada')} />
          </div>
          <div className="hc-grid hc-grid-3">
            <Campo etiqueta="Período de dentición · Temporal" valor={datos.periodoSupTemporal} onCambiar={set('periodoSupTemporal')} />
            <Campo etiqueta="Período de dentición · Mixta" valor={datos.periodoSupMixta} onCambiar={set('periodoSupMixta')} />
            <Campo etiqueta="Período de dentición · Permanente" valor={datos.periodoSupPermanente} onCambiar={set('periodoSupPermanente')} />
          </div>
          <CampoArea
            etiqueta="Descripción de la arcada dentaria"
            valor={datos.descripcionArcadaSup}
            onCambiar={set('descripcionArcadaSup')}
            filas={2}
          />
        </div>

        <div className="hc-subbloque">
          <span className="hc-subtitulo">2. Tejidos duros · Maxilar inferior</span>
          <div className="hc-grid hc-grid-4">
            <Campo etiqueta="Forma de arcada · Ovoide" valor={datos.formaArcadaInfOvoide} onCambiar={set('formaArcadaInfOvoide')} />
            <Campo etiqueta="Forma de arcada · Triangular" valor={datos.formaArcadaInfTriangular} onCambiar={set('formaArcadaInfTriangular')} />
            <Campo etiqueta="Forma de arcada · Cuadrada" valor={datos.formaArcadaInfCuadrada} onCambiar={set('formaArcadaInfCuadrada')} />
            <Campo etiqueta="Forma de arcada · Combinada" valor={datos.formaArcadaInfCombinada} onCambiar={set('formaArcadaInfCombinada')} />
          </div>
          <div className="hc-grid hc-grid-3">
            <Campo etiqueta="Período de dentición · Temporal" valor={datos.periodoInfTemporal} onCambiar={set('periodoInfTemporal')} />
            <Campo etiqueta="Período de dentición · Mixta" valor={datos.periodoInfMixta} onCambiar={set('periodoInfMixta')} />
            <Campo etiqueta="Período de dentición · Permanente" valor={datos.periodoInfPermanente} onCambiar={set('periodoInfPermanente')} />
          </div>
          <CampoArea
            etiqueta="Descripción de la arcada dentaria"
            valor={datos.descripcionArcadaInf}
            onCambiar={set('descripcionArcadaInf')}
            filas={2}
          />
        </div>

        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Curva de Spee · Aumentada" valor={datos.curvaSpeeAumentada} onCambiar={set('curvaSpeeAumentada')} />
          <Campo etiqueta="Curva de Spee · Disminuida" valor={datos.curvaSpeeDisminuida} onCambiar={set('curvaSpeeDisminuida')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Índice C" valor={datos.indiceC1} onCambiar={set('indiceC1')} />
          <Campo etiqueta="Índice C · O" valor={datos.indiceC2} onCambiar={set('indiceC2')} />
          <Campo etiqueta="Índice C · P" valor={datos.indiceC3} onCambiar={set('indiceC3')} />
        </div>

        <div className="hc-grid hc-grid-3">
          <Campo etiqueta="Higiene bucal · Buena" valor={datos.higieneBuena} onCambiar={set('higieneBuena')} />
          <Campo etiqueta="Higiene bucal · Regular" valor={datos.higieneRegular} onCambiar={set('higieneRegular')} />
          <Campo etiqueta="Higiene bucal · Mala" valor={datos.higieneMala} onCambiar={set('higieneMala')} />
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="3. Oclusión">
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Anteroposterior · Resalte (mm)" valor={datos.resalte} onCambiar={set('resalte')} />
          <Campo etiqueta="Mordida cruzada anterior (mm)" valor={datos.mordidaCruzadaAnterior} onCambiar={set('mordidaCruzadaAnterior')} />
        </div>

        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th>Relación canina</th>
                <th>Neutro</th>
                <th>Mesio</th>
                <th>Disto</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Derecha</td>
                <td><CeldaInput etiqueta="Relación canina derecha neutro" valor={datos.caninaDerechaNeutro} onCambiar={set('caninaDerechaNeutro')} /></td>
                <td><CeldaInput etiqueta="Relación canina derecha mesio" valor={datos.caninaDerechaMesio} onCambiar={set('caninaDerechaMesio')} /></td>
                <td><CeldaInput etiqueta="Relación canina derecha disto" valor={datos.caninaDerechaDisto} onCambiar={set('caninaDerechaDisto')} /></td>
              </tr>
              <tr>
                <td>Izquierda</td>
                <td><CeldaInput etiqueta="Relación canina izquierda neutro" valor={datos.caninaIzquierdaNeutro} onCambiar={set('caninaIzquierdaNeutro')} /></td>
                <td><CeldaInput etiqueta="Relación canina izquierda mesio" valor={datos.caninaIzquierdaMesio} onCambiar={set('caninaIzquierdaMesio')} /></td>
                <td><CeldaInput etiqueta="Relación canina izquierda disto" valor={datos.caninaIzquierdaDisto} onCambiar={set('caninaIzquierdaDisto')} /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th rowSpan={2}>Relación molar</th>
                <th colSpan={3}>Oclusión</th>
                <th colSpan={3}>Plano terminal</th>
              </tr>
              <tr>
                <th>Neutro</th>
                <th>Mesio</th>
                <th>Disto</th>
                <th>Recto</th>
                <th>Mesial</th>
                <th>Distal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Derecha</td>
                <td><CeldaInput etiqueta="Relación molar derecha neutro" valor={datos.molarDerechaNeutro} onCambiar={set('molarDerechaNeutro')} /></td>
                <td><CeldaInput etiqueta="Relación molar derecha mesio" valor={datos.molarDerechaMesio} onCambiar={set('molarDerechaMesio')} /></td>
                <td><CeldaInput etiqueta="Relación molar derecha disto" valor={datos.molarDerechaDisto} onCambiar={set('molarDerechaDisto')} /></td>
                <td><CeldaInput etiqueta="Plano terminal derecha recto" valor={datos.molarDerechaRecto} onCambiar={set('molarDerechaRecto')} /></td>
                <td><CeldaInput etiqueta="Plano terminal derecha mesial" valor={datos.molarDerechaMesial} onCambiar={set('molarDerechaMesial')} /></td>
                <td><CeldaInput etiqueta="Plano terminal derecha distal" valor={datos.molarDerechaDistal} onCambiar={set('molarDerechaDistal')} /></td>
              </tr>
              <tr>
                <td>Izquierda</td>
                <td><CeldaInput etiqueta="Relación molar izquierda neutro" valor={datos.molarIzquierdaNeutro} onCambiar={set('molarIzquierdaNeutro')} /></td>
                <td><CeldaInput etiqueta="Relación molar izquierda mesio" valor={datos.molarIzquierdaMesio} onCambiar={set('molarIzquierdaMesio')} /></td>
                <td><CeldaInput etiqueta="Relación molar izquierda disto" valor={datos.molarIzquierdaDisto} onCambiar={set('molarIzquierdaDisto')} /></td>
                <td><CeldaInput etiqueta="Plano terminal izquierda recto" valor={datos.molarIzquierdaRecto} onCambiar={set('molarIzquierdaRecto')} /></td>
                <td><CeldaInput etiqueta="Plano terminal izquierda mesial" valor={datos.molarIzquierdaMesial} onCambiar={set('molarIzquierdaMesial')} /></td>
                <td><CeldaInput etiqueta="Plano terminal izquierda distal" valor={datos.molarIzquierdaDistal} onCambiar={set('molarIzquierdaDistal')} /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </SeccionHistoria>

      {/* Página 3: transversal, vertical y modelos */}
      <SeccionHistoria titulo="Transversal">
        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th>Desviación de la línea media (mm)</th>
                <th>Derecha</th>
                <th>Izquierda</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Superior</td>
                <td><CeldaInput etiqueta="Desviación línea media superior derecha" valor={datos.desviacionSuperiorDerecha} onCambiar={set('desviacionSuperiorDerecha')} /></td>
                <td><CeldaInput etiqueta="Desviación línea media superior izquierda" valor={datos.desviacionSuperiorIzquierda} onCambiar={set('desviacionSuperiorIzquierda')} /></td>
              </tr>
              <tr>
                <td>Inferior</td>
                <td><CeldaInput etiqueta="Desviación línea media inferior derecha" valor={datos.desviacionInferiorDerecha} onCambiar={set('desviacionInferiorDerecha')} /></td>
                <td><CeldaInput etiqueta="Desviación línea media inferior izquierda" valor={datos.desviacionInferiorIzquierda} onCambiar={set('desviacionInferiorIzquierda')} /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="hc-tabla-scroll">
          <table className="hc-tabla">
            <thead>
              <tr>
                <th>Mordida cruzada posterior (mm)</th>
                <th>Derecha</th>
                <th>Izquierda</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Resalte invertido</td>
                <td><CeldaInput etiqueta="Resalte invertido derecha" valor={datos.resalteInvertidoDerecha} onCambiar={set('resalteInvertidoDerecha')} /></td>
                <td><CeldaInput etiqueta="Resalte invertido izquierda" valor={datos.resalteInvertidoIzquierda} onCambiar={set('resalteInvertidoIzquierda')} /></td>
              </tr>
              <tr>
                <td>Borde a borde</td>
                <td><CeldaInput etiqueta="Borde a borde derecha" valor={datos.bordeABordeDerecha} onCambiar={set('bordeABordeDerecha')} /></td>
                <td><CeldaInput etiqueta="Borde a borde izquierda" valor={datos.bordeABordeIzquierda} onCambiar={set('bordeABordeIzquierda')} /></td>
              </tr>
              <tr>
                <td>Cubierta</td>
                <td><CeldaInput etiqueta="Cubierta derecha" valor={datos.cubiertaDerecha} onCambiar={set('cubiertaDerecha')} /></td>
                <td><CeldaInput etiqueta="Cubierta izquierda" valor={datos.cubiertaIzquierda} onCambiar={set('cubiertaIzquierda')} /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </SeccionHistoria>

      <SeccionHistoria titulo="Vertical">
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Sobreapase (mm)" valor={datos.sobreapase} onCambiar={set('sobreapase')} />
          <Campo etiqueta="Mordida abierta anterior (mm)" valor={datos.mordidaAbiertaAnterior} onCambiar={set('mordidaAbiertaAnterior')} />
        </div>
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Mordida abierta posterior · Derecha (mm)" valor={datos.mordidaAbiertaPosteriorDerecha} onCambiar={set('mordidaAbiertaPosteriorDerecha')} />
          <Campo etiqueta="Mordida abierta posterior · Izquierda (mm)" valor={datos.mordidaAbiertaPosteriorIzquierda} onCambiar={set('mordidaAbiertaPosteriorIzquierda')} />
        </div>
        <Campo etiqueta="Clasificación" valor={datos.clasificacion} onCambiar={set('clasificacion')} />
      </SeccionHistoria>

      <SeccionHistoria titulo="Examen de los modelos">
        <div className="hc-subbloque">
          <span className="hc-subtitulo">Diámetro mesiodistal (mm)</span>
          <div className="hc-tabla-scroll">
            <table className="hc-tabla hc-tabla-diametros">
              <thead>
                <tr>
                  <th />
                  {DIENTES_MODELOS.map((diente, i) => (
                    <th key={`${diente}-${i}`}>{diente}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Superior</td>
                  {DIENTES_MODELOS.map((diente, i) => (
                    <td key={`sup-${i}`}>
                      <CeldaInput
                        etiqueta={`Diámetro superior diente ${diente}`}
                        valor={datos.diametros[`sup-${i}`] ?? ''}
                        onCambiar={(valor) => cambiarDiametro('sup', i, valor)}
                      />
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Inferior</td>
                  {DIENTES_MODELOS.map((diente, i) => (
                    <td key={`inf-${i}`}>
                      <CeldaInput
                        etiqueta={`Diámetro inferior diente ${diente}`}
                        valor={datos.diametros[`inf-${i}`] ?? ''}
                        onCambiar={(valor) => cambiarDiametro('inf', i, valor)}
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="hc-subbloque">
          <span className="hc-subtitulo">Jenkis-Moyers</span>
          <div className="hc-tabla-scroll">
            <table className="hc-tabla hc-tabla-jm">
              <thead>
                <tr>
                  <th />
                  <th>Sup.</th>
                  <th>Inf.</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Disponible</td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers sup disponible" valor={datos.jmSupDisponible} onCambiar={set('jmSupDisponible')} /></td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers inf disponible" valor={datos.jmInfDisponible} onCambiar={set('jmInfDisponible')} /></td>
                </tr>
                <tr>
                  <td>Necesario</td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers sup necesario" valor={datos.jmSupNecesario} onCambiar={set('jmSupNecesario')} /></td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers inf necesario" valor={datos.jmInfNecesario} onCambiar={set('jmInfNecesario')} /></td>
                </tr>
                <tr>
                  <td>Diferencia</td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers sup diferencia" valor={datos.jmSupDiferencia} onCambiar={set('jmSupDiferencia')} /></td>
                  <td><CeldaInput etiqueta="Jenkis-Moyers inf diferencia" valor={datos.jmInfDiferencia} onCambiar={set('jmInfDiferencia')} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Índice incisivo · Superior (mm)" valor={datos.indiceIncisivoSuperior} onCambiar={set('indiceIncisivoSuperior')} />
          <Campo etiqueta="Índice incisivo · Inferior (mm)" valor={datos.indiceIncisivoInferior} onCambiar={set('indiceIncisivoInferior')} />
        </div>

        <div className="hc-subbloque">
          <span className="hc-subtitulo">Estudio transversal</span>
          <div className="hc-grid hc-grid-4">
            <Campo etiqueta="Bogue · 55-65 (30 mm)" valor={datos.bogue} onCambiar={set('bogue')} />
            <Campo etiqueta="Mayoral · 14-24 (35 mm)" valor={datos.mayoral1424} onCambiar={set('mayoral1424')} />
            <Campo etiqueta="Mayoral · 15-25 (41 mm)" valor={datos.mayoral1525} onCambiar={set('mayoral1525')} />
            <Campo etiqueta="Mayoral · 16-26 (47 mm)" valor={datos.mayoral1626} onCambiar={set('mayoral1626')} />
          </div>
        </div>

        <CampoArea
          etiqueta="Conclusiones del estudio de los modelos"
          valor={datos.conclusionesModelos}
          onCambiar={set('conclusionesModelos')}
          filas={2}
        />
        <CampoArea
          etiqueta="Análisis radiográfico"
          valor={datos.analisisRadiografico}
          onCambiar={set('analisisRadiografico')}
          filas={2}
        />
        <CampoArea
          etiqueta="Diagnóstico etiológico"
          valor={datos.diagnosticoEtiologico}
          onCambiar={set('diagnosticoEtiologico')}
          filas={2}
        />
      </SeccionHistoria>

      {/* Página 4: conclusiones, plan y alta */}
      <SeccionHistoria titulo="Conclusiones, plan de tratamiento y alta">
        <div className="hc-grid hc-grid-2">
          <CampoArea
            etiqueta="Conclusiones diagnósticas"
            valor={datos.conclusionesDiagnosticas}
            onCambiar={set('conclusionesDiagnosticas')}
            filas={6}
          />
          <CampoArea
            etiqueta="Objetivos"
            valor={datos.objetivos}
            onCambiar={set('objetivos')}
            filas={6}
          />
        </div>
        <CampoArea etiqueta="Pronóstico" valor={datos.pronostico} onCambiar={set('pronostico')} filas={3} />
        <CampoArea etiqueta="Plan de tratamiento" valor={datos.planTratamiento} onCambiar={set('planTratamiento')} filas={3} />
        <CampoArea etiqueta="Técnicas indicadas" valor={datos.tecnicasIndicadas} onCambiar={set('tecnicasIndicadas')} filas={3} />
        <CampoArea etiqueta="Criterio de alta" valor={datos.criterioDeAlta} onCambiar={set('criterioDeAlta')} filas={2} />
        <div className="hc-grid hc-grid-2">
          <Campo etiqueta="Fecha de alta" valor={datos.fechaDeAlta} onCambiar={set('fechaDeAlta')} />
          <Campo
            etiqueta="Ortodoncista que da el alta (nombre y apellidos)"
            valor={datos.ortodoncistaAlta}
            onCambiar={set('ortodoncistaAlta')}
          />
        </div>
      </SeccionHistoria>
    </div>
  )
}
