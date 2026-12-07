import { fetching } from '@/shared/api/api'
import { type OperatingSystemFamilyDto } from '../../domain/dto/OperatingSystemFamily.dto'
import { type OperatingSystemFamilyGetAllRepository } from '../../domain/repository/OperatingSystemFamilyGetAllRepository'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { operatingSystemFamilyUrl } from '../../domain/entity/baseUrl'

/**
 * @class OperatingSystemFamilyGetAllService
 * @implements {OperatingSystemFamilyGetAllRepository}
 * @description Implementación concreta del repositorio `OperatingSystemFamilyGetAllRepository` para obtener todos los sistemas operativos.
 * Utiliza la función `fetching` para realizar la petición HTTP a la API.
 */
export class OperatingSystemFamilyGetAllService implements OperatingSystemFamilyGetAllRepository {
	/**
	 * Obtiene todos los sistemas operativos, opcionalmente filtrados por parámetros de consulta.
	 * @param {string} queryParams - Cadena de parámetros de consulta para filtrar los resultados.
	 * @returns {Promise<Response<OperatingSystemFamilyDto>>} Una promesa que se resuelve con un objeto de respuesta que contiene los sistemas operativos.
	 */
	async getAll(queryParams: string): Promise<Response<OperatingSystemFamilyDto>> {
		return await fetching({
			url: `${operatingSystemFamilyUrl}?${queryParams}`,
			method: 'GET'
		})
	}
}
