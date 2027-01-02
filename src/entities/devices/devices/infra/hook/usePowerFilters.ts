import { useGenericFilter } from '@/shared/lib/hooks/useHookFilter'
import {
	DevicePowerFilter,
	defaultMainCategoryValue
} from '@/entities/devices/devices/application/power/DevicePowerFilter'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'

/**
 * Hook de filtros en URL para el listado de Energía y Respaldo (UPS).
 */
export function usePowerFilter() {
	const mainCategoryId = defaultMainCategoryValue

	const filters = useGenericFilter<DeviceBaseFilters>({
		defaultPageSize: DevicePowerFilter.defaultPageSize,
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
