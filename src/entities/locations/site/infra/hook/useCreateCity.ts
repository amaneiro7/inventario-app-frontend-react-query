import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { SiteCreator } from '../../application/SiteCreator'
import { type SiteParams } from '../../domain/dto/Site.dto'
import { type DefaultSite, initialSiteState, siteFormReducer } from '../reducers/siteFormReducer'
import { SiteHttpRepository } from '../service/SiteHttpRepository'
import { useSiteInitialData } from './useSiteInitialData'

export function useCreateSite(defaultState?: DefaultSite) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new SiteHttpRepository(), [])
	const siteCreator = useMemo(() => new SiteCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useSiteInitialData(defaultState ?? initialSiteState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: SiteParams) => siteCreator.create(data),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			events.notify({ type: 'success', message: result.message })
		},
		onError: error => {
			const errorMessage = error instanceof Error ? error.message : String(error)
			events.notify({ type: 'error', message: errorMessage })
		}
	})

	const siteSaveFn = useCallback(
		async (data: SiteParams) => {
			return await saveMutation.mutateAsync(data)
		},
		[saveMutation]
	)

	const {
		discardChanges,
		handleSubmit,
		handleChange,
		key,
		formData,
		errors,
		hasChanges,
		isSubmitting,
		disabled,
		required,
		submitError
	} = useFormHandler({
		entityName: 'sites',
		initialState: initialSiteState,
		reducer: siteFormReducer,
		initialData,
		saveFn: siteSaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		mode,
		errors,
		disabled,
		required,
		isError,
		isLoading,
		isSubmitting: isSubmitting || saveMutation.isPending,
		isNotFound,
		hasChanges,
		submitError,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
