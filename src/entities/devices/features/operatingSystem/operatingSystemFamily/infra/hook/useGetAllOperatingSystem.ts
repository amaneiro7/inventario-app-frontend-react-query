import { useQuery } from '@tanstack/react-query'
import { OperatingSystemFamilyGetByCriteria } from '../../application/OperatingSystemFamilyGetByCriteria'
import { OperatingSystemFamilyGetAllService } from '../service/operatingSystemFamilyGetAll.service'
import { type OperatingSystemFamilyFilters } from '../../application/createOperatingSystemFamilyQueryParams'

const repository = new OperatingSystemFamilyGetAllService()
const getAll = new OperatingSystemFamilyGetByCriteria(repository)

/**
 * `useGetAllOperatingSystemFamily`
 * @function
 * @description Hook personalizado para obtener todos los sistemas operativos o un subconjunto filtrado/paginado.
 * Utiliza `react-query` para la gestión de la caché y el estado de la petición.
 * @param {OperatingSystemFamilyFilters} query - Objeto de filtros para la consulta de sistemas operativos.
 * @returns {object} Un objeto con el estado de la consulta (`isLoading`, `refetch`, `isError`, `data`).
 * @property {boolean} isLoading - Indica si la consulta está en curso.
 * @property {Function} refetch - Función para re-ejecutar la consulta.
 * @property {boolean} isError - Indica si la consulta ha resultado en un error.
 * @property {import('@/entities/shared/domain/methods/Response').Response<import('../domain/dto/OperatingSystemFamily.dto').OperatingSystemFamilyDto> | undefined} data - Los datos de los sistemas operativos obtenidos de la consulta.
 */
export const useGetAllOperatingSystemFamily = (query: OperatingSystemFamilyFilters) => {
	const { isLoading, refetch, isError, data } = useQuery({
		queryKey: ['operatingSystemFamilies', query],
		queryFn: () => getAll.search(query),
		staleTime: Infinity
	})

	return {
		isLoading,
		refetch,
		isError,
		data
	}
}
