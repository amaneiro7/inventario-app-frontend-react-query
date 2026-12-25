import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RegionGetByCriteria } from '@/entities/locations/region/application/RegionGetByCriteria'
import { RegionHttpRepository } from '../service/RegionHttpRepository'
import { type RegionFilters } from '../../application/createRegionQueryParams'

export const useGetAllRegion = (query: RegionFilters) => {
	const repository = useMemo(() => new RegionHttpRepository(), [])
	const getAll = useMemo(() => new RegionGetByCriteria(repository), [repository])

	const { isLoading, isFetching, refetch, isError, data } = useQuery({
		queryKey: ['regions', query],
		queryFn: () => getAll.search(query),
		staleTime: Infinity
	})

	return {
		isLoading,
		isFetching,
		refetch,
		isError,
		data
	}
}
