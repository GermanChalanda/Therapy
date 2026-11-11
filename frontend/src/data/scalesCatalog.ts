/**
 * Vista previa del catálogo de escalas de la v1 (PLAN_PROYECTO.md §8.3).
 * En la fase 2 esto vendrá de la API, con la definición JSON de cada escala.
 */
export interface ScaleSummary {
  code: string
  name: string
  regions: string[]
  purpose: string
  minutes: number
  selfReported: boolean
}

export const REGIONS = [
  'Rodilla',
  'Hombro',
  'Codo / muñeca / mano',
  'Cadera',
  'Tobillo / pie',
  'Lumbar',
  'Cervical',
  'Equilibrio',
] as const

export const SCALES_V1: ScaleSummary[] = [
  {
    code: 'KOOS',
    name: 'KOOS',
    regions: ['Rodilla'],
    purpose: 'Dolor, síntomas y función de rodilla (lesiones y artrosis).',
    minutes: 10,
    selfReported: true,
  },
  {
    code: 'LYSHOLM',
    name: 'Lysholm',
    regions: ['Rodilla'],
    purpose: 'Función de rodilla tras lesión ligamentaria o meniscal.',
    minutes: 5,
    selfReported: true,
  },
  {
    code: 'QUICKDASH',
    name: 'QuickDASH',
    regions: ['Hombro', 'Codo / muñeca / mano'],
    purpose: 'Discapacidad del miembro superior. Incluye módulos de trabajo y deporte.',
    minutes: 5,
    selfReported: true,
  },
  {
    code: 'HOOS',
    name: 'HOOS',
    regions: ['Cadera'],
    purpose: 'Dolor, síntomas y función de cadera.',
    minutes: 10,
    selfReported: true,
  },
  {
    code: 'LEFS',
    name: 'LEFS',
    regions: ['Tobillo / pie', 'Rodilla', 'Cadera'],
    purpose: 'Función general del miembro inferior.',
    minutes: 5,
    selfReported: true,
  },
  {
    code: 'ODI',
    name: 'Oswestry (ODI)',
    regions: ['Lumbar'],
    purpose: 'Discapacidad por dolor lumbar.',
    minutes: 5,
    selfReported: true,
  },
  {
    code: 'NDI',
    name: 'Neck Disability Index',
    regions: ['Cervical'],
    purpose: 'Discapacidad por dolor cervical.',
    minutes: 5,
    selfReported: true,
  },
  {
    code: 'BERG',
    name: 'Escala de Berg',
    regions: ['Equilibrio'],
    purpose: 'Equilibrio y riesgo de caídas (adulto mayor, neuro).',
    minutes: 15,
    selfReported: false,
  },
]
