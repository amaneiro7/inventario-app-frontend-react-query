import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { UnidadCreator } from '../../application/UnidadCreator'
import { type UnidadDto, type UnidadParams } from '../../domain/dto/Unidad.dto'
import {
	type DefaultUnidad,
	initialUnidadState,
	unidadFormReducer
} from '../reducers/unidadFormReducer'
import { UnidadHttpRepository } from '../service/UnidadHttpRepository'
import { useUnidadInitialData } from './useUnidadInitialData'

export function useCreateUnidad(defaultState?: DefaultUnidad) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new UnidadHttpRepository(), [])
	const unidadCreator = useMemo(() => new UnidadCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useUnidadInitialData(defaultState ?? initialUnidadState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: UnidadParams) => unidadCreator.create(data),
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

	const unidadSaveFn = useCallback(
		async (data: UnidadParams) => {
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
		required,
		disabled,
		isSubmitting,
		submitError,
		dispatch
	} = useFormHandler({
		entityName: 'Unidades',
		initialState: initialUnidadState,
		reducer: unidadFormReducer,
		initialData,
		saveFn: unidadSaveFn,
		refreshInitialData
	})

	const handleParentChange = useCallback(
		async ({
			value,
			full_chain,
			parentLevel
		}: {
			value: UnidadDto['id']
			full_chain?: UnidadDto['full_chain']
			parentLevel?: UnidadDto['level']
		}): Promise<void> => {
			dispatch({
				type: 'parentId',
				payload: { value, full_chain, parentLevel }
			})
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
		required,
		disabled,
		submitError,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange,
		handleParentChange
	}
}
