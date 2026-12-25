import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { ProcessorCreator } from '../../application/ProcessorCreator'
import { type ProcessorParams } from '../../domain/dto/Processor.dto'
import { initialProcessorState, processorFormReducer } from '../reducers/processorFormReducer'
import { ProcessorHttpRepository } from '../service/ProcessorHttpRepository'
import { useProcessorInitialData } from './useProcessorInitialData'

export function useCreateProcessor(defaultState?: ProcessorParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new ProcessorHttpRepository(), [])
	const processorCreator = useMemo(() => new ProcessorCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useProcessorInitialData(defaultState ?? initialProcessorState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: ProcessorParams) => processorCreator.create(data),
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

	const processorSaveFn = useCallback(
		async (data: ProcessorParams) => {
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
		entityName: 'processors',
		initialState: initialProcessorState,
		reducer: processorFormReducer,
		initialData,
		saveFn: processorSaveFn,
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
