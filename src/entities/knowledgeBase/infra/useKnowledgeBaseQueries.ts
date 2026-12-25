import { useMemo } from 'react'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	KnownErrorCreator,
	KnownErrorDeleter,
	KnownErrorGetByCriteria,
	KnownErrorGetter,
	KnownErrorOccurrenceIncrementer,
	KnownErrorVerifier
} from '../application/KnownErrorUseCases'
import {
	KnowledgeBaseDashboardGetter,
	ManualCreator,
	ManualDeleter,
	ManualGetByCriteria,
	ManualGetter,
	ManualPdfDownloader,
	ManualPublisher
} from '../application/ManualUseCases'
import {
	type KnowledgeBaseQueryParams,
	type KnownErrorPayload,
	type KnownErrorStatus,
	type ManualDto,
	type ManualJsonPayload,
	type ManualStatus
} from '../domain/knowledgeBase.types'
import { KnownErrorHttpRepository } from './service/KnownErrorHttpRepository'
import { ManualHttpRepository } from './service/ManualHttpRepository'

export const KB_QUERY_KEYS = {
	manuals: ['manuals'] as const,
	knownErrors: ['known-errors'] as const,
	dashboard: ['knowledge-base-dashboard'] as const
}

function useNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown, fallback = 'Ocurrió un error inesperado.') => {
				const message = error instanceof Error ? error.message : fallback
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

export function useKnowledgeBaseDashboard(enabled = true) {
	const getter = useMemo(
		() => new KnowledgeBaseDashboardGetter(new ManualHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: KB_QUERY_KEYS.dashboard,
		queryFn: () => getter.execute(),
		enabled
	})
}

export function useManualsList(params: KnowledgeBaseQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new ManualGetByCriteria(new ManualHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...KB_QUERY_KEYS.manuals, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useManualById(id: string | undefined, enabled = true) {
	const getter = useMemo(() => new ManualGetter(new ManualHttpRepository()), [])
	return useQuery({
		queryKey: ['manual', id],
		queryFn: () => {
			if (!id) throw new Error('ID is missing in edit mode.')
			return getter.execute(id)
		},
		enabled: enabled && Boolean(id)
	})
}

export function useKnownErrorsList(params: KnowledgeBaseQueryParams, enabled = true) {
	const searchUseCase = useMemo(
		() => new KnownErrorGetByCriteria(new KnownErrorHttpRepository()),
		[]
	)
	return useQuery({
		queryKey: [...KB_QUERY_KEYS.knownErrors, params],
		queryFn: () => searchUseCase.search(params),
		enabled,
		placeholderData: keepPreviousData
	})
}

export function useKnownErrorById(id: string | undefined, enabled = true) {
	const getter = useMemo(() => new KnownErrorGetter(new KnownErrorHttpRepository()), [])
	return useQuery({
		queryKey: ['known-error', id],
		queryFn: () => {
			if (!id) throw new Error('ID is missing in edit mode.')
			return getter.execute(id)
		},
		enabled: enabled && Boolean(id)
	})
}

export function useSaveManualMutation() {
	const notify = useNotify()
	const creator = useMemo(() => new ManualCreator(new ManualHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id?: string; body: FormData | ManualJsonPayload }) =>
			creator.create(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Manual guardado correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function usePublishManualMutation() {
	const notify = useNotify()
	const publisher = useMemo(() => new ManualPublisher(new ManualHttpRepository()), [])
	return useMutation({
		mutationFn: (params: {
			id: string
			status: ManualStatus
			manual?: Pick<
				ManualDto,
				'format' | 'content' | 'hasFile' | 'fileName' | 'filePath' | 'fileUrl' | 'fileSize'
			>
		}) => publisher.execute(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Estado del manual actualizado.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteManualMutation() {
	const notify = useNotify()
	const deleter = useMemo(() => new ManualDeleter(new ManualHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Manual eliminado correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useDownloadManualPdfMutation() {
	const notify = useNotify()
	const downloader = useMemo(() => new ManualPdfDownloader(new ManualHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id: string; fallbackName: string }) => downloader.execute(params),
		onError: error => notify.error(error, 'No se pudo descargar el PDF.')
	})
}

export function useSaveKnownErrorMutation() {
	const notify = useNotify()
	const creator = useMemo(() => new KnownErrorCreator(new KnownErrorHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id?: string; payload: KnownErrorPayload }) =>
			creator.create(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Error conocido guardado correctamente.')
		},
		onError: error => notify.error(error)
	})
}

export function useIncrementKnownErrorOccurrenceMutation() {
	const notify = useNotify()
	const incrementer = useMemo(
		() => new KnownErrorOccurrenceIncrementer(new KnownErrorHttpRepository()),
		[]
	)
	return useMutation({
		mutationFn: (id: string) => incrementer.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Ocurrencia registrada.')
		},
		onError: error => notify.error(error)
	})
}

export function useVerifyKnownErrorMutation() {
	const notify = useNotify()
	const verifier = useMemo(() => new KnownErrorVerifier(new KnownErrorHttpRepository()), [])
	return useMutation({
		mutationFn: (params: { id: string; status: KnownErrorStatus }) => verifier.execute(params),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Estado de verificación actualizado.')
		},
		onError: error => notify.error(error)
	})
}

export function useDeleteKnownErrorMutation() {
	const notify = useNotify()
	const deleter = useMemo(() => new KnownErrorDeleter(new KnownErrorHttpRepository()), [])
	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: res => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			notify.success(res?.message || 'Error conocido eliminado correctamente.')
		},
		onError: error => notify.error(error)
	})
}
