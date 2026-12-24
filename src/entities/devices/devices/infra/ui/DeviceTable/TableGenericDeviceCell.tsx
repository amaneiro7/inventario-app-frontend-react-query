import { memo } from 'react'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableSelectionCell } from '@/shared/ui/Table/TableSelectionCheckbox'
import { DeviceRelationBadge } from './DeviceRelationBadge'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface TableGenericDeviceCellProps {
	devices?: DeviceDto[]
	handleViewDetails: (device: DeviceDto) => void
	isSelected?: (id: string) => boolean
	onToggleItem?: (device: DeviceDto) => void
}

export const TableGenericDeviceCell = memo(
	({ devices, handleViewDetails, isSelected, onToggleItem }: TableGenericDeviceCellProps) => {
		const showSelection = Boolean(isSelected && onToggleItem)
		return (
			<>
				{devices?.map(device => (
					<TableRow key={device.id}>
						{showSelection && (
							<TableSelectionCell
								checked={isSelected?.(device.id) ?? false}
								onChange={() => onToggleItem?.(device)}
								ariaLabel={`Seleccionar equipo ${device.serial ?? device.id}`}
							/>
						)}
						<TableCell
							aria-colindex={showSelection ? 2 : 1}
							size="small"
							value={device.employee?.userName ?? ''}
						>
							{device.employee?.userName ?? ''}
						</TableCell>

						<TableCell
							aria-colindex={2}
							className="@t-md:table-cell hidden"
							size="auto"
							value={device.location?.name}
						>
							{device.location?.name}
						</TableCell>

						<TableCell
							aria-colindex={3}
							className="@t-1md:table-cell hidden"
							size="small"
							value={device.serial ?? ''}
						>
							<div className="flex items-center gap-1.5">
								<span className="truncate">{device.serial ?? ''}</span>
								<DeviceRelationBadge device={device} />
							</div>
						</TableCell>

						<TableCell
							aria-colindex={4}
							className="@t-2lg:table-cell hidden"
							size="small"
							value={device.category?.name}
						>
							{device.category?.name}
						</TableCell>

						<TableCell
							aria-colindex={5}
							className="@t-lg:table-cell hidden"
							size="small"
							value={device.brand?.name}
						>
							{device.brand?.name}
						</TableCell>

						<TableCell aria-colindex={6} size="large" value={device.model?.name}>
							{device.model?.name}
						</TableCell>

						<TableCell
							aria-colindex={7}
							className="@t-xl:table-cell hidden"
							size="auto"
							value={device.observation ?? ''}
						>
							{device.observation ?? ''}
						</TableCell>
						<TableCellOpenIcon index={8} onClick={() => handleViewDetails(device)} />
					</TableRow>
				))}
			</>
		)
	}
)

TableGenericDeviceCell.displayName = 'TableGenericDeviceCell'
