import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { PermissionGroupCreator } from '../../application/PermissionGroupCreator'
import { type PermissionGroupParams } from '../../domain/dto/PermissionGroup.dto'
import {
	initialPermissionGroupState,
	permissionGroupFormReducer
} from '../reducers/permissionGroupFormReducer'
import { PermissionGroupHttpRepository } from '../service/PermissionGroupHttpRepository'
import { usePermissionGroupInitialData } from './usePermissionGroupInitialData'

export function useCreatePermissionGroup(defaultState?: PermissionGroupParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new PermissionGroupHttpRepository(), [])
	const permissionGroupCreator = useMemo(
		() => new PermissionGroupCreator(repository),
		[repository]
	)

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		usePermissionGroupInitialData(defaultState ?? initialPermissionGroupState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: PermissionGroupParams) => permissionGroupCreator.create(data),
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

	const permissionGroupSaveFn = useCallback(
		async (data: PermissionGroupParams) => {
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
		entityName: 'permissionGroups',
		initialState: initialPermissionGroupState,
		reducer: permissionGroupFormReducer,
		initialData,
		saveFn: permissionGroupSaveFn,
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
