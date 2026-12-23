import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { UserGetByCriteria } from '../../application/UserGetByCriteria'
import { UserGetAllService } from '../service/UserGetAll.service'
import { type UserFilters } from '../../application/createUserQueryParams'

const repository = new UserGetAllService()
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
