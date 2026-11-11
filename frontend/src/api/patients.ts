import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import { api } from './client'
import type { Paginated, Patient, PatientInput, PatientStatus } from './types'

export const patientKeys = {
  all: ['patients'] as const,
  list: (search: string, status: PatientStatus | '') =>
    ['patients', 'list', search, status] as const,
  detail: (id: number) => ['patients', 'detail', id] as const,
}

export function usePatientList(
  search: MaybeRefOrGetter<string>,
  status: MaybeRefOrGetter<PatientStatus | ''>,
) {
  return useQuery({
    queryKey: computed(() => patientKeys.list(toValue(search), toValue(status))),
    queryFn: ({ signal }) =>
      api.get<Paginated<Patient>>('/patients/', {
        query: { search: toValue(search), status: toValue(status) },
        signal,
      }),
    placeholderData: (prev) => prev,
  })
}

export function usePatient(id: MaybeRefOrGetter<number>) {
  return useQuery({
    queryKey: computed(() => patientKeys.detail(toValue(id))),
    queryFn: ({ signal }) => api.get<Patient>(`/patients/${toValue(id)}/`, { signal }),
  })
}

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: PatientInput) => api.post<Patient>('/patients/', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  })
}
