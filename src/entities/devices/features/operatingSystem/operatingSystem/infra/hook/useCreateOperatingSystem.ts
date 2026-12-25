import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { OperatingSystemCreator } from '../../application/OperatingSystemCreator'
import type { OperatingSystemParams } from '../../domain/dto/OperatingSystem.dto'
import {
	initialOperatingSystemState,
	OperatingSystemFormReducer
} from '../reducers/operatingSystemFormReducer'
import { OperatingSystemHttpRepository } from '../service/OperatingSystemHttpRepository'
import { useOperatingSystemInitialData } from './useOperatingSystemInitialData'

export function useCreateOperatingSystem(defaultState?: OperatingSystemParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new OperatingSystemHttpRepository(), [])
	const operatingSystemCreator = useMemo(
		() => new OperatingSystemCreator(repository),
		[repository]
	)

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useOperatingSystemInitialData(defaultState ?? initialOperatingSystemState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: OperatingSystemParams) => operatingSystemCreator.create(data),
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

	const operatingSystemSaveFn = useCallback(
		async (data: OperatingSystemParams) => {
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
		submitError,
		isConflictError,
		reloadAfterConflict
	} = useFormHandler({
		entityName: 'operatingSystems',
		initialState: initialOperatingSystemState,
		reducer: OperatingSystemFormReducer,
		initialData,
		saveFn: operatingSystemSaveFn,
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
		isConflictError,
		reloadAfterConflict,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
