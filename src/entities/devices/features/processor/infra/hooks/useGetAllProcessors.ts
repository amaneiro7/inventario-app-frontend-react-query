import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ProcessorGetByCriteria } from '../../application/ProcessorGetByCriteria'
import { ProcessorHttpRepository } from '../service/ProcessorHttpRepository'
import { type ProcessorFilters } from '../../application/createProcessorQueryParams'

export const useGetAllProcessor = (query: ProcessorFilters) => {
	const repository = useMemo(() => new ProcessorHttpRepository(), [])
	const getAll = useMemo(() => new ProcessorGetByCriteria(repository), [repository])

	const { isLoading, isFetching, refetch, isError, data } = useQuery({
		queryKey: ['processors', query],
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
