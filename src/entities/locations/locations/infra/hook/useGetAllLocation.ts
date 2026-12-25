import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { LocationGetByCriteria } from '@/entities/locations/locations/application/LocationGetByCriteria'
import { LocationHttpRepository } from '@/entities/locations/locations/infra/service/LocationHttpRepository'
import { type LocationFilters } from '../../application/CreateLocationQueryParams'

const repository = new LocationHttpRepository()
const getAll = new LocationGetByCriteria(repository)
export const useGetAllLocations = (query: LocationFilters) => {
	const { isLoading, isFetching, isPlaceholderData, refetch, isError, data } = useQuery({
		queryKey: ['locations', query],
		queryFn: () => getAll.search(query),
		staleTime: 5 * 1000,
		placeholderData: keepPreviousData
	})

	return {
		isLoading,
		isFetching,
		isPlaceholderData,
		refetch,
		isError,
		data
	}
}
