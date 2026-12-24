import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareLicensePayload,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../domain/software.types'
import {
	type ApplySoftwareProfilePayload,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../domain/softwareProfile.types'
import { softwareApi } from './softwareApi'

export const SOFTWARE_QUERY_KEYS = {
	all: ['software'] as const,
	licenses: ['software-licenses'] as const,
	assignments: ['software-assignments'] as const,
	profiles: ['software-profiles'] as const,
	compliance: ['software-profiles', 'compliance'] as const,
	dashboard: ['software-dashboard'] as const
}

function notifySuccess(message: string) {
	useAuthStore.getState().events.notify({ type: 'success', message })
}

function notifyError(error: unknown) {
	const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
	useAuthStore.getState().events.notify({ type: 'error', message })
}

export function useSoftwareDashboard(enabled = true) {
	return useQuery({
		queryKey: SOFTWARE_QUERY_KEYS.dashboard,
		queryFn: () => softwareApi.getDashboard(),
		enabled
	})
}

export function useSoftwareList(params: SoftwareQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.all, params],
		queryFn: () => softwareApi.listSoftware(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSoftwareLicensesList(params: SoftwareQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.licenses, params],
		queryFn: () => softwareApi.listLicenses(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSoftwareAssignmentsList(params: SoftwareQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.assignments, params],
		queryFn: () => softwareApi.listAssignments(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSaveSoftwareMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			payload
		}: {
			id?: string
			payload: SoftwarePayload
		}) => {
			if (id) {
				return await softwareApi.updateSoftware(id, payload)
			}
			return await softwareApi.createSoftware(payload)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notifySuccess(res?.message || 'Software guardado correctamente.')
		},
		onError: notifyError
	})
}

export function useDeleteSoftwareMutation() {
	return useMutation({
		mutationFn: (id: string) => softwareApi.deleteSoftware(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.all })
			notifySuccess(res?.message || 'Software eliminado correctamente.')
		},
		onError: notifyError
	})
}

export function useSaveLicenseMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			payload
		}: {
			id?: string
			payload: SoftwareLicensePayload
		}) => {
			if (id) {
				return await softwareApi.updateLicense(id, payload)
			}
			return await softwareApi.createLicense(payload)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notifySuccess(res?.message || 'Licencia guardada correctamente.')
		},
		onError: notifyError
	})
}

export function useDeleteLicenseMutation() {
	return useMutation({
		mutationFn: (id: string) => softwareApi.deleteLicense(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notifySuccess(res?.message || 'Licencia eliminada correctamente.')
		},
		onError: notifyError
	})
}

export function useAssignSoftwareMutation() {
	return useMutation({
		mutationFn: (payload: SoftwareAssignmentAssignPayload) =>
			softwareApi.assignSoftware(payload),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notifySuccess(res?.message || 'Software asignado correctamente.')
		},
		onError: notifyError
	})
}

export function useUnassignSoftwareMutation() {
	return useMutation({
		mutationFn: ({
			id,
			payload
		}: {
			id: string
			payload: SoftwareAssignmentUnassignPayload
		}) => softwareApi.unassignSoftware(id, payload),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notifySuccess(res?.message || 'Asignación finalizada correctamente.')
		},
		onError: notifyError
	})
}

export function useSoftwareProfilesList(params: SoftwareProfileQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.profiles, params],
		queryFn: () => softwareApi.listProfiles(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useDeviceSoftwareCompliance(deviceId: string | undefined, enabled = true) {
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.compliance, deviceId ?? ''],
		queryFn: () => softwareApi.getDeviceCompliance(deviceId ?? ''),
		enabled: enabled && Boolean(deviceId)
	})
}

export function useSaveSoftwareProfileMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			payload
		}: {
			id?: string
			payload: SoftwareProfilePayload
		}) => {
			if (id) {
				if (payload.version === undefined) {
					throw new Error('Falta el número de versión para actualizar el perfil.')
				}
				return await softwareApi.updateProfile(id, {
					...payload,
					version: payload.version
				})
			}
			return await softwareApi.createProfile(payload)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.profiles })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notifySuccess(res?.message || 'Perfil estándar guardado correctamente.')
		},
		onError: notifyError
	})
}

export function useDeleteSoftwareProfileMutation() {
	return useMutation({
		mutationFn: (id: string) => softwareApi.deleteProfile(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.profiles })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notifySuccess(res?.message || 'Perfil estándar eliminado correctamente.')
		},
		onError: notifyError
	})
}

export function useApplySoftwareProfileMutation() {
	return useMutation({
		mutationFn: ({
			deviceId,
			payload
		}: {
			deviceId: string
			payload?: ApplySoftwareProfilePayload
		}) => softwareApi.applyProfilesToDevice(deviceId, payload),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			const appliedCount = res.appliedSoftwareIds.length
			notifySuccess(
				appliedCount > 0
					? `Se aplicaron ${appliedCount} programas al equipo (${res.skippedAlreadyAssignedCount} ya estaban asignados).`
					: 'El equipo ya contaba con todo el software del perfil.'
			)
		},
		onError: notifyError
	})
}
