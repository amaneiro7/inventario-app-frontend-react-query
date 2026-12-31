import { useCallback, useMemo, useState } from 'react'
import {
	useAssignSoftwareMutation,
	usePendingSoftwareDevices
} from '@/entities/software/infra/useSoftwareQueries'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'

export function usePendingAntivirusPanel() {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 300)
	const [softwareIdFilter, setSoftwareIdFilter] = useState('')
	const [locationIdFilter, setLocationIdFilter] = useState('')
	const [selectedTargetSoftwareId, setSelectedTargetSoftwareId] = useState('')
	const [assigningDeviceId, setAssigningDeviceId] = useState<string | null>(null)
	const [page, setPage] = useState(1)
	const [pageSize, setPageSize] = useState(25)

	const queryParams = useMemo(
		() => ({
			softwareType: 'ANTIVIRUS' as const,
			softwareId: softwareIdFilter || undefined,
			locationId: locationIdFilter || undefined,
			search: debouncedSearch.trim() || undefined,
			page,
			pageSize
		}),
		[softwareIdFilter, locationIdFilter, debouncedSearch, page, pageSize]
	)

	const { data, isLoading, isFetching, isError, refetch } = usePendingSoftwareDevices(queryParams)
	const assignMutation = useAssignSoftwareMutation()

	const devices = useMemo(() => data?.data ?? [], [data?.data])
	const availableTargetSoftware = useMemo(
		() => data?.availableTargetSoftware ?? [],
		[data?.availableTargetSoftware]
	)
	const total = data?.total ?? 0
	const totalPages = Math.max(1, data?.totalPages ?? 1)

	const effectiveTargetSoftwareId =
		selectedTargetSoftwareId &&
		availableTargetSoftware.some(item => item.id === selectedTargetSoftwareId)
			? selectedTargetSoftwareId
			: (availableTargetSoftware[0]?.id ?? '')

	const handleSearchChange = useCallback((value: string) => {
		setSearch(value)
		setPage(1)
	}, [])

	const handleSoftwareFilterChange = useCallback((value: string) => {
		setSoftwareIdFilter(value)
		setPage(1)
	}, [])

	const handleLocationFilterChange = useCallback((value: string) => {
		setLocationIdFilter(value)
		setPage(1)
	}, [])

	const handlePageSizeChange = useCallback((nextSize: number) => {
		setPageSize(nextSize)
		setPage(1)
	}, [])

	const clearFilters = useCallback(() => {
		setSearch('')
		setSoftwareIdFilter('')
		setLocationIdFilter('')
		setPage(1)
	}, [])

	const hasActiveFilters = Boolean(search.trim() || softwareIdFilter || locationIdFilter)

	const handleMarkInstalled = useCallback(
		async (deviceId: string) => {
			if (!effectiveTargetSoftwareId) return
			setAssigningDeviceId(deviceId)
			try {
				await assignMutation.mutateAsync({
					softwareId: effectiveTargetSoftwareId,
					deviceId,
					notes: 'Antivirus verificado e instalado desde Pendientes de Antivirus'
				})
			} finally {
				setAssigningDeviceId(null)
			}
		},
		[assignMutation, effectiveTargetSoftwareId]
	)

	return {
		search,
		setSearch: handleSearchChange,
		softwareIdFilter,
		setSoftwareIdFilter: handleSoftwareFilterChange,
		locationIdFilter,
		setLocationIdFilter: handleLocationFilterChange,
		effectiveTargetSoftwareId,
		setSelectedTargetSoftwareId,
		assigningDeviceId,
		page,
		setPage,
		pageSize,
		setPageSize: handlePageSizeChange,
		devices,
		availableTargetSoftware,
		total,
		totalPages,
		isLoading,
		isFetching,
		isError,
		refetch,
		hasActiveFilters,
		clearFilters,
		handleMarkInstalled
	}
}
