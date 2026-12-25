import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { RegionCreator } from '../../application/RegionCreator'
import { type RegionParams } from '../../domain/dto/region.dto'
import {
	type DefaultRegion,
	initialRegionState,
	regionFormReducer
} from '../reducers/regionFormReducer'
import { RegionHttpRepository } from '../service/RegionHttpRepository'
import { useRegionInitialData } from './useRegionInitialData'

export function useCreateRegion(defaultState?: DefaultRegion) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new RegionHttpRepository(), [])
	const regionCreator = useMemo(() => new RegionCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useRegionInitialData(defaultState ?? initialRegionState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: RegionParams) => regionCreator.create(data),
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

	const regionSaveFn = useCallback(
		async (data: RegionParams) => {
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
		entityName: 'regions',
		initialState: initialRegionState,
		reducer: regionFormReducer,
		initialData,
		saveFn: regionSaveFn,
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
