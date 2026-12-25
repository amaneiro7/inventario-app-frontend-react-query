import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { PermissionCreator } from '../../application/PermissionCreator'
import { type PermissionParams } from '../../domain/dto/Permission.dto'
import { initialPermissionState, permissionFormReducer } from '../reducers/permissionFormReducer'
import { PermissionHttpRepository } from '../service/PermissionHttpRepository'
import { usePermissionInitialData } from './usePermissionInitialData'

export function useCreatePermission(defaultState?: PermissionParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new PermissionHttpRepository(), [])
	const permissionCreator = useMemo(() => new PermissionCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		usePermissionInitialData(defaultState ?? initialPermissionState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: PermissionParams) => permissionCreator.create(data),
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

	const permissionSaveFn = useCallback(
		async (data: PermissionParams) => {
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
		entityName: 'permissions',
		initialState: initialPermissionState,
		reducer: permissionFormReducer,
		initialData,
		saveFn: permissionSaveFn,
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
