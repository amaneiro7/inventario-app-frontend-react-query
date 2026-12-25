import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { queryClient } from '@/shared/lib/queryClient'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useEmployeeInitialData } from './useEmployeeInitialData'
import {
	type DefaultEmployee,
	type Action,
	initialEmployeeState,
	employeeFormReducer
} from '../reducers/employeeFormReducer'
import { EmployeeHttpRepository } from '../service/EmployeeHttpRepository'
import { EmployeeCreator } from '../../application/EmployeeCreator'
import { isDeepEqual } from '@/shared/lib/utils/isDeepEqual'
import { useFormDraft } from '@/shared/lib/hooks/useFormDraft'
import { useGetAllowedDomainsAppSettings } from '@/entities/appSettings/infra/hook/useGeAllowedDomainsAppSettings'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'

/**
 * A React hook for managing employee creation and update forms.
 * It handles form state, validation errors, and interactions with the EmployeeCreator service.
 * @param defaultState - Optional initial state for the form, typically used for editing existing employees.
 * @returns An object containing form data, mode, errors, required fields, disabled fields, and various handlers.
 */
export function useCreateEmployee(defaultState?: DefaultEmployee) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new EmployeeHttpRepository(), [])
	const employeeCreator = useMemo(() => new EmployeeCreator(repository), [repository])
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [submitError, setSubmitError] = useState<string | null>(null)
	const [isConflictError, setIsConflictError] = useState(false)
	const { data: allowedDomains, isError: isDomainsError } = useGetAllowedDomainsAppSettings()

	const saveMutation = useMutation({
		mutationFn: (data: DefaultEmployee) => employeeCreator.create(data as never),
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

	const {
		initialData,
		mode,
		refreshInitialData,
		employeeData,
		isError,
		isLoading,
		isNotFound,
		onRetry
	} = useEmployeeInitialData(defaultState ?? initialEmployeeState.formData)

	const [{ errors, formData, helpers, required, disabled }, dispatch] = useReducer(
		employeeFormReducer,
		initialEmployeeState
	)
	const key = useMemo(
		() =>
			`employee-${initialEmployeeState?.formData?.id ? initialEmployeeState.formData.id : ''}`,
		[]
	)

	useLayoutEffect(() => {
		dispatch({
			type: 'init',
			payload: { formData: structuredClone(initialData) }
		})
	}, [initialData])

	useEffect(() => {
		dispatch({ type: 'allowedDomains', payload: { value: allowedDomains } })
	}, [allowedDomains])

	// Determinamos si debemos forzar la selección de dominio
	const isStrictDomainMode = useMemo(() => {
		// Si hay error, o la lista es vacía, desactivamos el modo estricto
		if (isDomainsError || !allowedDomains || allowedDomains.length === 0) {
			return false
		}
		return true
	}, [allowedDomains, isDomainsError])

	// 2. Lógica hasChanges (isDirty)
	const hasChanges: boolean = useMemo(() => {
		if (!initialData || !formData) {
			return false
		}
		return !isDeepEqual(formData, initialData)
	}, [formData, initialData])

	const handleRestoreDraft = useCallback((draftData: DefaultEmployee) => {
		dispatch({
			type: 'init',
			payload: { formData: draftData }
		})
	}, [])

	const { hasDraft, draftSavedAt, restoreDraft, discardDraft, clearDraft } = useFormDraft({
		draftKey: `employee:${initialData?.id ? initialData.id : 'new'}`,
		formData,
		baselineData: initialData,
		hasChanges,
		enabled: !isLoading && (mode === 'add' || Boolean(initialData?.id)),
		isSubmitting: isSubmitting || saveMutation.isPending,
		onRestore: handleRestoreDraft
	})

	const reloadAfterConflict = useCallback(async () => {
		setSubmitError(null)
		setIsConflictError(false)
		await queryClient.invalidateQueries({ queryKey: ['employees'] })
		await queryClient.invalidateQueries({ queryKey: ['employee'] })
		await refreshInitialData()
	}, [refreshInitialData])

	/**
	 * Resets the form to its initial state.
	 */
	const discardChanges = useCallback(() => {
		clearDraft()
		setSubmitError(null)
		setIsConflictError(false)
		dispatch({
			type: 'reset',
			payload: { formData: structuredClone(initialData) }
		})
	}, [clearDraft, initialData])

	/**
	 * Handles changes to form input fields.
	 * @param name - The name of the action/field to update.
	 * @param value - The new value for the field.
	 */
	// eslint_disable-next-line @typescript-eslint/no-explicit-any
	const handleChange = useCallback((name: Action['type'], value: any) => {
		const ignoredActions =
			name === 'init' ||
			name === 'reset' ||
			name === 'addExtension' ||
			name === 'addPhone' ||
			name === 'removeExtension' ||
			name === 'removePhone' ||
			name === 'clearExtension' ||
			name === 'clearPhone' ||
			name === 'phoneNumero' ||
			name === 'phoneOperadora' ||
			name === 'extensionNumero' ||
			name === 'extensionOperadora'

		if (ignoredActions) {
			return
		}
		dispatch({ type: name, payload: { value } })
	}, [])

	/**
	 * Handles changes to phone number or extension fields.
	 * @param params - An object containing the type of change, index, and new value.
	 * @param params.type - The type of phone/extension field being changed.
	 * @param params.index - The index of the phone/extension in the array.
	 * @param params.value - The new value for the phone/extension field.
	 */
	const handlePhoneChange = useCallback(
		({
			type,
			index,
			value
		}: {
			type: 'phoneNumero' | 'phoneOperadora' | 'extensionNumero' | 'extensionOperadora'
			index: number
			value: string
		}) => {
			dispatch({ type, payload: { index, value } })
		},
		[]
	)

	/**
	 * Handles adding new phone or extension fields.
	 * @param params - An object containing the type of phone/extension to add.
	 * @param params.type - The type of phone/extension to add ('addPhone' or 'addExtension').
	 */
	const handleAddPhones = useCallback(({ type }: { type: 'addPhone' | 'addExtension' }) => {
		dispatch({ type })
	}, [])

	/**
	 * Handles removing phone or extension fields.
	 * @param params - An object containing the type of phone/extension to remove and its index.
	 * @param params.type - The type of phone/extension to remove ('removePhone' or 'removeExtension').
	 * @param params.index - The index of the phone/extension to remove.
	 */
	const handleRemovePhones = useCallback(
		({ type, index }: { type: 'removePhone' | 'removeExtension'; index: number }) => {
			dispatch({ type, payload: { index } })
		},
		[]
	)

	/**
	 * Handles clearing the first phone or extension field.
	 * @param params - An object containing the type of phone/extension to clear and its index.
	 * @param params.type - The type of phone/extension to clear ('clearPhone' or 'clearExtension').
	 * @param params.index - The index of the phone/extension to clear.
	 */
	const handleClearFirstPhone = useCallback(
		({ type, index }: { type: 'clearPhone' | 'clearExtension'; index: number }) => {
			dispatch({ type, payload: { index } })
		},
		[]
	)

	/**
	 * Handles the form submission.
	 * Prevents default form submission and calls the `create` function with the current form data.
	 * Resets the form state after successful submission.
	 * @param event - The React form event.
	 */
	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			event.stopPropagation()
			setIsSubmitting(true)
			setSubmitError(null)
			setIsConflictError(false)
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
				await saveMutation.mutateAsync(formData)
				clearDraft()
				await queryClient.invalidateQueries({ queryKey: ['employees'] })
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
		[clearDraft, errors, formData, hasChanges, refreshInitialData, saveMutation]
	)

	return {
		key,
		formData,
		mode,
		errors,
		required,
		disabled,
		employeeData,
		isError,
		isLoading,
		isNotFound,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		isSubmitting: isSubmitting || saveMutation.isPending,
		submitError,
		isConflictError,
		reloadAfterConflict,
		helpers,
		isStrictDomainMode,
		onRetry,
		handlePhoneChange,
		handleAddPhones,
		handleRemovePhones,
		handleClearFirstPhone,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
