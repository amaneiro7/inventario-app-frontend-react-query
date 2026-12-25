import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LocationHttpRepository } from '../service/LocationHttpRepository'
import { LocationGetter } from '../../application/LocationGetter'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { mapLocationFromState } from '../../lib/mapLocationFromState'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultLocation } from '../reducers/locationFormReducer'

const repository = new LocationHttpRepository()
const get = new LocationGetter(repository)

export function useLocationInitialData(defaultState: DefaultLocation): {
	initialData: DefaultLocation
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)
	const [forceApiFetch, setForceApiFetch] = useState(false)

	const routeLocation = location.state?.location
	const initialDataFromState = useMemo<DefaultLocation | undefined>(
		() => (routeLocation ? (routeLocation as DefaultLocation) : undefined),
		[routeLocation]
	)

	const {
		data: locationData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['location', id],
		queryFn: () => {
			if (!id) {
				// El chequeo de !id es crucial aquí si quieres tipar el error.
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id && (!initialDataFromState || forceApiFetch),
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
		select: data => mapLocationFromState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error')
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultLocation>(() => {
		if (mode === 'add' || !location.pathname.includes('location')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (locationData) {
			return locationData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, locationData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('location')) return

		if (mode === 'add') {
			setResetCounter(c => c + 1)
		} else if (id) {
			setForceApiFetch(true)
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	// 6. Función de Reintento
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
