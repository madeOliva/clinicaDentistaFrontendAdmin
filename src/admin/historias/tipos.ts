import type { ClienteBackend } from '../../api'

export type TipoHistoria = 'Estomatología' | 'Ortodoncia'

export const TIPOS_HISTORIA: TipoHistoria[] = ['Estomatología', 'Ortodoncia']

// ==========================================
// HISTORIA CLÍNICA ESTOMATOLOGÍA (Modelo 47-02-05)
// ==========================================

export const CAMPOS_ESTOMATOLOGIA = [
  'fechaDia',
  'fechaMes',
  'fechaAnio',
  'unidad',
  'consultorio',
  'primerApellido',
  'segundoApellido',
  'nombres',
  'edad',
  'sexo',
  'escolaridad',
  'residencia',
  'noKm',
  'edificio',
  'apartamento',
  'entreCalles',
  'localidad',
  'municipio',
  'provincia',
  'alergias',
  'motivoConsulta',
  'historiaEnfermedadActual',
  'antecedentesPatologicos',
  'habitos',
  'examenFisicoGeneral',
  'examenPdc',
  'clasificacionEpidemiologica',
  'diagnostico',
  'planTratamiento',
] as const

export type CampoEstomatologia = (typeof CAMPOS_ESTOMATOLOGIA)[number]

export type EstomatologiaDatos = Record<CampoEstomatologia, string> & {
  dentigrama: Record<string, string>
}

export function estomatologiaVacia(): EstomatologiaDatos {
  const base = {} as Record<CampoEstomatologia, string>
  for (const campo of CAMPOS_ESTOMATOLOGIA) base[campo] = ''
  return { ...base, dentigrama: {} }
}

// ==========================================
// HISTORIA CLÍNICA ORTODONCIA (Mod. 47-17-1)
// ==========================================

export const CAMPOS_ORTODONCIA = [
  // Cabecera
  'hcNo',
  'unidad',
  'primerApellido',
  'segundoApellido',
  'nombre',
  'fechaIngreso',
  'fechaNacimiento',
  'edad',
  'grado',
  'peso',
  'talla',
  'percentil',
  'sexoF',
  'sexoM',
  'grupoEtnicoEuropoide',
  'grupoEtnicoNegroide',
  'grupoEtnicoMongoloide',
  'grupoEtnicoMestizo',
  // Interrogatorio
  'motivoConsulta',
  'historiaDisgnatia',
  // Antecedentes generales
  'herencia',
  'gestacion',
  'partoDistocico',
  'enfermedadesSistemicas',
  'enfEndocrinas',
  'enfermedadesRespiratorias',
  'alergia',
  'enfermedadesGingivales',
  'lactanciaSi',
  'lactanciaNo',
  'lactanciaTiempo',
  // Antecedentes bucales
  'cronologiaTemporales',
  'cronologiaPermanentes',
  'traumatismoEdad',
  'tejidoAfectado',
  'retardadaTemporales',
  'retardadaPermanentes',
  'aceleradaTemporales',
  'aceleradaPermanentes',
  'alteradaTemporales',
  'alteradaPermanentes',
  'secuenciaAlteradaTemporales',
  'secuenciaAlteradaPermanentes',
  // Hábitos deformantes
  'succionDigitalAnt',
  'succionDigitalAct',
  'biberonAnt',
  'biberonAct',
  'empujeLingualAnt',
  'empujeLingualAct',
  'respBucalAnt',
  'respBucalAct',
  'teteAnt',
  'teteAct',
  'onicofagiaAnt',
  'onicofagiaAct',
  'queilofagiaAnt',
  'queilofagiaAct',
  'bruxismoAnt',
  'bruxismoAct',
  'otrosAnt',
  'otrosAct',
  // Examen físico de las funciones
  'deglutoriaNoInterposicion',
  'deglutoriaSinFuerza',
  'deglutoriaConFuerza',
  'respiracionBucal',
  'respiracionConclusiones',
  'funcionMasticatoria',
  'fonacionSi',
  'fonacionNo',
  // Examen físico de la cara
  'tipoLeptoprosopo',
  'tipoEuriprosopo',
  'tipoMesoprosopo',
  'frenteTriangular',
  'frenteCuadrada',
  'frenteOvoide',
  'perfilRecto',
  'perfilConcavo',
  'perfilConvexo',
  'asimetria',
  'desproporcionalidad',
  'labiosSup',
  'labiosInf',
  'cierreCompetenteSi',
  'cierreCompetenteNo',
  'proqueliaSup',
  'proqueliaInf',
  'hipotonicoSup',
  'hipotonicoInf',
  'hipertonicoSup',
  'hipertonicoInf',
  'anguloRecto',
  'anguloAgudo',
  'anguloObtuso',
  'surcoNasoMarcado',
  'surcoNasoBorrado',
  'surcoLabioMarcado',
  'surcoLabioBorrado',
  'esteticaAfectada',
  // Examen intrabucal
  'tejidosBlandos',
  'bovedaPalatina',
  'formaArcadaSupOvoide',
  'formaArcadaSupTriangular',
  'formaArcadaSupCuadrada',
  'formaArcadaSupCombinada',
  'periodoSupTemporal',
  'periodoSupMixta',
  'periodoSupPermanente',
  'descripcionArcadaSup',
  'formaArcadaInfOvoide',
  'formaArcadaInfTriangular',
  'formaArcadaInfCuadrada',
  'formaArcadaInfCombinada',
  'periodoInfTemporal',
  'periodoInfMixta',
  'periodoInfPermanente',
  'descripcionArcadaInf',
  'curvaSpeeAumentada',
  'curvaSpeeDisminuida',
  'indiceC1',
  'indiceC2',
  'indiceC3',
  'higieneBuena',
  'higieneRegular',
  'higieneMala',
  // Oclusión
  'resalte',
  'mordidaCruzadaAnterior',
  'caninaDerechaNeutro',
  'caninaDerechaMesio',
  'caninaDerechaDisto',
  'caninaIzquierdaNeutro',
  'caninaIzquierdaMesio',
  'caninaIzquierdaDisto',
  'molarDerechaNeutro',
  'molarDerechaMesio',
  'molarDerechaDisto',
  'molarDerechaRecto',
  'molarDerechaMesial',
  'molarDerechaDistal',
  'molarIzquierdaNeutro',
  'molarIzquierdaMesio',
  'molarIzquierdaDisto',
  'molarIzquierdaRecto',
  'molarIzquierdaMesial',
  'molarIzquierdaDistal',
  // Transversal
  'desviacionSuperiorDerecha',
  'desviacionSuperiorIzquierda',
  'desviacionInferiorDerecha',
  'desviacionInferiorIzquierda',
  'resalteInvertidoDerecha',
  'resalteInvertidoIzquierda',
  'bordeABordeDerecha',
  'bordeABordeIzquierda',
  'cubiertaDerecha',
  'cubiertaIzquierda',
  // Vertical
  'sobreapase',
  'mordidaAbiertaAnterior',
  'mordidaAbiertaPosteriorDerecha',
  'mordidaAbiertaPosteriorIzquierda',
  'clasificacion',
  // Examen de los modelos
  'jmSupDisponible',
  'jmSupNecesario',
  'jmSupDiferencia',
  'jmInfDisponible',
  'jmInfNecesario',
  'jmInfDiferencia',
  'indiceIncisivoSuperior',
  'indiceIncisivoInferior',
  'bogue',
  'mayoral1424',
  'mayoral1525',
  'mayoral1626',
  'conclusionesModelos',
  'analisisRadiografico',
  'diagnosticoEtiologico',
  // Conclusiones y plan
  'conclusionesDiagnosticas',
  'objetivos',
  'pronostico',
  'planTratamiento',
  'tecnicasIndicadas',
  'criterioDeAlta',
  'fechaDeAlta',
  'ortodoncistaAlta',
] as const

export type CampoOrtodoncia = (typeof CAMPOS_ORTODONCIA)[number]

export type OrtodonciaDatos = Record<CampoOrtodoncia, string> & {
  diametros: Record<string, string>
}

export function ortodonciaVacia(): OrtodonciaDatos {
  const base = {} as Record<CampoOrtodoncia, string>
  for (const campo of CAMPOS_ORTODONCIA) base[campo] = ''
  return { ...base, diametros: {} }
}

// ==========================================
// REGISTRO DE HISTORIA CLÍNICA
// ==========================================

interface HistoriaBase {
  id: string
  clienteId: string
  cliente: string
  clienteDatos?: ClienteBackend | null
  creadaEn: string
  actualizadaEn?: string
}

export type HistoriaClinica =
  | (HistoriaBase & { tipo: 'Estomatología'; datos: EstomatologiaDatos })
  | (HistoriaBase & { tipo: 'Ortodoncia'; datos: OrtodonciaDatos })
