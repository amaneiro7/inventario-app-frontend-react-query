import { Link } from 'react-router-dom'
import {
	formatIsoDate,
	SOFTWARE_ASSIGNMENT_BADGE_VARIANT,
	SOFTWARE_ASSIGNMENT_STATUS_LABELS
} from '@/entities/software/domain/software.types'
import { useSoftwareAssignmentsList } from '@/entities/software/infra/useSoftwareQueries'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'

interface DeviceSoftwareCardProps {
	deviceId?: string
	employeeId?: string
}

export function DeviceSoftwareCard({ deviceId, employeeId }: DeviceSoftwareCardProps) {
	const canViewAssignments = useHasPermission(PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST)
	const enabled = canViewAssignments && Boolean(deviceId || employeeId)

	const { data, isLoading } = useSoftwareAssignmentsList(
		{
			pageSize: 10,
			deviceId: deviceId || undefined,
			employeeId: !deviceId && employeeId ? employeeId : undefined
		},
		enabled
	)

	if (!canViewAssignments) return null

	const assignments = data?.data ?? []

	return (
		<CardDetail
			title="Software y Licencias Asignadas"
			icon={<Icon name="layers" aria-hidden="true" className="h-5 w-5" />}
		>
			{isLoading ? (
				<div className="bg-muted h-16 animate-pulse rounded-lg" />
			) : assignments.length === 0 ? (
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span className="text-muted-foreground">
						No hay software registrado para esta ficha.
					</span>
					<LinkAsButton
						to="/software?tab=assignments"
						text="Ir a Software"
						color="blanco"
						buttonSize="small"
					/>
				</div>
			) : (
				<div className="space-y-3">
					<ul className="divide-border divide-y">
						{assignments.map(item => (
							<li
								key={item.id}
								className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
							>
								<div>
									<p className="text-xs font-semibold">
										{item.software?.name ?? item.softwareId}
										{item.installedVersion ? ` · v${item.installedVersion}` : ''}
									</p>
									<p className="text-muted-foreground text-[11px]">
										{item.softwareLicense?.contractCode
											? `Contrato: ${item.softwareLicense.contractCode}`
											: 'Sin licencia vinculada'}{' '}
										· {formatIsoDate(item.assignedAt ?? item.createdAt)}
									</p>
								</div>
								<Badge
									variant={
										SOFTWARE_ASSIGNMENT_BADGE_VARIANT[item.status] ?? 'neutral'
									}
									size="sm"
								>
									{SOFTWARE_ASSIGNMENT_STATUS_LABELS[item.status] ?? item.status}
								</Badge>
							</li>
						))}
					</ul>
					<div className="flex justify-end">
						<Link
							to="/software?tab=assignments"
							className="text-azul dark:text-azul-300 text-xs font-medium hover:underline"
						>
							Gestionar asignaciones en módulo de Software →
						</Link>
					</div>
				</div>
			)}
		</CardDetail>
	)
}
