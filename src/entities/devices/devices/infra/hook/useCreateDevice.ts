import { useCallback, useLayoutEffect, useMemo, useReducer, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { isDeepEqual } from '@/shared/lib/utils/isDeepEqual'
import { queryClient } from '@/shared/lib/queryClient'
import { useFormDraft } from '@/shared/lib/hooks/useFormDraft'
import {
	type Action,
	type DefaultDevice,
	devicesFormReducer,
	initialDeviceState
} from '../reducers/devicesFormReducer'
import { DeviceCreator } from '../../application/DeviceCreator'
import { DeviceHttpRepository } from '../service/DeviceHttpRepository'
import { useDeviceInitialData } from './useDeviceInitialData'
import { type ParentDeviceValidationContext } from '../../domain/value-object/DeviceParentDevice'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'

/**
 * `useCreateDevice`
 * @function
 * @description Hook personalizado para gestionar la creación y actualización de dispositivos.
 * Utiliza un reducer para manejar el estado del formulario y se integra con los servicios de aplicación.
 * @param {DefaultDevice} [defaultState] - El estado inicial opcional para el formulario del dispositivo.
 * @returns {object} Un objeto con el estado del formulario, funciones de manejo y metadatos.
 * @property {string} key - Una clave única para el formulario (útil para `React.key`).
 * @property {DefaultDevice} formData - Los datos actuales del formulario.
 * @property {'edit' | 'add'} mode - El modo actual del formulario (edición o adición).
 * @property {DevicesErrors} errors - Los errores de validación del formulario.
 * @property {DeviceRequired} required - Indica qué campos son requeridos.
 * @property {DevicesDisabled} disabled - Indica qué campos están deshabilitados.
 * @property {() => void} discardChanges - Función para resetear el formulario a su estado inicial.
 * @property {(event: React.FormEvent) => Promise<void>} handleSubmit - Función para manejar el envío del formulario.
 * @property {(name: Action['type'], value: string | number | boolean) => void} handleChange - Función para manejar los cambios en los campos del formulario.
 * @property {(props: { value: string; memoryRamSlotQuantity?: number; memoryRamType?: string; generic?: boolean }) => Promise<void>} handleModel - Función para manejar cambios en el modelo del dispositivo.
 * @property {(props: { value: string; typeOfSiteId?: string; ipAddress?: string | null }) => Promise<void>} handleLocation - Función para manejar cambios en la ubicación del dispositivo.
 * @property {(value: string, index: number) => Promise<void>} handleMemory - Función para manejar cambios en la memoria RAM.
 */
export function useCreateDevice(defaultState?: DefaultDevice) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new DeviceHttpRepository(), [])
	const deviceCreator = useMemo(() => new DeviceCreator(repository), [repository])
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [submitError, setSubmitError] = useState<string | null>(null)
	const [isConflictError, setIsConflictError] = useState(false)

	const saveMutation = useMutation({
		mutationFn: (data: DefaultDevice) => deviceCreator.create(data as never),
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
		deviceData,
		mode,
		refreshInitialData,
		isError,
		isLoading,
		isNotFound,
		isForbidden,
		onRetry
	} = useDeviceInitialData(defaultState ?? initialDeviceState.formData)

	const key = `device-${initialData?.id ? initialData.id : 'new'}`

	const [{ errors, required, disabled, formData }, dispatch] = useReducer(
		devicesFormReducer,
		initialDeviceState
	)

	useLayoutEffect(() => {
		dispatch({
			type: 'init',
			payload: { formData: structuredClone(initialData) }
		})
	}, [initialData])

	const reloadAfterConflict = useCallback(async () => {
		setSubmitError(null)
		setIsConflictError(false)
		await queryClient.invalidateQueries({ queryKey: ['device'] })
		await refreshInitialData()
	}, [refreshInitialData])

	const hasChanges: boolean = useMemo(() => {
		if (!initialData || !formData) {
			return false
		}

		return !isDeepEqual(formData, initialData)
	}, [formData, initialData])

	const handleRestoreDraft = useCallback((draftData: DefaultDevice) => {
		dispatch({
			type: 'init',
			payload: { formData: draftData }
		})
	}, [])

	const { hasDraft, draftSavedAt, restoreDraft, discardDraft, clearDraft } = useFormDraft({
		draftKey: `device:${initialData?.id ? initialData.id : 'new'}`,
		formData,
		baselineData: initialData,
		hasChanges,
		enabled: !isLoading && (mode === 'add' || Boolean(initialData?.id)),
		isSubmitting: isSubmitting || saveMutation.isPending,
		onRestore: handleRestoreDraft
	})

	const discardChanges = useCallback(() => {
		clearDraft()
		setSubmitError(null)
		setIsConflictError(false)
		dispatch({
			type: 'reset',
			payload: { formData: structuredClone(initialData) }
		})
	}, [clearDraft, initialData])

	// eslint_disable-next-line @typescript-eslint/no-explicit-any
	const handleChange = useCallback(async (name: Action['type'], value: any) => {
		if (
			name === 'init' ||
			name === 'reset' ||
			name === 'modelId' ||
			name === 'memoryRam' ||
			name === 'locationId'
		) {
			return
		}
		dispatch({ type: name, payload: { value } })
	}, [])

	const handleParentDevice = useCallback(
		async ({
			value,
			parentDevice
		}: {
			value: string
			parentDevice?: (ParentDeviceValidationContext & { typeOfSiteId?: string }) | null
		}) => {
			dispatch({
				type: 'parentDeviceId',
				payload: { value, parentDevice }
			})
		},
		[]
	)

	const handleModel = useCallback(
		async ({
			value,
			memoryRamSlotQuantity,
			memoryRamType,
			generic
		}: {
			value: string
			memoryRamSlotQuantity?: number
			memoryRamType?: string
			generic?: boolean
		}) => {
			dispatch({
				type: 'modelId',
				payload: { value, memoryRamSlotQuantity, memoryRamType, generic }
			})
		},
		[]
	)
	const handleLocation = useCallback(
		async ({
			value,
			typeOfSiteId,
			ipAddress
		}: {
			value: string
			typeOfSiteId?: string
			ipAddress?: string | null
		}) => {
			dispatch({
				type: 'locationId',
				payload: { value, typeOfSiteId, ipAddress }
			})
		},
		[]
	)
	const handleMemory = useCallback(async (value: string, index: number) => {
		dispatch({ type: 'memoryRam', payload: { value, index } })
	}, [])

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			event.stopPropagation()
			setIsSubmitting(true)
			setSubmitError(null)
			setIsConflictError(false)

			const hasValidationErrors = Object.values(errors).some(error => error !== '')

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
				queryClient.invalidateQueries({ queryKey: ['devices'] })
				queryClient.invalidateQueries({ queryKey: ['device'] })
				queryClient.invalidateQueries({ queryKey: ['employee'] })
				queryClient.invalidateQueries({ queryKey: ['employees'] })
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
		[clearDraft, formData, errors, hasChanges, refreshInitialData, saveMutation]
	)

	return {
		key,
		formData,
		initialData,
		deviceData,
		mode,
		errors,
		required,
		disabled,
		isError,
		isLoading,
		isNotFound,
		isForbidden,
		isSubmitting: isSubmitting || saveMutation.isPending,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		submitError,
		isConflictError,
		reloadAfterConflict,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange,
		handleModel,
		handleLocation,
		handleMemory,
		handleParentDevice
	}
}
