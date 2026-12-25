import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DeviceHttpRepository } from '../service/DeviceHttpRepository'
import { DeviceGetter } from '../../application/DeviceGetter'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { mapDeviceToState } from '../../lib/mapDeviceToState'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultDevice } from '../reducers/devicesFormReducer'
import { type DeviceDto } from '../../domain/dto/Device.dto'

// Instancias de los servicios y el getter fuera del componente para evitar recreaciones innecesarias.
const repository = new DeviceHttpRepository() // Servicio para obtener datos de dispositivos.
const get = new DeviceGetter(repository) // Getter para obtener datos de un dispositivo específico.

/**
 * Hook personalizado para manejar el estado inicial de un dispositivo en un formulario.
 * @param defaultState Estado inicial por defecto del dispositivo.
 * @returns Un objeto con el estado inicial, la función para resetear el estado y el modo del formulario.
 */
export function useDeviceInitialData(defaultState: DefaultDevice): {
	initialData: DefaultDevice
	deviceData: DeviceDto | undefined
	refreshInitialData: () => Promise<void>
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isForbidden: boolean
	isError: boolean
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)
	const [forceApiFetch, setForceApiFetch] = useState(false)

	const routeDevice = location.state?.device
	const initialDataFromState = useMemo(
		() => (routeDevice ? mapDeviceToState(routeDevice).mappedData : undefined),
		[routeDevice]
	)

	// Consulta para obtener los datos del dispositivo si el modo es editar y no hay datos en el estado de la ubicación.
	const {
		data: deviceData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['device', id], // Clave de la consulta para la caché.
		queryFn: () => {
			if (!id) {
				// El chequeo de !id es crucial aquí si quieres tipar el error.
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id && (!initialDataFromState || forceApiFetch),
		retry: (failureCount, retryError: AxiosError) => {
			// No reintentar si es un error 403 o 404
			if (
				retryError.response?.status === 404 ||
				retryError.response?.status === 403 ||
				retryError instanceof NotFoundError ||
				retryError instanceof ForbiddenError
			) {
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
		select: data => mapDeviceToState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error')
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultDevice>(() => {
		if (mode === 'add' || !location.pathname.includes('device')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (deviceData) {
			return deviceData.mappedData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, deviceData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError
	const isForbidden = isError && error instanceof ForbiddenError

	/**
	 * Función para resetear el estado del dispositivo.
	 */
	const refreshInitialData = useCallback(async () => {
		// Si no estamos en la ruta de dispositivos, no hace nada.
		if (!location.pathname.includes('device')) return
		// Si el modo es agregar, resetea el estado al estado por defecto.
		if (mode === 'add') {
			setResetCounter(c => c + 1)
		} else {
			// Fuerza recarga desde API incluso si inicialmente vino por router state
			setForceApiFetch(true)
			await refetch()
		}
	}, [location.pathname, mode, refetch])

	// 6. Función de Reintento
	const onRetry = useCallback(() => {
		void refetch()
	}, [refetch])

	// Retorna el modo del formulario, el estado inicial y la función para resetear el estado.
	return {
		mode,
		initialData,
		deviceData: deviceData?.originalData,
		isLoading,
		isError,
		isNotFound,
		isForbidden,
		refreshInitialData,
		onRetry
	}
}
