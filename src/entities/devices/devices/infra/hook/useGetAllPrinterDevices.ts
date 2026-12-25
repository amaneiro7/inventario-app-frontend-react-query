import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { DeviceHttpRepository } from '@/entities/devices/devices/infra/service/DeviceHttpRepository'
import { DevicePrinterFilter } from '../../application/printer/DevicePrinterFilter'
import { REFETCH_INTERVAL_IN_MS } from '../../domain/entity/refetchIntervalInMs'
import { type DeviceBaseFilters } from '../../application/createDeviceQueryParams'

const repository = new DeviceHttpRepository()
const getAll = new DevicePrinterFilter(repository)

/**
 * `useGetAllPrinterDevices`
 * @function
 * @description Hook personalizado para obtener todos los dispositivos de tipo 'impresora' o un subconjunto filtrado/paginado.
 * Utiliza `react-query` para la gestión de la caché y el estado de la petición, con refetching automático.
 * @param {DeviceBaseFilters} query - Objeto de filtros para la consulta de impresoras.
 * @returns {object} Un objeto con el estado de la consulta (`isLoading`, `refetch`, `isError`, `devices`).
 * @property {boolean} isLoading - Indica si la consulta está en curso.
 * @property {Function} refetch - Función para re-ejecutar la consulta.
 * @property {boolean} isError - Indica si la consulta ha resultado en un error.
 * @property {import('@/entities/shared/domain/methods/Response').Response<import('../../domain/dto/Device.dto').DeviceDto> | undefined} devices - Los datos de los dispositivos de impresora obtenidos de la consulta.
 */
export const useGetAllPrinterDevices = (query: DeviceBaseFilters) => {
	const {
		isLoading,
		isFetching,
		isPlaceholderData,
		refetch,
		isError,
		data: devices
	} = useQuery({
		queryKey: ['devices', 'printers', query],
		queryFn: () => getAll.search(query),
		staleTime: 60 * 1000,
		refetchOnMount: true,
		refetchInterval: REFETCH_INTERVAL_IN_MS,
		placeholderData: keepPreviousData
	})

	return {
		isLoading,
		isFetching,
		isPlaceholderData,
		refetch,
		isError,
		devices
	}
}
