import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SiteHttpRepository } from '../service/SiteHttpRepository'
import { SiteGetByCriteria } from '../../application/SiteGetByCriteria'
import { type SiteFilters } from '../../application/createSiteQueryParams'

export const useGetAllSites = (query: SiteFilters) => {
	const repository = useMemo(() => new SiteHttpRepository(), [])
	const getAll = useMemo(() => new SiteGetByCriteria(repository), [repository])

	const { isLoading, isFetching, refetch, isError, data } = useQuery({
		queryKey: ['sites', query],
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
