import { useCallback, useMemo, useReducer, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { UserCreator } from '../../../entities/user/application/UserCreator'
import { type UserParams } from '../../../entities/user/domain/dto/LoginUser.dto'
import {
	type Action,
	initialUserState,
	userFormReducer
} from '../../../entities/user/infra/reducers/usersFormReducer'
import { UserHttpRepository } from '../../../entities/user/infra/service/UserHttpRepository'

export function useCreateUserForm() {
	const events = useAuthStore(state => state.events)
	const createDialogRef = useRef<ModalRef>(null)
	const navigate = useNavigate()
	const [searchParams] = useSearchParams()
	const preselectedEmployeeId = searchParams.get('employeeId') ?? ''
	const isPromoting = searchParams.get('promote') === 'true'
	const formId = 'create-user-form'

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

	const [{ formData }, dispatch] = useReducer(userFormReducer, initialUserState, base => ({
		...base,
		formData: {
			...base.formData,
			...(preselectedEmployeeId ? { employeeId: preselectedEmployeeId } : {})
		}
	}))

	const resetForm = useCallback(() => {
		dispatch({
			type: 'reset',
			payload: { formData: initialUserState.formData }
		})
	}, [])

	const handleChange = useCallback((name: Action['type'], value: any) => {
		if (name === 'init' || name === 'reset') return
		dispatch({ type: name, payload: { value } })
	}, [])

	const openCreateConfirmation = () => {
		createDialogRef.current?.handleOpen()
	}
	const closeCreateConfirmation = useCallback(() => {
		createDialogRef.current?.handleClose()
	}, [])

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			event.stopPropagation()

			try {
				const newUser = await saveMutation.mutateAsync({
					employeeId: formData.employeeId ?? '',
					roleId: formData.roleId
				})
				void queryClient.invalidateQueries({ queryKey: ['users'] })
				void queryClient.invalidateQueries({ queryKey: ['employees'] })
				void queryClient.invalidateQueries({ queryKey: ['employee'] })
				resetForm()
				if (newUser.data?.id) {
					navigate(`/user-management/profile/${newUser.data.id}`)
				}
			} catch {
				// El error ya es notificado por onError de la mutación.
			} finally {
				closeCreateConfirmation()
			}
		},
		[formData, saveMutation, resetForm, navigate, closeCreateConfirmation]
	)

	return {
		formData,
		isPromoting,
		isSaving: saveMutation.isPending,
		createDialogRef,
		formId,
		openCreateConfirmation,
		closeCreateConfirmation,
		handleSubmit,
		handleChange
	}
}
