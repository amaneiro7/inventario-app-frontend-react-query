import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { DeviceHttpRepository } from '@/entities/devices/devices/infra/service/DeviceHttpRepository'
import { DeviceNetworkFilter } from '../../application/network/DeviceNetworkFilter'
import { REFETCH_INTERVAL_IN_MS } from '../../domain/entity/refetchIntervalInMs'
import { type DeviceBaseFilters } from '../../application/createDeviceQueryParams'

const repository = new DeviceHttpRepository()
const getAll = new DeviceNetworkFilter(repository)

export const useGetAllNetworkDevices = (query: DeviceBaseFilters) => {
	const {
		isLoading,
		isFetching,
		isPlaceholderData,
		refetch,
		isError,
		data: devices
	} = useQuery({
		queryKey: ['devices', 'network', query],
		queryFn: () => getAll.search(query),
		staleTime: 60 * 1000,
		refetchOnMount: true,
		refetchInterval: REFETCH_INTERVAL_IN_MS,
		placeholderData: keepPreviousData
	})

	return {
		isLoading,
		isFetching,
		isPlaceholderData,
		refetch,
		isError,
		devices
	}
}
