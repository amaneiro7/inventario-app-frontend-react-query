import { lazy, memo } from 'react'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { DeviceRelationBadge } from './DeviceRelationBadge'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

const TableCell = lazy(() =>
	import('@/shared/ui/Table/TableCell').then(m => ({ default: m.TableCell }))
)
const TableRow = lazy(() =>
	import('@/shared/ui/Table/TableRow').then(m => ({ default: m.TableRow }))
)

interface TableDeviceComputerProps {
	devices?: DeviceDto[]
	handleViewDetails: (device: DeviceDto) => void
	isSelected?: (id: string) => boolean
	onToggleSelect?: (device: DeviceDto) => void
}

export const TableDeviceComputer = memo(
	({ devices, handleViewDetails, isSelected, onToggleSelect }: TableDeviceComputerProps) => {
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

							<TableCell
								aria-colindex={1 + colOffset}
								size="small"
								value={device.employee?.userName ?? ''}
							>
								{device.employee?.userName ?? ''}
							</TableCell>

							<TableCell
								aria-colindex={2 + colOffset}
								className="hidden xl:table-cell"
								size="xLarge"
								value={device.location?.name}
							>
								{device.location?.name}
							</TableCell>

							<TableCell
								aria-colindex={3 + colOffset}
								size="small"
								value={device.computer?.ipAddress ?? ''}
							>
								{device.computer?.ipAddress ?? ''}
							</TableCell>

							<TableCell
								aria-colindex={4 + colOffset}
								className="hidden md:table-cell"
								size="small"
								value={device.serial ?? ''}
							>
								<div className="flex items-center gap-1.5">
									<span className="truncate">{device.serial ?? ''}</span>
									<DeviceRelationBadge device={device} />
								</div>
							</TableCell>

							<TableCell
								aria-colindex={5 + colOffset}
								className="1xl:table-cell hidden"
								size="small"
								value={device.category?.name}
							>
								{device.category?.name}
							</TableCell>

							<TableCell
								aria-colindex={6 + colOffset}
								className="hidden lg:table-cell"
								size="small"
								value={device.brand?.name}
							>
								{device.brand?.name}
							</TableCell>

							<TableCell
								aria-colindex={7 + colOffset}
								className="hidden sm:table-cell"
								size="xLarge"
								value={device.model?.name}
							>
								{device.model?.name}
							</TableCell>

							<TableCell
								aria-colindex={8 + colOffset}
								className="hidden lg:table-cell"
								size="small"
								value={device.computer?.computerName ?? ''}
							>
								{device.computer?.computerName ?? ''}
							</TableCell>
							<TableCell
								aria-colindex={9 + colOffset}
								className="hidden 2xl:table-cell"
								size="medium"
								value={device.computer?.operatingSystem?.name ?? ''}
							>
								{device.computer?.operatingSystem?.name ?? ''}
							</TableCell>

							<TableCell
								aria-colindex={10 + colOffset}
								className="3xl:table-cell hidden"
								size="medium"
								value={device.observation ?? ''}
							>
								{device.observation ?? ''}
							</TableCell>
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
