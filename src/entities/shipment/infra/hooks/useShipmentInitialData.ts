import { useCallback, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ShipmentGetter } from '@/entities/shipment/application/ShipmentGetter'
import { ShipmentHttpRepository } from '@/entities/shipment/infra/service/ShipmentHttpRepository'
import { mapShipmentToState } from '../../lib/mapShipmentToState'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultShipment } from '@/entities/shipment/infra/reducers/shipmentFormReducers'
import { type ShipmentDto } from '../../domain/dto/Shipment.dto'

// Instancias de los servicios y el getter fuera del componente para evitar recreaciones innecesarias.
const repository = new ShipmentHttpRepository()
const get = new ShipmentGetter(repository)

/**
 * `useShipmentInitialState`
 * @function
 * @description Hook personalizado para manejar el estado inicial de una marca en un formulario (creación o edición).
 * Obtiene los datos de la marca desde la API si el formulario está en modo edición o desde el estado de la ubicación.
 * @param {DefaultShipment} defaultState - El estado inicial por defecto de la marca.
 * @returns {{ initialState: DefaultShipment; resetInitialData: () => void; mode: 'edit' | 'add' }}
 * Un objeto con el estado inicial de la marca, una función para resetear el estado y el modo actual del formulario.
 */
export function useShipmentInitialData(defaultState: DefaultShipment): {
	initialData: DefaultShipment
	shipmentData: ShipmentDto | undefined
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	// 1. Datos iniciales del estado de la ruta (si existen)
	const routeShipment = location.state?.shipment ?? location.state?.brand
	const initialDataFromState = useMemo(
		() => (routeShipment ? mapShipmentToState(routeShipment).mappedData : undefined),
		[routeShipment]
	)
	const preselectedDeviceIds = useMemo<string[]>(() => {
		const raw = (location.state as { preselectedDeviceIds?: unknown } | null)?.preselectedDeviceIds
		if (!Array.isArray(raw)) return []
		return raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
	}, [location.state])

	// Consulta para obtener los datos del envío si el modo es editar y no hay datos en el estado de la ubicación.
	const { data, refetch, error, isError, isLoading } = useQuery({
		queryKey: ['shipment', id], // Clave de la consulta para la caché.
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
		select: shipmentDto => mapShipmentToState(shipmentDto)
	})

	const initialData = useMemo<DefaultShipment>(() => {
		if (mode === 'add' || !location.pathname.includes('shipment')) {
			if (resetCounter > 0) {
				return { ...defaultState, id: undefined }
			}
			if (location.pathname.includes('shipment') && preselectedDeviceIds.length > 0) {
				return { ...defaultState, deviceIds: preselectedDeviceIds }
			}
			return defaultState
		}
		if (data) {
			return data.mappedData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [
		mode,
		location.pathname,
		resetCounter,
		defaultState,
		preselectedDeviceIds,
		data,
		initialDataFromState
	])

	const isNotFound = isError && error instanceof NotFoundError

	/**
	 * Resetea el estado del formulario a su valor inicial o a los datos obtenidos de la API en modo edición.
	 * @returns {Promise<void>} Una promesa que se resuelve cuando el estado ha sido reseteado.
	 */
	const refreshInitialData = useCallback(async () => {
		// Si no estamos en la ruta de envíos, no hace nada.
		if (!location.pathname.includes('shipment')) return
		if (mode === 'add') {
			setResetCounter(c => c + 1)
			// Si el modo es agregar, resetea el estado al estado por defecto creando un nuevo objeto.
		} else if (id) {
			// Si el modo es editar, vuelve a obtener los datos del envío de la API y actualiza el estado.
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
		shipmentData: data?.originalData,
		isLoading,
		isError,
		isNotFound,
		refreshInitialData,
		onRetry
	}
}
