import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RegionHttpRepository } from '../service/RegionHttpRepository'
import { RegionGetter } from '../../application/RegionGetter'
import { mapRegionToState } from '../../lib/mapRegionToState'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultRegion } from '../reducers/regionFormReducer'

const repository = new RegionHttpRepository()
const get = new RegionGetter(repository)

export function useRegionInitialData(defaultState: DefaultRegion): {
	initialData: DefaultRegion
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
	const routeRegion = location.state?.region
	const initialDataFromState = useMemo(
		() => (routeRegion ? mapRegionToState(routeRegion) : undefined),
		[routeRegion]
	)

	const {
		data: regionData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['region', id],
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
		select: data => mapRegionToState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error')
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultRegion>(() => {
		if (mode !== 'edit' || !location.pathname.includes('region')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (regionData) {
			return regionData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, regionData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('region')) return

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
