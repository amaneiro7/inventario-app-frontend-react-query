import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ISPLinkHttpRepository } from '../service/ISPLinkHttpRepository'
import { ISPLinkGetter } from '../../application/ISPLinkGetter'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { mapISPLinkToState } from '../../lib/mapISPLinkToState'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultISPLink } from '../reducers/ispLinkFormReducer'

const repository = new ISPLinkHttpRepository()
const get = new ISPLinkGetter(repository)

/**
 * `useISPLinkInitialData`
 * @function
 * @description Hook personalizado para manejar el estado inicial de un proveedor de servicio isp en un formulario (creación o edición).
 * Obtiene los datos del proveedor de servicio isp desde la API si el formulario está en modo edición o desde el estado de la ubicación.
 * @param {DefaultISPLink} defaultState - El estado inicial por defecto del proveedor de servicio isp.
 * @returns {{ initialData: DefaultISPLink; refreshInitialData: () => void; mode: 'edit' | 'add' }}
 * Un objeto con el estado inicial del proveedor de servicio isp, una función para resetear el estado y el modo actual del formulario.
 */
export function useISPLinkInitialData(defaultState: DefaultISPLink): {
	initialData: DefaultISPLink
	refreshInitialData: () => void
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeISPLink = location.state?.ISPLink
	const initialDataFromState = useMemo(
		() => (routeISPLink ? mapISPLinkToState(routeISPLink) : undefined),
		[routeISPLink]
	)

	const {
		data: ispLinkData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['isp-link', id],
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
		select: data => mapISPLinkToState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error')
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultISPLink>(() => {
		if (mode === 'add' || !location.pathname.includes('isplink')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (ispLinkData) {
			return ispLinkData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, ispLinkData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('isplink')) return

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
