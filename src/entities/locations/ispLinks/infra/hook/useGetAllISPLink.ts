import { ISPLinkGetByCriteria } from '../../application/ISPLinkGetByCriteria'
import { useQuery } from '@tanstack/react-query'
import { ISPLinkHttpRepository } from '../service/ISPLinkHttpRepository'
import { type ISPLinkFilters } from '../../application/createISPLinkQueryParams'

const repository = new ISPLinkHttpRepository()
const getAll = new ISPLinkGetByCriteria(repository)

export const useGetAllISPLink = (query: ISPLinkFilters) => {
	const { isLoading, isFetching, refetch, isError, data } = useQuery({
		queryKey: ['isp-links', query],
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
