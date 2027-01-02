import { type DeviceRepository } from '../../domain/repository/DeviceRepository'
import { DeviceGetAll } from '../DeviceGetAll'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import {
	type DeviceBaseFilters,
	createDeviceQueryParams
} from '@/entities/devices/devices/application/createDeviceQueryParams'

export const defaultMainCategoryValue = MainCategoryOptions.NETWORK

/**
 * @class DeviceNetworkFilter
 * @description Caso de uso para filtrar dispositivos de Redes y Telecomunicaciones.
 */
export class DeviceNetworkFilter {
	static readonly pageSizeOptions = [10, 25, 50, 100]
	static readonly defaultPageSize = 25
	static readonly defaultOrderBy = 'employeeId'
	private readonly getAll: DeviceGetAll

	constructor(private readonly repository: DeviceRepository) {
		this.getAll = new DeviceGetAll(this.repository)
	}

	async search({
		pageNumber = 1,
		pageSize = DeviceNetworkFilter.defaultPageSize,
		orderBy = DeviceNetworkFilter.defaultOrderBy,
		orderType,
		...options
	}: DeviceBaseFilters) {
		const queryParams = await createDeviceQueryParams(
			{
				...options,
				pageNumber,
				pageSize,
				orderBy,
				orderType,
				defaultQuery: 'network'
			},
			['serial', 'activo']
		)

		return await this.getAll.execute(queryParams)
	}
}
