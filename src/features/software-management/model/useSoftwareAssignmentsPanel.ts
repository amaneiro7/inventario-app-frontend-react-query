import { useCallback, useMemo, useState } from 'react'
import {
	SOFTWARE_ASSIGNMENT_STATUS_LABELS,
	SOFTWARE_ASSIGNMENT_STATUSES,
	type SoftwareAssignmentDto
} from '@/entities/software/domain/software.types'
import {
	useSoftwareAssignmentsList,
	useSoftwareLicensesList,
	useSoftwareList
} from '@/entities/software/infra/useSoftwareQueries'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'

export const ASSIGNMENT_STATUS_OPTIONS = SOFTWARE_ASSIGNMENT_STATUSES.map(value => ({
	value,
	label: SOFTWARE_ASSIGNMENT_STATUS_LABELS[value]
}))

export function useSoftwareAssignmentsPanel() {
	const [search, setSearch] = useState('')
	const [debouncedSearch] = useDebounce(search, 250)
	const [softwareIdFilter, setSoftwareIdFilter] = useState('')
	const [statusFilter, setStatusFilter] = useState('')
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(10)

	const [isAssignOpen, setIsAssignOpen] = useState(false)
	const [unassignTarget, setUnassignTarget] = useState<SoftwareAssignmentDto | null>(null)

	const query = useMemo(
		() => ({
			pageNumber,
			pageSize,
			search: debouncedSearch || undefined,
			softwareId: softwareIdFilter || undefined,
			status: statusFilter || undefined
		}),
		[pageNumber, pageSize, debouncedSearch, softwareIdFilter, statusFilter]
	)

	const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } =
		useSoftwareAssignmentsList(query)
	const isRefreshing = Boolean(isFetching && !isLoading)
	const isStaleData = Boolean(isRefreshing && isPlaceholderData)
	const { data: catalogData } = useSoftwareList({ pageSize: 100 })
	const { data: licensesData } = useSoftwareLicensesList({ pageSize: 100, status: 'ACTIVE' })

	const softwareOptions = useMemo(
		() =>
			(catalogData?.data ?? [])
				.filter(sw => sw.isActive !== false)
				.map(sw => ({
					value: sw.id,
					label: `${sw.name} (${sw.publisher})`
				})),
		[catalogData]
	)

	const softwareNameById = useMemo(() => {
		const map = new Map<string, string>()
		for (const sw of catalogData?.data ?? []) {
			map.set(sw.id, sw.name)
		}
		return map
	}, [catalogData])

	const clearFilters = useCallback(() => {
		setSearch('')
		setSoftwareIdFilter('')
		setStatusFilter('')
		setPageNumber(1)
	}, [])

	return {
		search,
		setSearch: (val: string) => {
			setSearch(val)
			setPageNumber(1)
		},
		softwareIdFilter,
		setSoftwareIdFilter: (val: string) => {
			setSoftwareIdFilter(val)
			setPageNumber(1)
		},
		statusFilter,
		setStatusFilter: (val: string) => {
			setStatusFilter(val)
			setPageNumber(1)
		},
		pageNumber,
		setPageNumber,
		pageSize,
		setPageSize: (nextSize: number) => {
			setPageSize(nextSize)
			setPageNumber(1)
		},
		isAssignOpen,
		openAssignModal: () => setIsAssignOpen(true),
		closeAssignModal: () => setIsAssignOpen(false),
		unassignTarget,
		openUnassignModal: (item: SoftwareAssignmentDto) => setUnassignTarget(item),
		closeUnassignModal: () => setUnassignTarget(null),
		rows: data?.data ?? [],
		total: data?.info?.total ?? 0,
		totalPages: data?.info?.totalPage ?? 0,
		licenses: licensesData?.data ?? [],
		isLoading,
		isError,
		isRefreshing,
		isStaleData,
		refetch,
		softwareOptions,
		softwareNameById,
		hasActiveFilters: Boolean(search || softwareIdFilter || statusFilter),
		clearFilters
	}
}
