import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { type Params, ModelCreator } from '../../application/ModelCreator'
import { type ModelParams } from '../../domain/dto/Model.dto'
import {
	type DefaultModel,
	initialModelState,
	modelFormReducer
} from '../reducers/modelFormReducer'
import { ModelHttpRepository } from '../service/ModelHttpRepository'
import { useModelInitialData } from './useModelsInitialData'

export function useCreateModel(defaultState?: DefaultModel) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new ModelHttpRepository(), [])
	const modelCreator = useMemo(() => new ModelCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useModelInitialData(defaultState ?? initialModelState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: ModelParams) => modelCreator.create(data as Params),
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

	const modelSaveFn = useCallback(
		async (data: ModelParams) => {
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
		entityName: 'models',
		initialState: initialModelState,
		reducer: modelFormReducer,
		initialData,
		saveFn: modelSaveFn,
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
