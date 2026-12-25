import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { AccessPolicyCreator } from '../../application/AccessPolicyCreator'
import { type AccessPolicyParams } from '../../domain/dto/AccessPolicy.dto'
import {
	accessPolicyFormReducer,
	initialAccessPolicyState
} from '../reducers/accessPolicyFormReducer'
import { AccessPolicyHttpRepository } from '../service/AccessPolicyHttpRepository'
import { useAccessPolicyInitialData } from './useAccessPolicyInitialData'

export function useCreateAccessPolicy(defaultState?: AccessPolicyParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new AccessPolicyHttpRepository(), [])
	const accessPolicyCreator = useMemo(() => new AccessPolicyCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useAccessPolicyInitialData(defaultState ?? initialAccessPolicyState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: AccessPolicyParams) => accessPolicyCreator.create(data),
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

	const accessPolicySaveFn = useCallback(
		async (data: AccessPolicyParams) => {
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
		submitError,
		isConflictError,
		reloadAfterConflict
	} = useFormHandler({
		entityName: 'accessPolicies',
		initialState: initialAccessPolicyState,
		reducer: accessPolicyFormReducer,
		initialData,
		saveFn: accessPolicySaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		mode,
		errors,
		isNotFound,
		isError,
		isLoading,
		isSubmitting: isSubmitting || saveMutation.isPending,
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
