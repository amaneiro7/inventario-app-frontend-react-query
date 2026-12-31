import { useCallback, useMemo, useRef, useState } from 'react'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { TodoGetter } from '@/entities/todo/application/TodoUseCases'
import {
	buildCreateTodoPayload,
	buildUpdateTodoPayload,
	mapTodoDtoToForm,
	type TodoDto,
	type TodoFormValues,
	type TodoVisibility,
	validateTodoForm
} from '@/entities/todo/domain/todo.types'
import { TodoHttpRepository } from '@/entities/todo/infra/service/TodoHttpRepository'
import { useSaveTodoMutation } from '@/entities/todo/infra/useTodoQueries'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import {
	buildTodoVisibilityOptions,
	INITIAL_TODO_FORM,
	resolveTodoSubmitErrorTitle
} from './todoFormHelpers'
import { useTodoScopeOptions } from './useTodoScopeOptions'

interface UseTodoFormModalProps {
	editingTodo: TodoDto | null
	defaultParentId: string
	defaultDeviceId: string
	defaultLocationId: string
	defaultEmployeeId: string
	canCreateTeam: boolean
	canAssign: boolean
	onClose: () => void
}

export function useTodoFormModal({
	editingTodo,
	defaultParentId,
	defaultDeviceId,
	defaultLocationId,
	defaultEmployeeId,
	canCreateTeam,
	canAssign,
	onClose
}: UseTodoFormModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const {
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		canUseTeamVisibility,
		priorityOptions,
		unidadOptions,
		userOptions
	} = useTodoScopeOptions()

	const [formValues, setFormValues] = useState<TodoFormValues>(() =>
		editingTodo
			? mapTodoDtoToForm(editingTodo)
			: {
					...INITIAL_TODO_FORM,
					parentId: defaultParentId,
					deviceId: defaultDeviceId,
					locationId: defaultLocationId,
					employeeId: defaultEmployeeId
				}
	)
	const [formError, setFormError] = useState<string | null>(null)
	const [formErrorTitle, setFormErrorTitle] = useState<string>('Revisa los datos')
	const [hasConflict, setHasConflict] = useState(false)
	const [isReloadingConflict, setIsReloadingConflict] = useState(false)

	const saveMutation = useSaveTodoMutation()

	const visibilityOptions = useMemo(
		() =>
			buildTodoVisibilityOptions({
				canCreateTeam,
				canAssign,
				canUseTeamVisibility,
				editingVisibility: editingTodo?.visibility
			}),
		[canCreateTeam, canAssign, editingTodo?.visibility, canUseTeamVisibility]
	)

	const handleVisibilityChange = useCallback(
		(value: string) => {
			const nextVisibility = value as TodoVisibility
			setFormValues(prev => ({
				...prev,
				visibility: nextVisibility,
				...(nextVisibility === 'privada'
					? { unidadId: '', assignedTo: '' }
					: {
							unidadId:
								prev.unidadId || (!isAdmin && userUnidadId ? userUnidadId : '')
						})
			}))
		},
		[isAdmin, userUnidadId]
	)

	const handleReloadAfterConflict = useCallback(async () => {
		if (!formValues.id) return
		setIsReloadingConflict(true)
		try {
			const getter = new TodoGetter(new TodoHttpRepository())
			const fresh = await getter.execute(formValues.id)
			setFormValues(mapTodoDtoToForm(fresh))
			setFormError(null)
			setHasConflict(false)
		} catch (err) {
			setFormError(
				err instanceof Error ? err.message : 'No se pudo recargar la tarea actual.'
			)
		} finally {
			setIsReloadingConflict(false)
		}
	}, [formValues.id])

	const handleSubmit = useCallback(
		async (event: React.FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			if (!canUseTeamVisibility && formValues.visibility === 'equipo') {
				setFormErrorTitle('Acceso denegado por jerarquía de unidad')
				setFormError(
					'No tienes una unidad asignada. Solo usuarios con unidad o administradores pueden gestionar tareas de equipo.'
				)
				return
			}
			const validationError = validateTodoForm(formValues)
			if (validationError) {
				setFormErrorTitle('Revisa los datos')
				setFormError(validationError)
				return
			}
			setFormError(null)
			setFormErrorTitle('Revisa los datos')
			setHasConflict(false)

			try {
				if (formValues.id) {
					await saveMutation.mutateAsync({
						id: formValues.id,
						payload: buildUpdateTodoPayload(formValues)
					})
				} else {
					await saveMutation.mutateAsync({
						payload: buildCreateTodoPayload(formValues)
					})
				}
				onClose()
			} catch (err) {
				if (err instanceof ConflictError) {
					setHasConflict(true)
				} else {
					setFormErrorTitle(resolveTodoSubmitErrorTitle(err))
				}
				setFormError(err instanceof Error ? err.message : 'No se pudo guardar la tarea.')
			}
		},
		[canUseTeamVisibility, formValues, saveMutation, onClose]
	)

	return {
		dialogRef,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		priorityOptions,
		unidadOptions,
		userOptions,
		visibilityOptions,
		formValues,
		setFormValues,
		formError,
		formErrorTitle,
		hasConflict,
		isReloadingConflict,
		isSubmitting: saveMutation.isPending,
		handleVisibilityChange,
		handleReloadAfterConflict,
		handleSubmit
	}
}
