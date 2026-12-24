import { memo } from 'react'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { DeviceRelationBadge } from './DeviceRelationBadge'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface TableDeviceComputerProps {
	devices?: DeviceDto[]
	handleViewDetails: (device: DeviceDto) => void
	isSelected?: (id: string) => boolean
	onToggleSelect?: (device: DeviceDto) => void
	isColumnVisible?: (id: string) => boolean
}

export const TableDeviceComputer = memo(
	({
		devices,
		handleViewDetails,
		isSelected,
		onToggleSelect,
		isColumnVisible
	}: TableDeviceComputerProps) => {
		const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)
		const selectionEnabled = Boolean(isSelected && onToggleSelect)
		const colOffset = selectionEnabled ? 1 : 0

		return (
			<>
				{devices?.map(device => {
					const selected = isSelected?.(device.id) ?? false

					return (
						<TableRow
							key={device.id}
							className={
								selected
									? '[&>td]:bg-azul-50 hover:[&>td]:bg-azul-100 dark:[&>td]:bg-azul-950/75 dark:hover:[&>td]:bg-azul-900/75'
									: undefined
							}
						>
							{selectionEnabled && (
								<TableCell
									aria-colindex={1}
									size="xxSmall"
									align="center"
									className="px-2"
									onClick={event => event.stopPropagation()}
								>
									<input
										type="checkbox"
										aria-label={`Seleccionar equipo ${device.serial || device.computer?.computerName || device.id}`}
										checked={selected}
										onChange={() => onToggleSelect?.(device)}
										className="accent-azul-700 h-4 w-4 cursor-pointer rounded align-middle"
									/>
								</TableCell>
							)}

							{showCol('employeeId') && (
								<TableCell
									aria-colindex={1 + colOffset}
									size="small"
									value={device.employee?.userName ?? ''}
								>
									{device.employee?.userName ?? ''}
								</TableCell>
							)}

							{showCol('locationId') && (
								<TableCell
									aria-colindex={2 + colOffset}
									className="@t-xl:table-cell hidden"
									size="xLarge"
									value={device.location?.name}
								>
									{device.location?.name}
								</TableCell>
							)}

							{showCol('ipAddress') && (
								<TableCell
									aria-colindex={3 + colOffset}
									size="small"
									value={device.computer?.ipAddress ?? ''}
								>
									{device.computer?.ipAddress ?? ''}
								</TableCell>
							)}

							{showCol('serial') && (
								<TableCell
									aria-colindex={4 + colOffset}
									className="@t-md:table-cell hidden"
									size="small"
									value={device.serial ?? ''}
								>
									<div className="flex items-center gap-1.5">
										<span className="truncate">{device.serial ?? ''}</span>
										<DeviceRelationBadge device={device} />
									</div>
								</TableCell>
							)}

							{showCol('categoryId') && (
								<TableCell
									aria-colindex={5 + colOffset}
									className="@t-1xl:table-cell hidden"
									size="small"
									value={device.category?.name}
								>
									{device.category?.name}
								</TableCell>
							)}

							{showCol('brandId') && (
								<TableCell
									aria-colindex={6 + colOffset}
									className="@t-lg:table-cell hidden"
									size="small"
									value={device.brand?.name}
								>
									{device.brand?.name}
								</TableCell>
							)}

							{showCol('modelId') && (
								<TableCell
									aria-colindex={7 + colOffset}
									className="@t-sm:table-cell hidden"
									size="xLarge"
									value={device.model?.name}
								>
									{device.model?.name}
								</TableCell>
							)}

							{showCol('computerName') && (
								<TableCell
									aria-colindex={8 + colOffset}
									className="@t-lg:table-cell hidden"
									size="small"
									value={device.computer?.computerName ?? ''}
								>
									{device.computer?.computerName ?? ''}
								</TableCell>
							)}

							{showCol('operatingSystemId') && (
								<TableCell
									aria-colindex={9 + colOffset}
									className="@t-2xl:table-cell hidden"
									size="medium"
									value={device.computer?.operatingSystem?.name ?? ''}
								>
									{device.computer?.operatingSystem?.name ?? ''}
								</TableCell>
							)}

							{showCol('observation') && (
								<TableCell
									aria-colindex={10 + colOffset}
									className="@t-3xl:table-cell hidden"
									size="medium"
									value={device.observation ?? ''}
								>
									{device.observation ?? ''}
								</TableCell>
							)}
							<TableCellOpenIcon
								index={11 + colOffset}
								onClick={() => handleViewDetails(device)}
							/>
						</TableRow>
					)
				})}
			</>
		)
	}
)

TableDeviceComputer.displayName = 'TableDeviceComputer'
