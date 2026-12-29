import { useMemo, useState } from 'react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import type { SlaJobRunResultDto } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useRunTicketSlaCheck, useTicketDashboard } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'

/**
 * Encapsula permisos, filtros, consultas del catálogo y métricas SLA/CSAT/FCR,
 * así como la ejecución manual del evaluador de SLA y autocierre.
 */
export const useTicketDashboardSection = () => {
	const { hasPermission } = usePermissionCheck()
	const canRunJobs = hasPermission(PERMISSIONS.TICKETS.RUN_JOBS)
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)
	const canReadPortalCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)

	const [from, setFrom] = useState('')
	const [to, setTo] = useState('')
	const [areaId, setAreaId] = useState('')
	const [assignedUnidadId, setAssignedUnidadId] = useState('')
	const [lastJobResult, setLastJobResult] = useState<SlaJobRunResultDto | null>(null)

	const { data: fullCatalog } = useTicketFullCatalog(canReadFullCatalog)
	const { data: portalCatalog } = useTicketPortalCatalog(
		!canReadFullCatalog && canReadPortalCatalog
	)
	const areas = useMemo(
		() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
		[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
	)

	const { data, isLoading, isFetching } = useTicketDashboard({
		from: from || undefined,
		to: to || undefined,
		areaId: areaId || undefined,
		assignedUnidadId: assignedUnidadId || undefined
	})
	const runSlaCheck = useRunTicketSlaCheck()

	const hasFilters = Boolean(from || to || areaId || assignedUnidadId)

	const clearFilters = () => {
		setFrom('')
		setTo('')
		setAreaId('')
		setAssignedUnidadId('')
	}

	const handleRunSlaJob = async () => {
		try {
			const res = await runSlaCheck.mutateAsync()
			setLastJobResult(res.data)
		} catch {
			// Notificado por el hook
		}
	}

	return {
		canRunJobs,
		canReadUnidades,
		from,
		setFrom,
		to,
		setTo,
		areaId,
		setAreaId,
		assignedUnidadId,
		setAssignedUnidadId,
		hasFilters,
		clearFilters,
		areas,
		data,
		isLoading,
		isFetching,
		lastJobResult,
		isRunningSlaJob: runSlaCheck.isPending,
		handleRunSlaJob
	}
}
