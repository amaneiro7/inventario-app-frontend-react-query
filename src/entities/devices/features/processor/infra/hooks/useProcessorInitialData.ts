import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ProcessorHttpRepository } from '../service/ProcessorHttpRepository'
import { ProcessorGetter } from '../../application/ProcessorGetter'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { adaptProcessorData } from '../../lib/adaptProcessorData'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultProcessor } from '../reducers/processorFormReducer'

// Instancias de los servicios y el getter fuera del componente para evitar recreaciones innecesarias.
const repository = new ProcessorHttpRepository()
const get = new ProcessorGetter(repository)

/**
 * `useProcessorInitialData`
 * @function
 * @description Hook personalizado para manejar el estado inicial de una marca en un formulario (creación o edición).
 * Obtiene los datos de la marca desde la API si el formulario está en modo edición o desde el estado de la ubicación.
 * @param {DefaultProcessor} defaultState - El estado inicial por defecto de la marca.
 * @returns {{ initialData: DefaultProcessor; refreshInitialData: () => void; mode: 'edit' | 'add' }}
 * Un objeto con el estado inicial de la marca, una función para resetear el estado y el modo actual del formulario.
 */
export function useProcessorInitialData(defaultState: DefaultProcessor): {
	initialData: DefaultProcessor
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeProcessor = location.state?.processor
	const initialDataFromState = useMemo(
		() => (routeProcessor ? adaptProcessorData(routeProcessor) : undefined),
		[routeProcessor]
	)

	const {
		data: processorData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['processor', id],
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
		select: data => adaptProcessorData(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultProcessor>(() => {
		if (mode === 'add' || !location.pathname.includes('processor')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (processorData) {
			return processorData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, processorData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('processor')) return
		if (mode === 'add') {
			setResetCounter(c => c + 1)
		} else if (id) {
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	// Aseguramos que isNotFound se resetee cuando se intente recargar
	const onRetry = useCallback(() => {
		void refetch()
	}, [refetch])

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
