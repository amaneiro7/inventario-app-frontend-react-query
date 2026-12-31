import { useCallback, useMemo, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	analyzeInventoryConsistency,
	filterAuditFindings,
	summarizeAuditFindings,
	type AuditRuleId,
	type AuditSeverity
} from './auditRules'

export const SAMPLE_SIZE_OPTIONS = [100, 250, 500] as const

export function useInventoryAuditDashboard() {
	const { hasPermission } = usePermissionCheck()
	const canReadEmployees = hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST)
	const canEditDevice = hasPermission(PERMISSIONS.DEVICES.READ)

	const [sampleSize, setSampleSize] = useState<number>(250)
	const [severity, setSeverity] = useState<AuditSeverity | 'all'>('all')
	const [ruleId, setRuleId] = useState<AuditRuleId | 'all'>('all')
	const [search, setSearch] = useState('')

	const {
		data: devicesResponse,
		isLoading: isLoadingDevices,
		isError: isErrorDevices,
		refetch: refetchDevices
	} = useGetAllDevicesInputSearch({
		pageNumber: 1,
		pageSize: sampleSize,
		orderBy: 'serial'
	})

	const { data: inactiveEmployeesResponse, refetch: refetchEmployees } = useGetAllEmployees(
		{
			isStillWorking: false,
			pageNumber: 1,
			pageSize: 200
		},
		{ enabled: canReadEmployees }
	)

	const devices = useMemo(() => devicesResponse?.data ?? [], [devicesResponse])
	const inactiveEmployees = useMemo(
		() => inactiveEmployeesResponse?.data ?? [],
		[inactiveEmployeesResponse]
	)

	const findings = useMemo(
		() => analyzeInventoryConsistency({ devices, inactiveEmployees }),
		[devices, inactiveEmployees]
	)
	const summary = useMemo(() => summarizeAuditFindings(findings), [findings])
	const filteredFindings = useMemo(
		() => filterAuditFindings(findings, { severity, ruleId, search }),
		[findings, severity, ruleId, search]
	)

	const totalCatalogDevices = devicesResponse?.info?.total ?? devices.length
	const hasActiveFilters = severity !== 'all' || ruleId !== 'all' || search.trim().length > 0

	const kpiCards = useMemo(
		() => [
			{
				label: 'Muestra analizada',
				value: `${devices.length} / ${totalCatalogDevices}`,
				tone: 'text-foreground'
			},
			{ label: 'Total hallazgos', value: summary.total, tone: 'text-foreground' },
			{ label: 'Severidad alta', value: summary.high, tone: 'text-status-danger' },
			{
				label: 'Severidad media',
				value: summary.medium,
				tone: 'text-amber-700 dark:text-amber-300'
			},
			{ label: 'Severidad baja', value: summary.low, tone: 'text-status-info' }
		],
		[devices.length, totalCatalogDevices, summary]
	)

	const handleRefresh = useCallback(() => {
		void refetchDevices()
		if (canReadEmployees) {
			void refetchEmployees()
		}
	}, [refetchDevices, refetchEmployees, canReadEmployees])

	const handleResetFilters = useCallback(() => {
		setSeverity('all')
		setRuleId('all')
		setSearch('')
	}, [])

	return {
		canEditDevice,
		sampleSize,
		setSampleSize,
		severity,
		setSeverity,
		ruleId,
		setRuleId,
		search,
		setSearch,
		devicesCount: devices.length,
		isLoadingDevices,
		isErrorDevices,
		findingsCount: findings.length,
		summary,
		filteredFindings,
		hasActiveFilters,
		kpiCards,
		handleRefresh,
		handleResetFilters
	}
}
