import { useCallback } from 'react'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { useOperatingSystemInitialData } from './useOperatingSystemInitialData'
import { OperatingSystemCreator } from '../../application/OperatingSystemCreator'
import { OperatingSystemSaveService } from '../service/operatingSystemSave.service'
import { initialOperatingSystemState, OperatingSystemFormReducer } from '../reducers/operatingSystemFormReducer'
import type { OperatingSystemParams } from '../../domain/dto/OperatingSystem.dto'

const repository = new OperatingSystemSaveService()
const operatingSystemCreator = new OperatingSystemCreator(repository, useAuthStore.getState().events)

/**
 * `useCreateOperatingSystem`
 * @function
 * @description Hook personalizado para gestionar la creación y actualización de versiones de sistemas operativos.
 * Utiliza un reducer para manejar el estado del formulario y se integra con los servicios de aplicación.
 * @param {OperatingSystemParams} [defaultState] - El estado inicial opcional para el formulario.
 * @returns {object} Un objeto con el estado del formulario, funciones de manejo y metadatos.
 */

export function useCreateOperatingSystem(defaultState?: OperatingSystemParams) {
	const { initialData, mode, refreshInitialData, isError, isLoading, isNotFound, onRetry } =
		useOperatingSystemInitialData(defaultState ?? initialOperatingSystemState.formData)
	const OperatingSystemSaveFn = useCallback(async (data: OperatingSystemParams) => {
		return await operatingSystemCreator.create(data)
	}, [])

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
		entityName: 'operatingSystems',
		initialState: initialOperatingSystemState,
		reducer: OperatingSystemFormReducer,
		initialData,
		saveFn: OperatingSystemSaveFn,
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
		isSubmitting,
		isNotFound,
		hasChanges,
		submitError,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
