import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { CargoCreator } from '../../application/CargoCreator'
import {
	cargoFormReducer,
	type DefaultCargo,
	initialCargoState
} from '../reducers/cargoFormReducer'
import { CargoHttpRepository } from '../service/CargoHttpRepository'
import { useCargoInitialData } from './useCargoInitialData'

export function useCreateCargo(defaultState?: DefaultCargo) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new CargoHttpRepository(), [])
	const cargoCreator = useMemo(() => new CargoCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useCargoInitialData(defaultState ?? initialCargoState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: DefaultCargo) => cargoCreator.create(data),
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

	const cargoSaveFn = useCallback(
		async (data: DefaultCargo) => {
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
		disabled,
		required,
		errors,
		hasChanges,
		isSubmitting,
		submitError
	} = useFormHandler({
		entityName: 'cargos',
		initialState: initialCargoState,
		reducer: cargoFormReducer,
		initialData,
		saveFn: cargoSaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		mode,
		errors,
		isError,
		disabled,
		required,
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
