import { memo } from 'react'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableSelectionCell } from '@/shared/ui/Table/TableSelectionCheckbox'
import { DeviceRelationBadge } from './DeviceRelationBadge'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface TableDevicePrinterProps {
	devices?: DeviceDto[]
	handleViewDetails: (device: DeviceDto) => void
	isSelected?: (id: string) => boolean
	onToggleItem?: (device: DeviceDto) => void
}

export const TableDevicePrinter = memo(
	({ devices, handleViewDetails, isSelected, onToggleItem }: TableDevicePrinterProps) => {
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
							className="@t-2lg:table-cell hidden"
							size="small"
							value={device.employee?.userName ?? ''}
						>
							{device.employee?.userName ?? ''}
						</TableCell>

						<TableCell
							aria-colindex={2}
							// className="hidden md:table-cell"
							size="xLarge"
							value={device.location?.name}
						>
							{device.location?.name}
						</TableCell>

						<TableCell
							aria-colindex={3}
							size="small"
							value={device.printer?.ipAddress ?? ''}
						>
							{device.printer?.ipAddress ?? ''}
						</TableCell>

						<TableCell
							aria-colindex={4}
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
							aria-colindex={5}
							className="@t-1lg:table-cell hidden"
							size="medium"
							value={device.category?.name}
						>
							{device.category?.name}
						</TableCell>

						<TableCell
							aria-colindex={6}
							className="@t-md:table-cell hidden"
							size="small"
							value={device.brand?.name}
						>
							{device.brand?.name}
						</TableCell>

						<TableCell
							aria-colindex={7}
							className="@t-1sm:table-cell hidden"
							size="medium"
							value={device.model?.name}
						>
							{device.model?.name}
						</TableCell>

						<TableCell
							aria-colindex={8}
							className="@t-1xl:table-cell hidden"
							size="auto"
							value={device.observation ?? ''}
						>
							{device.observation ?? ''}
						</TableCell>
						<TableCellOpenIcon index={9} onClick={() => handleViewDetails(device)} />
					</TableRow>
				))}
			</>
		)
	}
)

TableDevicePrinter.displayName = 'TableDevicePrinter'
