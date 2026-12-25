import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { CityCreator } from '../../application/CityCreator'
import { type CityParams } from '../../domain/dto/City.dto'
import { cityFormReducer, type DefaultCity, initialCityState } from '../reducers/cityFormReducer'
import { CityHttpRepository } from '../service/CityHttpRepository'
import { useCityInitialData } from './useCityInitialData'

export function useCreateCity(defaultState?: DefaultCity) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new CityHttpRepository(), [])
	const cityCreator = useMemo(() => new CityCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useCityInitialData(defaultState ?? initialCityState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: CityParams) => cityCreator.create(data),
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

	const citySaveFn = useCallback(
		async (data: CityParams) => {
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
		required,
		submitError
	} = useFormHandler({
		entityName: 'cities',
		initialState: initialCityState,
		reducer: cityFormReducer,
		initialData,
		saveFn: citySaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		mode,
		errors,
		isError,
		isLoading,
		isSubmitting: isSubmitting || saveMutation.isPending,
		isNotFound,
		required,
		hasChanges,
		submitError,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
