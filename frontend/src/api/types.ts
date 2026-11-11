// Tipos de la API. Más adelante se generarán desde /api/schema/ con
// openapi-typescript (ver PLAN_PROYECTO.md §5.2).

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface User {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  display_name: string
}

export type PatientStatus = 'activo' | 'pausa' | 'alta'
export type Sex = 'F' | 'M' | 'O' | ''

export interface Patient {
  id: number
  folio: string
  admission_date: string
  first_name: string
  last_name: string
  full_name: string
  sex: Sex
  birth_date: string | null
  age: number | null
  mobile_phone: string
  whatsapp_number: string | null
  other_phone: string
  email: string
  marital_status: string
  occupation: string
  schooling: string
  emergency_contact: string
  emergency_phone: string
  chief_complaint: string
  status: PatientStatus
  created_at: string
  updated_at: string
}

type ReadOnlyPatientField =
  | 'id'
  | 'folio'
  | 'full_name'
  | 'age'
  | 'whatsapp_number'
  | 'created_at'
  | 'updated_at'

export type PatientInput = Partial<Omit<Patient, ReadOnlyPatientField>> &
  Pick<Patient, 'first_name'>

export const PATIENT_STATUS_LABEL: Record<PatientStatus, string> = {
  activo: 'Activo',
  pausa: 'En pausa',
  alta: 'Alta',
}
