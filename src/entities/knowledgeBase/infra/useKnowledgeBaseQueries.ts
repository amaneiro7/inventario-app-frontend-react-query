import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	type KnowledgeBaseQueryParams,
	type KnownErrorPayload,
	type KnownErrorStatus,
	type ManualJsonPayload,
	type ManualStatus
} from '../domain/knowledgeBase.types'
import { knowledgeBaseApi } from './knowledgeBaseApi'

export const KB_QUERY_KEYS = {
	manuals: ['manuals'] as const,
	knownErrors: ['known-errors'] as const,
	dashboard: ['knowledge-base-dashboard'] as const
}

function notifySuccess(message: string) {
	useAuthStore.getState().events.notify({ type: 'success', message })
}

function notifyError(error: unknown) {
	const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
	useAuthStore.getState().events.notify({ type: 'error', message })
}

export function useKnowledgeBaseDashboard(enabled = true) {
	return useQuery({
		queryKey: KB_QUERY_KEYS.dashboard,
		queryFn: () => knowledgeBaseApi.getDashboard(),
		enabled
	})
}

export function useManualsList(params: KnowledgeBaseQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...KB_QUERY_KEYS.manuals, params],
		queryFn: () => knowledgeBaseApi.listManuals(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useKnownErrorsList(params: KnowledgeBaseQueryParams, enabled = true) {
	return useQuery({
		queryKey: [...KB_QUERY_KEYS.knownErrors, params],
		queryFn: () => knowledgeBaseApi.listKnownErrors(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useSaveManualMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			body
		}: {
			id?: string
			body: FormData | ManualJsonPayload
		}) => {
			if (id) {
				return await knowledgeBaseApi.updateManual(id, body)
			}
			return await knowledgeBaseApi.createManual(body)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			notifySuccess(res?.message || 'Manual guardado correctamente.')
		},
		onError: notifyError
	})
}

export function usePublishManualMutation() {
	return useMutation({
		mutationFn: ({ id, status }: { id: string; status: ManualStatus }) =>
			knowledgeBaseApi.publishManual(id, status),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			notifySuccess(res?.message || 'Estado del manual actualizado.')
		},
		onError: notifyError
	})
}

export function useDeleteManualMutation() {
	return useMutation({
		mutationFn: (id: string) => knowledgeBaseApi.deleteManual(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			notifySuccess(res?.message || 'Manual eliminado correctamente.')
		},
		onError: notifyError
	})
}

export function useSaveKnownErrorMutation() {
	return useMutation({
		mutationFn: async ({
			id,
			payload
		}: {
			id?: string
			payload: KnownErrorPayload
		}) => {
			if (id) {
				return await knowledgeBaseApi.updateKnownError(id, payload)
			}
			return await knowledgeBaseApi.createKnownError(payload)
		},
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			notifySuccess(res?.message || 'Error conocido guardado correctamente.')
		},
		onError: notifyError
	})
}

export function useIncrementKnownErrorOccurrenceMutation() {
	return useMutation({
		mutationFn: (id: string) => knowledgeBaseApi.incrementKnownErrorOccurrence(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			notifySuccess(res?.message || 'Ocurrencia registrada.')
		},
		onError: notifyError
	})
}

export function useVerifyKnownErrorMutation() {
	return useMutation({
		mutationFn: ({ id, status }: { id: string; status: KnownErrorStatus }) =>
			knowledgeBaseApi.verifyKnownError(id, status),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			notifySuccess(res?.message || 'Estado de verificación actualizado.')
		},
		onError: notifyError
	})
}

export function useDeleteKnownErrorMutation() {
	return useMutation({
		mutationFn: (id: string) => knowledgeBaseApi.deleteKnownError(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			notifySuccess(res?.message || 'Error conocido eliminado correctamente.')
		},
		onError: notifyError
	})
}
