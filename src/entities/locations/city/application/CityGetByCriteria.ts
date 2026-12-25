import { type CityRepository } from '../domain/repository/CityRepository'
import { CityGetAll } from './CityGetAll'
import { createCityParams, type CityFilters } from './createCityQueryParams'

export class CityGetByCriteria {
	private readonly getAll: CityGetAll
	constructor(private readonly repository: CityRepository) {
		this.getAll = new CityGetAll(this.repository)
	}

	async search({ pageNumber, pageSize, orderBy, orderType, ...options }: CityFilters) {
		const queryParams = await createCityParams({
			...options,
			pageNumber,
			pageSize,
			orderBy,
			orderType
		})

		return await this.getAll.execute(queryParams)
	}
}
