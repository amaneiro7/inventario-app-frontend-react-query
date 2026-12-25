import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { queryClient } from '@/shared/lib/queryClient'
import { KnownErrorCreator } from '../../application/KnownErrorUseCases'
import {
	initialKnownErrorState,
	knownErrorFormReducer,
	type DefaultKnownError
} from '../reducers/knownErrorFormReducer'
import { KnownErrorHttpRepository } from '../service/KnownErrorHttpRepository'
import { KB_QUERY_KEYS } from '../useKnowledgeBaseQueries'
import { useKnownErrorInitialData } from './useKnownErrorInitialData'

export function useCreateKnownError(defaultState?: DefaultKnownError) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new KnownErrorHttpRepository(), [])
	const creator = useMemo(() => new KnownErrorCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useKnownErrorInitialData(defaultState ?? initialKnownErrorState.formData)

	const saveMutation = useMutation({
		mutationFn: async (data: DefaultKnownError) => {
			return await creator.createFromForm(data)
		},
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.knownErrors })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			if (initialData.id) {
				void queryClient.invalidateQueries({ queryKey: ['known-error', initialData.id] })
			}
			events.notify({
				type: 'success',
				message: result.message || 'Error conocido guardado correctamente.'
			})
		},
		onError: error => {
			const message =
				error instanceof Error ? error.message : 'No se pudo guardar el error conocido.'
			events.notify({ type: 'error', message })
		}
	})

	const saveFn = useCallback(
		async (data: DefaultKnownError) => {
			return await saveMutation.mutateAsync(data)
		},
		[saveMutation]
	)

	const formHandler = useFormHandler({
		entityName: 'known-errors',
		initialState: initialKnownErrorState,
		reducer: knownErrorFormReducer,
		initialData,
		saveFn,
		refreshInitialData,
		enableDraft: true,
		isLoading
	})

	const reloadAfterConflict = useCallback(async () => {
		if (initialData.id) {
			await queryClient.invalidateQueries({ queryKey: ['known-error', initialData.id] })
		}
		await formHandler.reloadAfterConflict()
	}, [formHandler, initialData.id])

	return {
		...formHandler,
		reloadAfterConflict,
		mode,
		isError,
		isLoading,
		isSubmitting: formHandler.isSubmitting || saveMutation.isPending,
		isNotFound,
		onRetry
	}
}
