import { OperatingSystemFamilyGetAll } from './OperatingSystemFamilyGetAll'
import { type OperatingSystemFamilyGetAllRepository } from '../domain/repository/OperatingSystemFamilyGetAllRepository'
import {
	createOperatingSystemFamilyParams,
	type OperatingSystemFamilyFilters
} from './createOperatingSystemFamilyQueryParams'

/**
 * @class OperatingSystemFamilyGetByCriteria
 * @description Clase de caso de uso para obtener entidades `OperatingSystemFamily` por criterios de búsqueda.
 * Utiliza `OperatingSystemFamilyGetAll` para ejecutar la búsqueda con parámetros construidos dinámicamente.
 */
export class OperatingSystemFamilyGetByCriteria {
	private readonly getAll: OperatingSystemFamilyGetAll

	/**
	 * Crea una instancia de `OperatingSystemFamilyGetByCriteria`.
	 * @param {OperatingSystemFamilyGetAllRepository} repository - El repositorio para obtener todos los sistemas operativos.
	 */
	constructor(private readonly repository: OperatingSystemFamilyGetAllRepository) {
		this.getAll = new OperatingSystemFamilyGetAll(this.repository)
	}

	/**
	 * Busca sistemas operativos basándose en los filtros proporcionados.
	 * Construye los parámetros de la consulta y delega la ejecución a `OperatingSystemFamilyGetAll`.
	 * @param {OperatingSystemFamilyFilters} filters - Los filtros a aplicar en la búsqueda.
	 * @returns {Promise<import('@/entities/shared/domain/methods/Response').Response<import('../domain/dto/OperatingSystemFamily.dto').OperatingSystemFamilyDto>>} Una promesa que se resuelve con la respuesta de la búsqueda.
	 */
	async search({
		pageNumber,
		pageSize,
		orderBy,
		orderType,
		...options
	}: OperatingSystemFamilyFilters) {
		const queryParams = await createOperatingSystemFamilyParams({
			...options,
			pageNumber,
			pageSize,
			orderBy,
			orderType
		})

		return await this.getAll.execute(queryParams)
	}
}
