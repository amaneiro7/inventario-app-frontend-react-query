import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AccessPolicyGetByCriteria } from '../../application/AccessPolicyGetByCriteria'
import { AccessPolicyHttpRepository } from '../service/AccessPolicyHttpRepository'
import { type AccessPolicyFilters } from '../../application/createAccessPolicyQueryParams'

const getAll = new AccessPolicyGetByCriteria(new AccessPolicyHttpRepository())

export const useGetAllAccessPolicies = (query: AccessPolicyFilters) => {
	const { isLoading, refetch, isError, data, ...results } = useQuery({
		queryKey: ['accessPolicies', query],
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
