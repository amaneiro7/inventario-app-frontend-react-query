import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { UserGetByCriteria } from '../../application/UserGetByCriteria'
import { UserHttpRepository } from '../service/UserHttpRepository'
import { type UserFilters } from '../../application/createUserQueryParams'

const repository = new UserHttpRepository()
const getAll = new UserGetByCriteria(repository)

export const useGetAllUser = (query: UserFilters) => {
	const { isLoading, isFetching, refetch, isError, data } = useQuery({
		queryKey: ['users', query],
		queryFn: () => getAll.search(query),
		staleTime: Infinity,
		placeholderData: keepPreviousData
	})

	return {
		isLoading,
		isFetching,
		refetch,
		isError,
		data
	}
}
