import { useMemo } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
	createDeviceQueryParams,
	type DeviceBaseFilters
} from '@/entities/devices/devices/application/createDeviceQueryParams'
import { defaultQueries } from '@/entities/devices/devices/application/defaultQueries'
import { DeviceGetAll } from '@/entities/devices/devices/application/DeviceGetAll'
import { DeviceHttpRepository } from '@/entities/devices/devices/infra/service/DeviceHttpRepository'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { LocationGetByCriteria } from '@/entities/locations/locations/application/LocationGetByCriteria'
import { LocationHttpRepository } from '@/entities/locations/locations/infra/service/LocationHttpRepository'
import { type LocationTreeNode } from './buildLocationTree'

const locationRepository = new LocationHttpRepository()
const locationSearch = new LocationGetByCriteria(locationRepository)

const deviceRepository = new DeviceHttpRepository()
const deviceGetAll = new DeviceGetAll(deviceRepository)

export type ExplorerCategoryScope = keyof typeof defaultQueries | 'all'

export function useLocationTreeCatalog() {
	return useQuery({
		queryKey: ['location-explorer', 'locations'],
		queryFn: () =>
			locationSearch.search({
				pageNumber: 1,
				pageSize: 1000,
				orderBy: 'name',
				orderType: OrderTypes.ASC
			}),
		staleTime: 60 * 1000
	})
}

interface UseLocationExplorerDevicesParams {
	selectedNode: LocationTreeNode | null
	categoryScope: ExplorerCategoryScope
	typeOfSiteId?: string
	searchHostname?: string
	pageNumber: number
	pageSize: number
}

export function useLocationExplorerDevices({
	selectedNode,
	categoryScope,
	typeOfSiteId,
	searchHostname,
	pageNumber,
	pageSize
}: UseLocationExplorerDevicesParams) {
	const isMultiLocationSite =
		selectedNode?.level === 'site' && selectedNode.childLocationIds.length > 1

	const queryFilters = useMemo<DeviceBaseFilters>(() => {
		const trimmedHost = searchHostname?.trim()
		return {
			...(selectedNode?.deviceFilter ?? {}),
			typeOfSiteId: typeOfSiteId || undefined,
			...(categoryScope !== 'all' ? { defaultQuery: categoryScope } : {}),
			...(trimmedHost ? { computerName: trimmedHost } : {}),
			pageNumber: isMultiLocationSite ? 1 : pageNumber,
			pageSize: isMultiLocationSite ? 100 : pageSize,
			orderBy: 'computerName',
			orderType: OrderTypes.ASC
		}
	}, [selectedNode, typeOfSiteId, categoryScope, searchHostname, isMultiLocationSite, pageNumber, pageSize])

	const query = useQuery({
		queryKey: ['location-explorer', 'devices', selectedNode?.key ?? null, queryFilters],
		enabled: Boolean(selectedNode),
		placeholderData: keepPreviousData,
		staleTime: 30 * 1000,
		queryFn: async () => {
			const queryParams = await createDeviceQueryParams(queryFilters, [
				'computerName',
				'serial',
				'activo',
				'ipAddress'
			])
			return deviceGetAll.execute(queryParams)
		}
	})

	const selectedSiteId = selectedNode?.siteId
	const devices = useMemo(() => {
		const rawDevices = query.data?.data ?? []
		if (!isMultiLocationSite || !selectedSiteId) {
			return rawDevices
		}
		return rawDevices.filter(device => device.location?.siteId === selectedSiteId)
	}, [query.data?.data, isMultiLocationSite, selectedSiteId])

	const total = isMultiLocationSite ? devices.length : (query.data?.info?.total ?? 0)
	const totalPages = isMultiLocationSite ? 1 : (query.data?.info?.totalPage ?? 1)

	return {
		devices,
		total,
		totalPages,
		isMultiLocationSite,
		isLoading: query.isLoading,
		isFetching: query.isFetching,
		isError: query.isError,
		refetch: query.refetch
	}
}
