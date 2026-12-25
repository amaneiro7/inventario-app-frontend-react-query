import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { AccessPolicyGetter } from '../../application/AccessPolicyGetter'
import { AccessPolicyHttpRepository } from '../service/AccessPolicyHttpRepository'
import { mapAccessPolicyToState } from '../../lib/mapAccessPolicyToState'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultAccessPolicy } from '../reducers/accessPolicyFormReducer'

// Instancias de los servicios y el getter fuera del componente para evitar recreaciones innecesarias.
const repository = new AccessPolicyHttpRepository()
const get = new AccessPolicyGetter(repository)

/**
 * `useAccessPolicyInitialData`
 * @function
 * @description Hook personalizado para manejar el estado inicial de una marca en un formulario (creación o edición).
 * Obtiene los datos de la marca desde la API si el formulario está en modo edición o desde el estado de la ubicación.
 * @param {DefaultAccessPolicy} defaultState - El estado inicial por defecto de la marca.
 * @returns {{ initialData: DefaultAccessPolicy; refreshInitialData: () => void; mode: 'edit' | 'add' }}
 * Un objeto con el estado inicial de la marca, una función para resetear el estado y el modo actual del formulario.
 */
export function useAccessPolicyInitialData(defaultState: DefaultAccessPolicy): {
	initialData: DefaultAccessPolicy
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeAccessPolicy = location.state?.accessPolicy
	const initialDataFromState = useMemo(
		() =>
			routeAccessPolicy
				? mapAccessPolicyToState(routeAccessPolicy)
				: undefined,
		[routeAccessPolicy]
	)

	// Consulta para obtener los datos de la política si el modo es editar.
	const {
		data: accessPolicyData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['accessPolicy', id], // Clave de la consulta para la caché.
		queryFn: () => {
			if (!id) {
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id,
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
		select: data => mapAccessPolicyToState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultAccessPolicy>(() => {
		if (mode === 'add' || !location.pathname.includes('access-policy')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (accessPolicyData) {
			return accessPolicyData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, accessPolicyData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	/**
	 * Resetea el estado del formulario a su valor inicial o a los datos obtenidos de la API en modo edición.
	 * @returns {Promise<void>} Una promesa que se resuelve cuando el estado ha sido reseteado.
	 */
	const refreshInitialData = useCallback(async () => {
		// Si no estamos en la ruta de políticas de acceso, no hace nada.
		if (!location.pathname.includes('access-policy')) return
		if (mode === 'add') {
			setResetCounter(c => c + 1)
			// Si el modo es agregar, resetea el estado al estado por defecto creando un nuevo objeto.
		} else if (id) {
			// Si el modo es editar, vuelve a obtener los datos de la política de la API y actualiza el estado.
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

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
