import { useMemo } from 'react'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	PendingSoftwareDevicesGetter,
	SoftwareAssigner,
	SoftwareAssignmentGetByCriteria,
	SoftwareUnassigner
} from '../application/SoftwareAssignmentUseCases'
import {
	SoftwareLicenseCreator,
	SoftwareLicenseDeleter,
	SoftwareLicenseGetByCriteria
} from '../application/SoftwareLicenseUseCases'
import {
	DeviceSoftwareComplianceGetter,
	SoftwareProfileApplier,
	SoftwareProfileCreator,
	SoftwareProfileDeleter,
	SoftwareProfileGetByCriteria,
	SoftwareProfileGetter
} from '../application/SoftwareProfileUseCases'
import {
	SoftwareCreator,
	SoftwareDashboardGetter,
	SoftwareDeleter,
	SoftwareGetByCriteria
} from '../application/SoftwareUseCases'
import {
	type PendingSoftwareDevicesQueryParams,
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
import { SoftwareAssignmentHttpRepository } from './service/SoftwareAssignmentHttpRepository'
import { SoftwareHttpRepository } from './service/SoftwareHttpRepository'
import { SoftwareLicenseHttpRepository } from './service/SoftwareLicenseHttpRepository'
import { SoftwareProfileHttpRepository } from './service/SoftwareProfileHttpRepository'

export const SOFTWARE_QUERY_KEYS = {
	all: ['software'] as const,
	licenses: ['software-licenses'] as const,
	assignments: ['software-assignments'] as const,
	pendingDevices: ['software-assignments', 'pending-devices'] as const,
	profiles: ['software-profiles'] as const,
	compliance: ['software-profiles', 'compliance'] as const,
	dashboard: ['software-dashboard'] as const
}

function useNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown) => {
				const message =
					error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

export function useSoftwareDashboard(enabled = true) {
	const getter = useMemo(() => new SoftwareDashboardGetter(new SoftwareHttpRepository()), [])
	return useQuery({
		queryKey: SOFTWARE_QUERY_KEYS.dashboard,
		queryFn: () => getter.execute(),
		enabled
	})
}

export function useSoftwareList(params: SoftwareQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new SoftwareGetByCriteria(new SoftwareHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.all, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSoftwareLicensesList(params: SoftwareQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new SoftwareLicenseGetByCriteria(new SoftwareLicenseHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.licenses, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSoftwareAssignmentsList(params: SoftwareQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new SoftwareAssignmentGetByCriteria(new SoftwareAssignmentHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.assignments, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function usePendingSoftwareDevices(
	params: PendingSoftwareDevicesQueryParams,
	enabled = true
) {
	const getter = useMemo(
		() => new PendingSoftwareDevicesGetter(new SoftwareAssignmentHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.pendingDevices, params],
		queryFn: () => getter.execute(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSaveSoftwareMutation() {
	const notify = useNotify()
	const creator = useMemo(() => new SoftwareCreator(new SoftwareHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id?: string; payload: SoftwarePayload }) => creator.create(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.all })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notify.success(res?.message || 'Software guardado correctamente.')
		},
		onError: notify.error
	})
}

export function useDeleteSoftwareMutation() {
	const notify = useNotify()
	const deleter = useMemo(() => new SoftwareDeleter(new SoftwareHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.all })
			notify.success(res?.message || 'Software eliminado correctamente.')
		},
		onError: notify.error
	})
}

export function useSaveLicenseMutation() {
	const notify = useNotify()
	const creator = useMemo(
		() => new SoftwareLicenseCreator(new SoftwareLicenseHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (params: { id?: string; payload: SoftwareLicensePayload }) =>
			creator.create(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notify.success(res?.message || 'Licencia guardada correctamente.')
		},
		onError: notify.error
	})
}

export function useDeleteLicenseMutation() {
	const notify = useNotify()
	const deleter = useMemo(
		() => new SoftwareLicenseDeleter(new SoftwareLicenseHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			notify.success(res?.message || 'Licencia eliminada correctamente.')
		},
		onError: notify.error
	})
}

export function useAssignSoftwareMutation() {
	const notify = useNotify()
	const assigner = useMemo(
		() => new SoftwareAssigner(new SoftwareAssignmentHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (payload: SoftwareAssignmentAssignPayload) => assigner.assign(payload),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.pendingDevices })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			void queryClient.invalidateQueries({ queryKey: ['todos'] })
			notify.success(res?.message || 'Software asignado correctamente.')
		},
		onError: notify.error
	})
}

export function useUnassignSoftwareMutation() {
	const notify = useNotify()
	const unassigner = useMemo(
		() => new SoftwareUnassigner(new SoftwareAssignmentHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (params: { id: string; payload: SoftwareAssignmentUnassignPayload }) =>
			unassigner.unassign(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notify.success(res?.message || 'Asignación finalizada correctamente.')
		},
		onError: notify.error
	})
}

export function useSoftwareProfilesList(params: SoftwareProfileQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new SoftwareProfileGetByCriteria(new SoftwareProfileHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.profiles, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSoftwareProfileById(id: string | undefined, enabled = true) {
	const getter = useMemo(
		() => new SoftwareProfileGetter(new SoftwareProfileHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: ['software-profile', id],
		queryFn: () => {
			if (!id) throw new Error('ID is missing in edit mode.')
			return getter.execute(id)
		},
		enabled: enabled && Boolean(id)
	})
}

export function useDeviceSoftwareCompliance(deviceId: string | undefined, enabled = true) {
	const getter = useMemo(
		() => new DeviceSoftwareComplianceGetter(new SoftwareProfileHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...SOFTWARE_QUERY_KEYS.compliance, deviceId ?? ''],
		queryFn: () => getter.execute(deviceId ?? ''),
		enabled: enabled && Boolean(deviceId)
	})
}

export function useSaveSoftwareProfileMutation() {
	const notify = useNotify()
	const creator = useMemo(
		() => new SoftwareProfileCreator(new SoftwareProfileHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (params: { id?: string; payload: SoftwareProfilePayload }) =>
			creator.create(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.profiles })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notify.success(res?.message || 'Perfil estándar guardado correctamente.')
		},
		onError: notify.error
	})
}

export function useDeleteSoftwareProfileMutation() {
	const notify = useNotify()
	const deleter = useMemo(
		() => new SoftwareProfileDeleter(new SoftwareProfileHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.profiles })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			notify.success(res?.message || 'Perfil estándar eliminado correctamente.')
		},
		onError: notify.error
	})
}

export function useApplySoftwareProfileMutation() {
	const notify = useNotify()
	const applier = useMemo(
		() => new SoftwareProfileApplier(new SoftwareProfileHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (params: { deviceId: string; payload?: ApplySoftwareProfilePayload }) =>
			applier.execute(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.assignments })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.licenses })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			const appliedCount = res.appliedSoftwareIds.length
			notify.success(
				appliedCount > 0
					? `Se aplicaron ${appliedCount} programas al equipo (${res.skippedAlreadyAssignedCount} ya estaban asignados).`
					: 'El equipo ya contaba con todo el software del perfil.'
			)
		},
		onError: notify.error
	})
}
