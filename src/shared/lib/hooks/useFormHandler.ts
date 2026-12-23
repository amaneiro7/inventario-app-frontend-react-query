import { useCallback, useState } from 'react'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { queryClient } from '../queryClient'
import { useFormDraft } from './useFormDraft'
import {
	type InitialFormState,
	type TStateWithId,
	useGenericFormState
} from './useGenericFormState' // Asume que este hook ya existe

export function useFormHandler<
	TState extends TStateWithId,
	TAction extends { type: string; payload: any },
	TErrors extends Record<string, string>,
	TRequired,
	TDisabled
>({
	entityName,
	initialState,
	reducer,
	initialData,
	saveFn,
	refreshInitialData,
	enableDraft = false,
	isLoading = false
}: {
	entityName: string
	initialState: InitialFormState<TState, TErrors, TRequired, TDisabled>
	initialData: TState // Datos iniciales de la API
	reducer: (state: typeof initialState, action: TAction) => typeof initialState

	// Funciones inyectables (Específicas de la entidad)
	saveFn: (data: TState) => Promise<any>
	refreshInitialData: () => void | Promise<void>
	enableDraft?: boolean
	isLoading?: boolean
}) {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [submitError, setSubmitError] = useState<string | null>(null)
	const [isConflictError, setIsConflictError] = useState(false)

	// 💡 1. Generación de la Key (Reutilizable)
	const key = `${entityName}-${initialData?.id ? initialData.id : 'new'}`

	// 2. Lógica Genérica de Estado (isDirty, resetForm, handleChange, formData, errors)
	const {
		formData,
		errors,
		hasChanges,
		disabled,
		required,
		handleChange,
		dispatch,
		discardChanges: baseDiscardChanges
	} = useGenericFormState<TState, TAction, TErrors, TRequired, TDisabled>({
		initialState,
		reducer,
		initialData
	})

	const handleRestoreDraft = useCallback(
		(draftData: TState) => {
			dispatch({
				type: 'init',
				payload: { formData: draftData }
			} as unknown as TAction)
		},
		[dispatch]
	)

	const { hasDraft, draftSavedAt, restoreDraft, discardDraft, clearDraft } = useFormDraft({
		draftKey: `${entityName}:${initialData?.id ? initialData.id : 'new'}`,
		formData,
		baselineData: initialData,
		hasChanges,
		enabled: enableDraft && !isLoading,
		isSubmitting,
		onRestore: handleRestoreDraft
	})

	const discardChanges = useCallback(() => {
		clearDraft()
		setSubmitError(null)
		setIsConflictError(false)
		baseDiscardChanges()
	}, [clearDraft, baseDiscardChanges])

	const reloadAfterConflict = useCallback(async () => {
		setSubmitError(null)
		setIsConflictError(false)
		await queryClient.invalidateQueries({ queryKey: [entityName] })
		await refreshInitialData()
	}, [entityName, refreshInitialData])

	// 💡 3. Función Submit (Reutilizable)
	const handleSubmit = useCallback(
		async (event: React.SubmitEvent) => {
			event.preventDefault()
			event.stopPropagation()

			setIsSubmitting(true)
			setSubmitError(null)
			setIsConflictError(false)

			// Chequeo de errores de validación
			const hasValidationErrors = Object.values(errors).some(error => error !== '')

			// Chequeo de errores de validación O falta de cambios
			if (hasValidationErrors) {
				setIsSubmitting(false)
				setSubmitError(
					'El formulario contiene errores. Por favor, revísalos antes de guardar.'
				)
				return
			}

			if (!hasChanges) {
				setIsSubmitting(false)
				return
			}

			try {
				// Llama a la función de guardado específica inyectada
				await saveFn(formData)
				clearDraft()
				queryClient.invalidateQueries({ queryKey: [entityName] })
				refreshInitialData()
			} catch (error) {
				if (error instanceof ConflictError) {
					setIsConflictError(true)
				}
				const message =
					error instanceof Error ? error.message : 'Ha ocurrido un error inesperado.'
				setSubmitError(message)
			} finally {
				setIsSubmitting(false)
			}
		},
		[clearDraft, entityName, errors, formData, hasChanges, refreshInitialData, saveFn]
	)

	return {
		key,
		isSubmitting,
		formData,
		disabled,
		required,
		errors,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		submitError,
		isConflictError,
		reloadAfterConflict,
		// Funciones
		discardChanges,
		handleSubmit,
		handleChange,
		dispatch
	}
}
