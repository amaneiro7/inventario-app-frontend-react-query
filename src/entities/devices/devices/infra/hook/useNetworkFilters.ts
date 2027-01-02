import { useGenericFilter } from '@/shared/lib/hooks/useHookFilter'
import {
	DeviceNetworkFilter,
	defaultMainCategoryValue
} from '@/entities/devices/devices/application/network/DeviceNetworkFilter'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'

/**
 * Hook de filtros en URL para el listado de Redes y Telecomunicaciones.
 */
export function useNetworkFilter() {
	const mainCategoryId = defaultMainCategoryValue

	const filters = useGenericFilter<DeviceBaseFilters>({
		defaultPageSize: DeviceNetworkFilter.defaultPageSize,
		filterKeys: [
			'categoryId',
			'brandId',
			'statusId',
			'activo',
			'serial',
			'modelId',
			'employeeId',
			'locationId',
			'typeOfSiteId',
			'unidadId',
			'cargoId',
			'cityId',
			'stateId',
			'administrativeRegionId',
			'regionId',
			'orderBy',
			'orderType'
		]
	})

	return {
		...filters,
		mainCategoryId
	}
}
