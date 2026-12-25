import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { ISPLinkCreator } from '../../application/ISPLinkCreator'
import { type ISPLinkParams } from '../../domain/dto/ISPLink.dto'
import {
	type DefaultISPLink,
	initialISPLinkState,
	ISPLinkFormReducer
} from '../reducers/ispLinkFormReducer'
import { ISPLinkHttpRepository } from '../service/ISPLinkHttpRepository'
import { useISPLinkInitialData } from './useISPLinkInitialData'

export function useCreateISPLink(defaultState?: DefaultISPLink) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new ISPLinkHttpRepository(), [])
	const ispLinkCreator = useMemo(() => new ISPLinkCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useISPLinkInitialData(defaultState ?? initialISPLinkState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: ISPLinkParams) => ispLinkCreator.create(data),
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

	const ISPLinkSaveFn = useCallback(
		async (data: ISPLinkParams) => {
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
		entityName: 'isp-links',
		initialState: initialISPLinkState,
		reducer: ISPLinkFormReducer,
		initialData,
		saveFn: ISPLinkSaveFn,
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
