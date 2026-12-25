import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { MigrationRuleGetByCriteria } from '../../application/MigrationRuleGetByCriteria'
import { MigrationRuleHttpRepository } from '../service/MigrationRuleHttpRepository'
import type { MigrationRuleFilters } from '../../application/createMigrationRuleQueryParams'

const getAll = new MigrationRuleGetByCriteria(new MigrationRuleHttpRepository())

export const useGetAllMigrationRules = (query: MigrationRuleFilters) => {
	const { isLoading, refetch, isError, data, ...results } = useQuery({
		queryKey: ['migrationRules', query],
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
