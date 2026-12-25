import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { LocationCreator } from '../../application/LocationCreator'
import { type LocationParams } from '../../domain/dto/Location.dto'
import {
	type DefaultLocation,
	initialLocationState,
	locationFormReducer
} from '../reducers/locationFormReducer'
import { LocationHttpRepository } from '../service/LocationHttpRepository'
import { useLocationInitialData } from './useLocationInitialData'

export function useCreateLocation(defaultState?: DefaultLocation) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new LocationHttpRepository(), [])
	const locationCreator = useMemo(() => new LocationCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useLocationInitialData(defaultState ?? initialLocationState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: LocationParams) => locationCreator.create(data),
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

	const locationSaveFn = useCallback(
		async (data: LocationParams) => {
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
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		isSubmitting,
		required,
		disabled,
		dispatch,
		submitError,
		isConflictError,
		reloadAfterConflict
	} = useFormHandler({
		entityName: 'locations',
		initialState: initialLocationState,
		reducer: locationFormReducer,
		initialData,
		saveFn: locationSaveFn,
		refreshInitialData,
		enableDraft: true,
		isLoading
	})

	const handleSite = useCallback(
		({ siteName, value }: { value: string; siteName: string }) => {
			dispatch({ type: 'siteId', payload: { value, siteName } })
		},
		[dispatch]
	)

	return {
		key,
		formData,
		mode,
		errors,
		isError,
		isLoading,
		isSubmitting: isSubmitting || saveMutation.isPending,
		isNotFound,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		required,
		disabled,
		submitError,
		isConflictError,
		reloadAfterConflict,
		handleSite,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
