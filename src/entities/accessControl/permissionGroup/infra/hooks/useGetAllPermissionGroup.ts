import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { PermissionGroupGetByCriteria } from '../../application/PermissionGroupGetByCriteria'
import { PermissionGroupHttpRepository } from '../service/PermissionGroupHttpRepository'
import { type PermissionGroupFilters } from '../../application/createPermissionGroupQueryParams'

const getAll = new PermissionGroupGetByCriteria(new PermissionGroupHttpRepository())

export const useGetAllPermissionGroups = (query: PermissionGroupFilters) => {
	const { isLoading, refetch, isError, data, ...results } = useQuery({
		queryKey: ['permissionGroups', query],
		queryFn: () => getAll.search(query),
		placeholderData: keepPreviousData
	})

	return {
		isLoading,
		refetch,
		isError,
		data,
		...results
	}
}
