import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { queryClient } from '@/shared/lib/queryClient'
import { SoftwareProfileCreator } from '../../application/SoftwareProfileUseCases'
import { buildSoftwareProfilePayload } from '../../domain/softwareProfile.types'
import {
	initialSoftwareProfileState,
	softwareProfileFormReducer,
	type DefaultSoftwareProfile
} from '../reducers/softwareProfileFormReducer'
import { SoftwareProfileHttpRepository } from '../service/SoftwareProfileHttpRepository'
import { SOFTWARE_QUERY_KEYS } from '../useSoftwareQueries'
import { useSoftwareProfileInitialData } from './useSoftwareProfileInitialData'

export function useCreateSoftwareProfile(defaultState?: DefaultSoftwareProfile) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new SoftwareProfileHttpRepository(), [])
	const creator = useMemo(() => new SoftwareProfileCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useSoftwareProfileInitialData(defaultState ?? initialSoftwareProfileState.formData)

	const saveMutation = useMutation({
		mutationFn: async (data: DefaultSoftwareProfile) => {
			const isEdit = Boolean(data.id)
			const payload = buildSoftwareProfilePayload(data, isEdit)
			return await creator.create({ id: data.id, payload })
		},
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.profiles })
			void queryClient.invalidateQueries({ queryKey: SOFTWARE_QUERY_KEYS.compliance })
			if (initialData.id) {
				void queryClient.invalidateQueries({
					queryKey: ['software-profile', initialData.id]
				})
			}
			events.notify({
				type: 'success',
				message: result.message || 'Perfil estándar guardado correctamente.'
			})
		},
		onError: error => {
			const message =
				error instanceof Error ? error.message : 'No se pudo guardar el perfil estándar.'
			events.notify({ type: 'error', message })
		}
	})

	const saveFn = useCallback(
		async (data: DefaultSoftwareProfile) => {
			return await saveMutation.mutateAsync(data)
		},
		[saveMutation]
	)

	const formHandler = useFormHandler({
		entityName: 'software-profiles',
		initialState: initialSoftwareProfileState,
		reducer: softwareProfileFormReducer,
		initialData,
		saveFn,
		refreshInitialData,
		enableDraft: true,
		isLoading
	})

	const reloadAfterConflict = useCallback(async () => {
		if (initialData.id) {
			await queryClient.invalidateQueries({ queryKey: ['software-profile', initialData.id] })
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
