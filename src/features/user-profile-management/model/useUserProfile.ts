import { useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { UserCreator } from '../../../entities/user/application/UserCreator'
import { type UserParams } from '../../../entities/user/domain/dto/LoginUser.dto'
import { useUserInitialState } from '../../../entities/user/infra/hooks/useUsersInitialState'
import {
	type Action,
	type DefaultUsers,
	initialUserState,
	userFormReducer
} from '../../../entities/user/infra/reducers/usersFormReducer'
import { UserHttpRepository } from '../../../entities/user/infra/service/UserHttpRepository'

export function useUserProfile(defaultState?: DefaultUsers) {
	const events = useAuthStore(state => state.events)
	const saveDialogRef = useRef<ModalRef>(null)
	const [isEditing, setIsEditing] = useState(false)
	const formId = 'user-profile-form'

	const repository = useMemo(() => new UserHttpRepository(), [])
	const userCreator = useMemo(() => new UserCreator(repository), [repository])

	const saveMutation = useMutation({
		mutationFn: (data: UserParams) => userCreator.create(data),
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

	const { initialState, mode, resetState, isError, isLoading, isNotFound, onRetry } =
		useUserInitialState(defaultState ?? initialUserState.formData)

	const [{ formData }, dispatch] = useReducer(userFormReducer, initialUserState)

	useLayoutEffect(() => {
		dispatch({
			type: 'init',
			payload: { formData: structuredClone(initialState) }
		})
	}, [initialState])

	const resetForm = useCallback(() => {
		dispatch({
			type: 'reset',
			payload: { formData: structuredClone(initialState) }
		})
	}, [initialState])

	const handleChange = useCallback((name: Action['type'], value: any) => {
		if (name === 'init' || name === 'reset') return
		dispatch({ type: name, payload: { value } })
	}, [])

	const handleEditToggle = () => setIsEditing(!isEditing)

	const handleCancel = () => {
		resetForm()
		setIsEditing(false)
	}

	const hasChanges = useMemo(() => {
		if (!initialState || !formData) {
			return false
		}
		return initialState.roleId !== formData.roleId
	}, [formData, initialState])

	const openSaveConfirmation = () => {
		saveDialogRef.current?.handleOpen()
	}
	const closeSaveConfirmation = useCallback(() => {
		saveDialogRef.current?.handleClose()
	}, [])

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			event.stopPropagation()
			if (!hasChanges || !formData.id) return

			try {
				await saveMutation.mutateAsync({
					id: formData.id,
					employeeId: formData.employeeId ?? '',
					roleId: formData.roleId
				})
				void queryClient.invalidateQueries({ queryKey: ['users', formData.id] })
				setIsEditing(false)
			} catch {
				// El error ya es notificado por onError de la mutación.
			} finally {
				closeSaveConfirmation()
			}
		},
		[formData, hasChanges, saveMutation, closeSaveConfirmation]
	)

	return {
		formData,
		mode,
		isError,
		isLoading,
		isNotFound,
		isSaving: saveMutation.isPending,
		isEditing,
		hasChanges,
		saveDialogRef,
		formId,
		openSaveConfirmation,
		closeSaveConfirmation,
		onRetry,
		resetState,
		resetForm,
		handleSubmit,
		handleChange,
		handleEditToggle,
		handleCancel
	}
}
