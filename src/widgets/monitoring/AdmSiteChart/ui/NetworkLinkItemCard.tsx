import { memo } from 'react'
import { Server } from 'lucide-react'
import { DeviceMonitoringStatuses } from '@/entities/devices/deviceMonitoring/domain/value-object/Status'
import { Badge } from '@/shared/ui/Badge'
import Typography from '@/shared/ui/Typography'
import { type DeviceMonitorings } from '../Model/useMappedNetworkLinks'

interface NetworkLinkItemCardProps {
	link: DeviceMonitorings
}

export const NetworkLinkItemCard = memo(({ link }: NetworkLinkItemCardProps) => {
	const statusValue =
		link.status === DeviceMonitoringStatuses.ONLINE
			? 'Activo'
			: link.status === DeviceMonitoringStatuses.OFFLINE
				? 'Inactivo'
				: 'N/A'

	const statusColor =
		link.status === DeviceMonitoringStatuses.ONLINE
			? 'verde'
			: link.status === DeviceMonitoringStatuses.OFFLINE
				? 'rojo'
				: 'outline'

	const orgUnitName = link.employee?.unidad?.name

	return (
		<>
			{/* --- LADO IZQUIERDO: INFO PRINCIPAL --- */}
			<div className="flex min-w-0 flex-1 items-center gap-4">
				<Server
					className="text-muted-foreground h-8 w-8 shrink-0"
					aria-hidden="true"
				/>
				<div className="flex-1 truncate">
					<Typography
						variant="p"
						option="small"
						className="text-foreground truncate"
						weight="medium"
					>
						{link.name}
					</Typography>
					{link.employee !== null && (
						<Typography
							variant="p"
							option="small"
							className="text-muted-foreground mt-1 flex items-center gap-2 text-xs"
							weight="medium"
						>
							<span className="text-foreground font-medium">
								{link.employee?.userName}
							</span>
							{orgUnitName && (
								<>
									<span className="text-muted-foreground/70 hidden md:inline">
										|
									</span>
									<span className="hidden md:inline">{orgUnitName}</span>
								</>
							)}
						</Typography>
					)}
				</div>
			</div>
			{/* --- LADO DERECHO: STATUS Y META-INFO --- */}
			<div className="flex flex-col items-center gap-1">
				<Badge variant={statusColor} aria-label={`Estado: ${statusValue}`}>
					{statusValue}
				</Badge>
				<Typography
					variant="span"
					option="tiny"
					className="text-muted-foreground font-sans"
				>
					{link.subDetail}
				</Typography>
			</div>
		</>
	)
})

NetworkLinkItemCard.displayName = 'NetworkLinkItemCard'
