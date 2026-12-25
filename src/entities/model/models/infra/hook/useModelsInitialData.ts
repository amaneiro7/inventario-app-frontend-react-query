import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ModelGetter } from '../../application/ModelGetter'
import { ModelHttpRepository } from '../service/ModelHttpRepository'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { mapModelsToState } from '../../lib/mapModelsToState'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type DefaultModel } from '../reducers/modelFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

// Instancias de los servicios y el getter fuera del componente para evitar recreaciones innecesarias.
const repository = new ModelHttpRepository()
const get = new ModelGetter(repository)

/**
 * Custom hook for managing the initial state of a model form.
 * It fetches model data if in 'edit' mode and an ID is present, or initializes with default state.
 * It also provides a way to reset the form state.
 *
 * @param defaultState - The default initial state for the model form.
 * @returns An object containing the initial state, a reset function, and the form mode.
 */
export function useModelInitialData(defaultState: DefaultModel): {
	initialData: DefaultModel
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	// 1. Datos iniciales del estado de la ruta (si existen)
	const routeModel = location.state?.model
	const initialDataFromState = useMemo(
		() => (routeModel ? mapModelsToState(routeModel) : undefined),
		[routeModel]
	)

	// Query to get model data if in edit mode and no data is present in the location state.
	const {
		data: modelData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['model', id], // Query key for caching.
		queryFn: () => {
			if (!id) {
				// El chequeo de !id es crucial aquí si quieres tipar el error.
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id && !initialDataFromState, // No habilitar si ya tenemos datos iniciales
		retry: (failureCount, retryError: AxiosError) => {
			// No reintentar si es un error 404
			if (retryError.response?.status === 404) {
				return false
			}
			// No reintentar si es un error 401 (el interceptor ya lo maneja, pero un reintento de RQ no haría daño)
			// O si el interceptor falla, permitir que RQ lo intente de nuevo.
			if (retryError.response?.status === 401) {
				return failureCount < 2 // Intentar solo una vez más, por ejemplo
			}
			// Para otros errores, usar el comportamiento por defecto (hasta 3 reintentos)
			return failureCount < 3
		},
		select: data => mapModelsToState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultModel>(() => {
		if (mode === 'add' || !location.pathname.includes('model')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (modelData) {
			return modelData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, modelData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	/**
	 * Resets the form state. If in 'add' mode, it resets to the default state.
	 * If in 'edit' mode, it refetches the model data to revert changes.
	 */
	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('model')) return

		if (mode === 'add') {
			setResetCounter(c => c + 1)
		} else if (id) {
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	// 6. Función de Reintento
	const onRetry = useCallback(() => {
		void refetch()
	}, [refetch])

	// Retorna el modo del formulario, el estado inicial y la función para resetear el estado.
	return {
		mode,
		initialData,
		isLoading,
		isError,
		isNotFound,
		refreshInitialData,
		onRetry
	}
}
